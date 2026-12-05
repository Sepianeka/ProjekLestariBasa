import { useState } from 'react'
import { Outlet, useNavigate, useParams, useOutletContext, Link } from 'react-router-dom'
import { Phone, Btn, Card, Chip, Logo, Field, Nav, Sheet } from '../ui'
import { kontribusi0 } from '../data'

const adminNav = [['/admin', '🏠', 'Beranda'], ['/admin/verifikasi', '✅', 'Verifikasi'], ['#', '📚', 'Materi', 1], ['#', '👥', 'Pengguna', 1]]
const tone = { menunggu: 'sun', disetujui: 'green', ditolak: 'red' }

export function AdminMasuk() {
  const go = useNavigate()
  return (
    <Phone className="px-6 pt-14">
      <Logo />
      <Chip tone="green">Portal kurator & admin</Chip>
      <h1 className="mt-2 text-3xl font-extrabold text-forest">Masuk Admin</h1>
      <p className="text-sm text-gray-600">Kelola warisan sastra dan komunitas budaya LestariBasa.</p>
      <div className="mt-6 space-y-3">
        <Field label="Email Kurator / Admin" placeholder="admin@lestaribasa.id" />
        <Field label="Kata Sandi" type="password" />
      </div>
      <div className="mt-5"><Btn onClick={() => go('/admin')}>Masuk sebagai admin</Btn></div>
      <Link to="/" className="mt-4 block text-center text-xs font-bold text-forest underline">Bukan admin? Kembali ke aplikasi siswa</Link>
    </Phone>
  )
}

export function AdminLayout() {
  const [items, setItems] = useState(kontribusi0)
  const [toast, setToast] = useState('')
  const decide = (id, status, msg) => {
    setItems((a) => a.map((x) => (x.id === id ? { ...x, status } : x)))
    setToast(msg); setTimeout(() => setToast(''), 3000)
  }
  return (
    <Phone className="pb-20">
      <header className="flex items-center justify-between bg-white px-4 py-3 shadow-sm"><Logo /><Chip tone="green">Admin</Chip></header>
      {toast && <div className="fixed left-1/2 top-3 z-50 -translate-x-1/2 rounded-2xl bg-forest px-4 py-2 text-xs font-extrabold text-white shadow-lg">{toast}</div>}
      <div className="p-4"><Outlet context={{ items, decide }} /></div>
      <Nav items={adminNav} />
    </Phone>
  )
}

export function AdminHome() {
  const { items } = useOutletContext()
  const wait = items.filter((x) => x.status === 'menunggu').length
  const stats = [['Total Pengguna', '2.450'], ['Antrean Kurasi', wait], ['Materi Terbit', '186'], ['Kuis Hari Ini', '1.320']]
  return (
    <>
      <h1 className="text-2xl font-extrabold text-forest">Halo, Admin! 👋</h1>
      <p className="text-sm text-gray-600">Ringkasan operasional & kurasi budaya hari ini.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">{stats.map(([k, v]) => <Card key={k}><p className="text-2xl font-extrabold text-forest">{v}</p><p className="text-xs text-gray-600">{k}</p></Card>)}</div>
      <h2 className="mb-2 mt-5 font-extrabold">Kontribusi terbaru</h2>
      <div className="space-y-3">{items.slice(0, 3).map((x) => <Row key={x.id} x={x} />)}</div>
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
  const { items } = useOutletContext()
  const [f, setF] = useState('semua')
  const list = items.filter((x) => f === 'semua' || x.status === f)
  return (
    <>
      <h1 className="text-2xl font-extrabold text-forest">Verifikasi Kontribusi</h1>
      <div className="my-3 flex gap-2 overflow-x-auto">
        {['semua', 'menunggu', 'disetujui', 'ditolak'].map((s) => (
          <button key={s} onClick={() => setF(s)} className={`rounded-full px-3 py-1 text-xs font-extrabold capitalize ${f === s ? 'bg-sun text-ink' : 'bg-white text-gray-500'}`}>{s}</button>
        ))}
      </div>
      {list.length ? <div className="space-y-3">{list.map((x) => <Row key={x.id} x={x} />)}</div> : (
        <Card className="py-10 text-center"><p className="text-3xl">🎉</p><p className="font-extrabold">Belum ada antrean</p><p className="text-sm text-gray-500">Semua kontribusi sudah dikurasi. Kerja bagus, Admin!</p></Card>
      )}
    </>
  )
}

export function Tinjau() {
  const { id } = useParams()
  const go = useNavigate()
  const { items, decide } = useOutletContext()
  const x = items.find((i) => i.id === id)
  const [dlg, setDlg] = useState(null)
  const [alasan, setAlasan] = useState('Ejaan tidak sesuai')
  if (!x) return <Card>Kontribusi tidak ditemukan.</Card>
  const done = (st, msg) => { decide(x.id, st, msg); setDlg(null); go('/admin/verifikasi') }
  return (
    <>
      <Link to="/admin/verifikasi" className="text-sm font-bold text-forest">← Kembali</Link>
      <div className="mt-2 flex items-center justify-between"><Chip tone="mint">{x.id}</Chip><Chip tone={tone[x.status]}>{x.status}</Chip></div>
      <h1 className="mt-2 text-xl font-extrabold">{x.judul}</h1>
      <p className="text-xs text-gray-500">{x.oleh} · Basa {x.bahasa} · {x.jenis} · {x.tgl}</p>
      <Card className="mt-3 text-sm leading-relaxed">{x.isi}</Card>
      <Card className="mt-3 text-sm"><b>Cek kelayakan</b>{['Bahasa & ejaan benar', 'Konten sesuai budaya', 'Tidak ada konten sensitif', 'Media jelas'].map((c) => <label key={c} className="mt-2 flex items-center gap-2"><input type="checkbox" className="accent-green-600" />{c}</label>)}</Card>
      <div className="mt-4 space-y-2">
        <Btn onClick={() => setDlg('ok')}>Setujui & publikasikan</Btn>
        <Btn variant="soft" onClick={() => done('menunggu', 'Permintaan perbaikan dikirim ke kontributor')}>Minta perbaikan</Btn>
        <Btn variant="danger" onClick={() => setDlg('no')}>Tolak</Btn>
      </div>
      <Sheet open={dlg === 'ok'} onClose={() => setDlg(null)}>
        <h2 className="text-lg font-extrabold">Publikasikan kontribusi?</h2>
        <p className="mb-4 mt-1 text-sm text-gray-600">Materi “{x.judul}” akan tampil di aplikasi pelajar.</p>
        <Btn onClick={() => done('disetujui', 'Kontribusi berhasil dipublikasikan!')}>Ya, publikasikan</Btn>
        <Btn variant="ghost" onClick={() => setDlg(null)}>Batal</Btn>
      </Sheet>
      <Sheet open={dlg === 'no'} onClose={() => setDlg(null)}>
        <h2 className="text-lg font-extrabold">Tolak kontribusi?</h2>
        <label className="mt-3 block text-xs font-extrabold text-forest">Alasan (wajib)
          <select value={alasan} onChange={(e) => setAlasan(e.target.value)} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal text-ink">
            {['Ejaan tidak sesuai', 'Konten tidak sesuai', 'Media tidak jelas', 'Lainnya'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <textarea placeholder="Pesan untuk kontributor…" className="my-3 h-24 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm" />
        <Btn variant="danger" onClick={() => done('ditolak', 'Kontribusi ditolak & pesan terkirim')}>Tolak & kirim pesan</Btn>
        <Btn variant="ghost" onClick={() => setDlg(null)}>Batal</Btn>
      </Sheet>
    </>
  )
}
