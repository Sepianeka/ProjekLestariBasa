import { useCallback, useEffect, useState } from 'react'
import { Outlet, useNavigate, useParams, useOutletContext, Link } from 'react-router-dom'
import { Phone, Btn, Card, Chip, Logo, Field, Nav, Sheet } from '../ui'
import { useAuth } from '../auth'
import { supabase } from '../lib/supabase'
import { Home, ShieldCheck, BookOpen, Users, LogOut, Plus, Trash2 } from 'lucide-react'

const adminNav = [['/admin', Home, 'Beranda'], ['/admin/verifikasi', ShieldCheck, 'Verifikasi'], ['/admin/materi', BookOpen, 'Materi'], ['/admin/pengguna', Users, 'Pengguna']]
const tone = { menunggu: 'sun', perlu_perbaikan: 'sun', disetujui: 'green', ditolak: 'red' }

export function AdminMasuk() {
  const go = useNavigate()
  const { configured } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!configured) {
      setMessage('Supabase belum dikonfigurasi. Isi nilai dari project kamu di .env.local.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (loginError) throw loginError
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('peran,aktif')
        .eq('id', data.user.id)
        .maybeSingle()
      if (profileError) throw profileError
      if (profile?.peran !== 'admin' || !profile.aktif) {
        await supabase.auth.signOut()
        throw new Error('Akun ini tidak memiliki akses administrator.')
      }
      go('/admin', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Tidak dapat masuk ke portal admin.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Phone className="px-6 pt-14">
      <Logo />
      <Chip tone="green">Portal kurator & admin</Chip>
      <h1 className="mt-2 text-3xl font-extrabold text-forest">Masuk Admin</h1>
      <p className="text-sm text-gray-600">Kelola warisan sastra dan komunitas budaya LestariBasa.</p>
      <form className="mt-6 space-y-3" onSubmit={submit}>
        <Field label="Email Kurator / Admin" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@lestaribasa.id" required />
        <Field label="Kata Sandi" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {message && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{message}</p>}
        <button type="submit" disabled={busy} className="block w-full rounded-2xl bg-leaf px-4 py-3.5 text-center text-sm font-extrabold uppercase tracking-wide text-white disabled:opacity-60">{busy ? 'Memeriksa akses…' : 'Masuk sebagai admin'}</button>
      </form>
      <Link to="/" className="mt-4 block text-center text-xs font-bold text-forest underline">Bukan admin? Kembali ke aplikasi siswa</Link>
    </Phone>
  )
}

export function AdminLayout() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [items, setItems] = useState([])
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({ users: 0, published: 0 })

  useEffect(() => {
    let active = true
    const loadAdminData = async () => {
      const [contributions, users, words, stories] = await Promise.all([
        supabase.from('kontribusi').select('id,judul,jenis,bahasa,asal_daerah,ringkasan,isi,contoh,pertanyaan,pilihan,jawaban,oleh,status,alasan_tolak,dibuat,profiles(nama)').order('dibuat', { ascending: false }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('aktif', true),
        supabase.from('kata').select('id', { count: 'exact', head: true }).eq('status', 'terbit'),
        supabase.from('cerita').select('id', { count: 'exact', head: true }).eq('status', 'terbit'),
      ])
      if (!active) return
      const failed = [contributions, users, words, stories].find((result) => result.error)
      if (failed) setError(failed.error.message)
      else {
        setItems((contributions.data || []).map((item) => ({
          ...item,
          oleh: item.profiles?.nama || 'Kontributor',
          tgl: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(item.dibuat)),
        })))
        setStats({ users: users.count || 0, published: (words.count || 0) + (stories.count || 0) })
      }
      setLoading(false)
    }
    void loadAdminData()
    return () => { active = false }
  }, [])

  const decide = async (id, status, reason = '') => {
    const { error: reviewError } = await supabase.rpc('review_contribution', {
      p_contribution_id: id,
      p_decision: status,
      p_feedback: reason || null,
    })
    if (reviewError) {
      setToast(`Gagal memperbarui kontribusi: ${reviewError.message}`)
      return false
    }
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status, alasan_tolak: reason || null } : item)))
    setToast(status === 'disetujui' ? 'Kontribusi berhasil dipublikasikan.' : status === 'ditolak' ? 'Kontribusi ditolak dengan catatan.' : 'Kontribusi dikembalikan untuk perbaikan.')
    window.setTimeout(() => setToast(''), 3000)
    return true
  }
  return (
    <Phone className="pb-20">
      <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm">
        <div><Logo /><p className="text-[10px] text-gray-500">{profile?.nama || 'Administrator'}</p></div>
        <button type="button" onClick={async () => {
          const { error: signOutError } = await supabase.auth.signOut()
          if (signOutError) setToast(`Gagal keluar: ${signOutError.message}`)
          else navigate('/admin/masuk', { replace: true })
        }} className="inline-flex items-center gap-1 text-xs font-bold text-forest"><LogOut size={15} /> Keluar</button>
      </header>
      {toast && <div className="fixed left-1/2 top-3 z-50 -translate-x-1/2 rounded-2xl bg-forest px-4 py-2 text-xs font-extrabold text-white shadow-lg">{toast}</div>}
      <div className="p-4"><Outlet context={{ items, decide, loading, error, stats }} /></div>
      <Nav items={adminNav} />
    </Phone>
  )
}

export function AdminHome() {
  const { items, loading, error, stats: totals } = useOutletContext()
  const wait = items.filter((x) => x.status === 'menunggu').length
  const stats = [['Pengguna aktif', totals.users], ['Antrean kurasi', wait], ['Materi terbit', totals.published]]
  return (
    <>
      <h1 className="text-2xl font-extrabold text-forest">Halo, Admin! 👋</h1>
      <p className="text-sm text-gray-600">Ringkasan operasional & kurasi budaya.</p>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}
      <div className="mt-4 grid grid-cols-2 gap-3">{stats.map(([k, v]) => <Card key={k}><p className="text-2xl font-extrabold text-forest">{loading ? '…' : v}</p><p className="text-xs text-gray-600">{k}</p></Card>)}</div>
      <h2 className="mb-2 mt-5 font-extrabold">Kontribusi terbaru</h2>
      {loading ? <p className="text-sm text-gray-500">Memuat kontribusi…</p> : items.length
        ? <div className="space-y-3">{items.slice(0, 3).map((x) => <Row key={x.id} x={x} />)}</div>
        : <Card className="text-sm text-gray-500">Belum ada kontribusi.</Card>}
    </>
  )
}

const Row = ({ x }) => (
  <Link to={`/admin/verifikasi/${x.id}`}><Card className="flex items-center justify-between gap-2">
    <div><p className="text-sm font-extrabold">{x.judul}</p><p className="text-xs text-gray-500">{x.oleh} · {x.jenis} · {x.bahasa}</p></div>
    <Chip tone={tone[x.status]}>{x.status}</Chip>
  </Card></Link>
)

export function Verifikasi() {
  const { items, loading, error } = useOutletContext()
  const [f, setF] = useState('semua')
  const list = items.filter((x) => f === 'semua' || x.status === f)
  return (
    <>
      <h1 className="text-2xl font-extrabold text-forest">Verifikasi Kontribusi</h1>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}
      <div className="my-3 flex gap-2 overflow-x-auto">
        {['semua', 'menunggu', 'perlu_perbaikan', 'disetujui', 'ditolak'].map((s) => (
          <button key={s} onClick={() => setF(s)} className={`rounded-full px-3 py-1 text-xs font-extrabold capitalize ${f === s ? 'bg-sun text-ink' : 'bg-white text-gray-500'}`}>{s}</button>
        ))}
      </div>
      {loading ? <p className="text-sm text-gray-500">Memuat kontribusi…</p> : list.length ? <div className="space-y-3">{list.map((x) => <Row key={x.id} x={x} />)}</div> : (
        <Card className="py-10 text-center"><p className="text-3xl">🎉</p><p className="font-extrabold">Belum ada antrean</p><p className="text-sm text-gray-500">Semua kontribusi sudah dikurasi. Kerja bagus, Admin!</p></Card>
      )}
    </>
  )
}

export function Tinjau() {
  const { id } = useParams()
  const go = useNavigate()
  const { items, decide, loading, error } = useOutletContext()
  const x = items.find((item) => String(item.id) === id)
  const [dlg, setDlg] = useState(null)
  const [alasan, setAlasan] = useState('')
  const [busy, setBusy] = useState(false)
  if (loading) return <Card>Memuat kontribusi…</Card>
  if (error) return <Card role="alert" className="text-red-700">{error}</Card>
  if (!x) return <Card>Kontribusi tidak ditemukan.</Card>
  const done = async (status, feedback = '') => {
    setBusy(true)
    const saved = await decide(x.id, status, feedback)
    setBusy(false)
    if (saved) {
      setDlg(null)
      go('/admin/verifikasi')
    }
  }
  return (
    <>
      <Link to="/admin/verifikasi" className="text-sm font-bold text-forest">← Kembali</Link>
      <div className="mt-2 flex items-center justify-between"><Chip tone="mint">{x.id}</Chip><Chip tone={tone[x.status]}>{x.status}</Chip></div>
      <h1 className="mt-2 text-xl font-extrabold">{x.judul}</h1>
      <p className="text-xs text-gray-500">{x.oleh} · Basa {x.bahasa} · {x.jenis} · {x.tgl}</p>
      {x.asal_daerah && <p className="mt-2 text-sm text-gray-600">Asal daerah: {x.asal_daerah}</p>}
      {x.ringkasan && <p className="mt-2 text-sm text-gray-600">{x.ringkasan}</p>}
      <Card className="mt-3 text-sm leading-relaxed">{x.isi}</Card>
      {x.contoh && <Card className="mt-3 text-sm"><b>Contoh penggunaan</b><p className="mt-1">{x.contoh}</p></Card>}
      {x.pertanyaan && <Card className="mt-3 text-sm"><b>Soal kuis:</b> {x.pertanyaan}<ol className="mt-2 list-inside list-[upper-alpha]">{(x.pilihan || []).map((option, index) => <li key={index} className={index === x.jawaban ? 'font-extrabold text-leaf' : ''}>{option}</li>)}</ol></Card>}
      <Card className="mt-3 text-sm"><b>Cek kelayakan</b>{['Bahasa & ejaan benar', 'Konten sesuai budaya', 'Tidak ada konten sensitif', 'Media jelas'].map((c) => <label key={c} className="mt-2 flex items-center gap-2"><input type="checkbox" className="accent-green-600" />{c}</label>)}</Card>
      <div className="mt-4 space-y-2">
        <Btn onClick={() => setDlg('ok')}>Setujui & publikasikan</Btn>
        <Btn variant="soft" onClick={() => setDlg('edit')}>Minta perbaikan</Btn>
        <Btn variant="danger" onClick={() => setDlg('no')}>Tolak</Btn>
      </div>
      <Sheet open={dlg === 'ok'} onClose={() => setDlg(null)}>
        <h2 className="text-lg font-extrabold">Publikasikan kontribusi?</h2>
        <p className="mb-4 mt-1 text-sm text-gray-600">Materi “{x.judul}” akan tampil di aplikasi pelajar.</p>
        <Btn disabled={busy} onClick={() => done('disetujui')}>{busy ? 'Menyimpan…' : 'Ya, publikasikan'}</Btn>
        <Btn variant="ghost" onClick={() => setDlg(null)}>Batal</Btn>
      </Sheet>
      <Sheet open={dlg === 'edit'} onClose={() => setDlg(null)}>
        <h2 className="text-lg font-extrabold">Minta perbaikan</h2>
        <label className="mt-3 block text-xs font-extrabold text-forest">Catatan untuk kontributor
          <textarea value={alasan} onChange={(event) => setAlasan(event.target.value)} required minLength={5} className="my-2 h-24 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal" placeholder="Jelaskan bagian yang perlu diperbaiki." />
        </label>
        <Btn disabled={busy || alasan.trim().length < 5} onClick={() => done('perlu_perbaikan', alasan)}>{busy ? 'Mengirim…' : 'Kirim catatan'}</Btn>
        <Btn variant="ghost" onClick={() => setDlg(null)}>Batal</Btn>
      </Sheet>
      <Sheet open={dlg === 'no'} onClose={() => setDlg(null)}>
        <h2 className="text-lg font-extrabold">Tolak kontribusi?</h2>
        <label className="mt-3 block text-xs font-extrabold text-forest">Alasan (wajib)
          <textarea value={alasan} onChange={(event) => setAlasan(event.target.value)} required minLength={5} placeholder="Jelaskan alasan penolakan." className="my-2 h-24 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal" />
        </label>
        <Btn variant="danger" disabled={busy || alasan.trim().length < 5} onClick={() => done('ditolak', alasan)}>{busy ? 'Menyimpan…' : 'Tolak & kirim catatan'}</Btn>
        <Btn variant="ghost" onClick={() => setDlg(null)}>Batal</Btn>
      </Sheet>
    </>
  )
}

const initialMaterial = {
  type: 'kata',
  title: '',
  language: 'Jawa',
  category: 'Kosakata',
  question: '',
  choices: ['', '', '', ''],
  answer: '0',
  meaning: '',
  example: '',
  origin: '',
  summary: '',
  content: '',
  illustration: '',
  status: 'draf',
}

export function AdminMateri() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(initialMaterial)

  const load = useCallback(async () => {
    setLoading(true)
    const [words, stories] = await Promise.all([
      supabase.from('kata').select('id,kata,arti,bahasa,kategori,status').order('dibuat', { ascending: false }),
      supabase.from('cerita').select('id,judul,asal_daerah,kategori,status').order('dibuat', { ascending: false }),
    ])
    const failed = [words, stories].find((result) => result.error)
    if (failed) setError(failed.error.message)
    else {
      setError('')
      setRecords([
        ...(words.data || []).map((item) => ({ id: item.id, title: item.kata, detail: `${item.arti} · ${item.bahasa}`, category: item.kategori, status: item.status, table: 'kata' })),
        ...(stories.data || []).map((item) => ({ id: item.id, title: item.judul, detail: item.asal_daerah, category: item.kategori, status: item.status, table: 'cerita' })),
      ])
    }
    setLoading(false)
  }, [])

  useEffect(() => { void load() }, [load])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    const payload = form.type === 'kata'
      ? {
          bahasa: form.language,
          kategori: form.category,
          kata: form.title.trim(),
          arti: form.meaning.trim(),
          contoh: form.example.trim() || null,
          pertanyaan: form.question.trim(),
          pilihan: form.choices.map((choice) => choice.trim()),
          jawaban: Number(form.answer),
          status: form.status,
        }
      : {
          judul: form.title.trim(),
          asal_daerah: form.origin.trim() || 'Nusantara',
          kategori: form.category,
          ringkasan: form.summary.trim() || form.content.trim().slice(0, 220),
          isi: form.content.trim(),
          ilustrasi_url: form.illustration.trim() || null,
          status: form.status,
        }
    const { error: saveError } = await supabase.from(form.type === 'kata' ? 'kata' : 'cerita').insert(payload)
    if (saveError) setError(saveError.message)
    else {
      setNotice('Materi berhasil ditambahkan.')
      setForm(initialMaterial)
      setShowForm(false)
      await load()
    }
    setSaving(false)
  }

  const setStatus = async (record) => {
    const status = record.status === 'terbit' ? 'draf' : 'terbit'
    const { error: statusError } = await supabase.from(record.table).update({ status }).eq('id', record.id)
    if (statusError) setError(statusError.message)
    else setRecords((current) => current.map((item) => item.table === record.table && item.id === record.id ? { ...item, status } : item))
  }

  const remove = async (record) => {
    if (!window.confirm(`Hapus materi “${record.title}”?`)) return
    const { error: deleteError } = await supabase.from(record.table).delete().eq('id', record.id)
    if (deleteError) setError(deleteError.message)
    else setRecords((current) => current.filter((item) => !(item.table === record.table && item.id === record.id)))
  }

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div><h1 className="text-2xl font-extrabold text-forest">Kelola Materi</h1><p className="text-sm text-gray-600">Kosakata dan cerita yang tersedia bagi pelajar.</p></div>
        <button type="button" onClick={() => setShowForm(true)} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-leaf px-3 py-2 text-xs font-extrabold text-white"><Plus size={15} /> Tambah</button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-2xl bg-mint p-3 text-xs font-bold text-forest">{notice}</p>}
      <div className="mt-4 space-y-3">
        {loading ? <p className="text-sm text-gray-500">Memuat materi…</p> : records.length ? records.map((record) => (
          <Card key={`${record.table}-${record.id}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0"><Chip>{record.category}</Chip><p className="mt-2 font-extrabold text-forest">{record.title}</p><p className="text-xs text-gray-500">{record.detail}</p></div>
              <Chip tone={record.status === 'terbit' ? 'green' : 'sun'}>{record.status}</Chip>
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setStatus(record)} className="flex-1 rounded-xl bg-mint px-3 py-2 text-xs font-extrabold text-forest">{record.status === 'terbit' ? 'Jadikan draf' : 'Terbitkan'}</button>
              <button type="button" aria-label={`Hapus ${record.title}`} onClick={() => remove(record)} className="rounded-xl bg-red-50 px-3 py-2 text-red-700"><Trash2 size={16} /></button>
            </div>
          </Card>
        )) : <Card className="text-sm text-gray-500">Belum ada materi.</Card>}
      </div>
      <Sheet open={showForm} onClose={() => setShowForm(false)}>
        <h2 className="text-lg font-extrabold text-forest">Tambah materi</h2>
        <form className="mt-3 max-h-[70vh] space-y-3 overflow-y-auto" onSubmit={save}>
          <label className="block text-xs font-extrabold text-forest">Jenis materi
            <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink">
              <option value="kata">Kosakata</option><option value="cerita">Cerita rakyat</option>
            </select>
          </label>
          <Field label={form.type === 'kata' ? 'Kata / judul' : 'Judul cerita'} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          {form.type === 'kata' ? <>
            <Field label="Bahasa" value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })} required />
            <Field label="Arti / penjelasan" value={form.meaning} onChange={(event) => setForm({ ...form, meaning: event.target.value })} required />
            <Field label="Contoh penggunaan (opsional)" value={form.example} onChange={(event) => setForm({ ...form, example: event.target.value })} />
            <Field label="Pertanyaan kuis" value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} required />
            {form.choices.map((choice, index) => <Field key={index} label={`Pilihan ${String.fromCharCode(65 + index)}`} value={choice} onChange={(event) => setForm({ ...form, choices: form.choices.map((current, choiceIndex) => choiceIndex === index ? event.target.value : current) })} required />)}
            <label className="block text-xs font-extrabold text-forest">Jawaban benar
              <select value={form.answer} onChange={(event) => setForm({ ...form, answer: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink">
                {form.choices.map((_, index) => <option key={index} value={index}>{String.fromCharCode(65 + index)}</option>)}
              </select>
            </label>
          </> : <>
            <Field label="Asal daerah" value={form.origin} onChange={(event) => setForm({ ...form, origin: event.target.value })} />
            <Field label="Kategori" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} required />
            <label className="block text-xs font-extrabold text-forest">Ringkasan
              <textarea value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal" rows="2" />
            </label>
            <label className="block text-xs font-extrabold text-forest">Isi cerita
              <textarea value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal" rows="4" required />
            </label>
            <Field label="URL ilustrasi (opsional)" type="url" value={form.illustration} onChange={(event) => setForm({ ...form, illustration: event.target.value })} />
          </>}
          <label className="block text-xs font-extrabold text-forest">Status awal
            <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink"><option value="draf">Draf</option><option value="terbit">Terbit</option></select>
          </label>
          <Btn type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan materi'}</Btn>
          <Btn type="button" variant="ghost" onClick={() => setShowForm(false)}>Batal</Btn>
        </form>
      </Sheet>
    </>
  )
}

export function AdminPengguna() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  useEffect(() => {
    let active = true
    const loadUsers = async () => {
      const { data, error: loadError } = await supabase.from('profiles')
        .select('id,nama,peran,xp,aktif,dibuat')
        .order('dibuat', { ascending: false })
      if (!active) return
      if (loadError) setError(loadError.message)
      else setUsers(data || [])
      setLoading(false)
    }
    void loadUsers()
    return () => { active = false }
  }, [])

  const changeActive = async (user) => {
    setBusyId(user.id)
    const { error: updateError } = await supabase.rpc('admin_set_profile_active', {
      p_profile_id: user.id,
      p_active: !user.aktif,
    })
    if (updateError) setError(updateError.message)
    else setUsers((current) => current.map((item) => item.id === user.id ? { ...item, aktif: !user.aktif } : item))
    setBusyId(null)
  }

  return (
    <>
      <h1 className="text-2xl font-extrabold text-forest">Kelola Pengguna</h1>
      <p className="text-sm text-gray-600">Periksa akun dan status komunitas.</p>
      {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}
      <div className="mt-4 space-y-3">
        {loading ? <p className="text-sm text-gray-500">Memuat pengguna…</p> : users.length ? users.map((user) => (
          <Card key={user.id}>
            <div className="flex items-center justify-between gap-2">
              <div><p className="font-extrabold text-forest">{user.nama}</p><p className="text-xs capitalize text-gray-500">{user.peran} · {user.xp} XP</p></div>
              <Chip tone={user.aktif ? 'green' : 'red'}>{user.aktif ? 'aktif' : 'nonaktif'}</Chip>
            </div>
            {user.peran !== 'admin' && <button type="button" disabled={busyId === user.id} onClick={() => changeActive(user)} className="mt-3 w-full rounded-xl bg-mint px-3 py-2 text-xs font-extrabold text-forest disabled:opacity-60">
              {busyId === user.id ? 'Menyimpan…' : user.aktif ? 'Nonaktifkan akun' : 'Aktifkan akun'}
            </button>}
          </Card>
        )) : <Card className="text-sm text-gray-500">Belum ada pengguna terdaftar.</Card>}
      </div>
    </>
  )
}
