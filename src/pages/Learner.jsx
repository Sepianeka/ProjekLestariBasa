import { useEffect, useState } from 'react'
import { useNavigate, useLocation, useParams, Link } from 'react-router-dom'
import { Phone, Btn, Card, Chip, Logo, Field, Nav } from '../ui'
import { useAuth } from '../auth'
import { supabase } from '../lib/supabase'
import { BookOpen, BookOpenText, Trophy, UserRound, Flame, Star, Heart, Medal, Crown, ArrowLeft, Settings, LogOut, Send } from 'lucide-react'
import kanci from '../assets/kanci.jpg'

const learnerNav = [['/belajar', BookOpen, 'Belajar'], ['/cerita', BookOpenText, 'Cerita'], ['/peringkat', Trophy, 'Peringkat'], ['/profil', UserRound, 'Profil']]
const storySelect = 'id,judul,asal_daerah,kategori,ringkasan,isi,pesan_moral,ilustrasi_url'
const LOGIN_ATTEMPT_LIMIT = 3
const LOGIN_LOCK_DURATION = 15 * 60 * 1000
const loginAttemptKey = (email) => `lestaribasa:login-attempts:${encodeURIComponent(email.trim().toLowerCase())}`

function readLoginAttempts(email) {
  const raw = window.localStorage.getItem(loginAttemptKey(email))
  if (!raw) return { count: 0, lockedUntil: 0 }

  const [countValue, lockedUntilValue] = raw.split(':')
  const count = Number(countValue)
  const lockedUntil = Number(lockedUntilValue)
  if (!Number.isInteger(count) || count < 0 || !Number.isFinite(lockedUntil) || lockedUntil < 0) {
    throw new Error('Data percobaan masuk tidak valid. Hapus data situs LestariBasa lalu coba lagi.')
  }
  if (!lockedUntil || lockedUntil <= Date.now()) return { count: 0, lockedUntil: 0 }
  return { count, lockedUntil }
}

function recordLoginFailure(email) {
  const state = readLoginAttempts(email)
  if (state.lockedUntil > Date.now()) return state
  const count = state.count + 1
  const lockedUntil = count >= LOGIN_ATTEMPT_LIMIT ? Date.now() + LOGIN_LOCK_DURATION : 0
  window.localStorage.setItem(loginAttemptKey(email), `${count}:${lockedUntil}`)
  return { count, lockedUntil }
}

function clearLoginAttempts(email) {
  window.localStorage.removeItem(loginAttemptKey(email))
}

const mapStory = (story) => ({
  id: story.id,
  title: story.judul,
  region: story.asal_daerah,
  category: story.kategori,
  summary: story.ringkasan,
  content: story.isi,
  moral: story.pesan_moral,
  illustrationUrl: story.ilustrasi_url,
})

export function Welcome() {
  return (
    <Phone className="flex flex-col items-center px-6 pt-14 text-center">
      <img src={kanci} alt="Kanci" className="h-52 w-52 rounded-full object-cover shadow-lg ring-4 ring-white" />
      <Chip tone="sun">✨ Aplikasi belajar budaya</Chip>
      <h1 className="mt-2 text-4xl font-extrabold text-forest">LestariBasa</h1>
      <p className="mt-2 text-sm text-gray-600">Lestarikan bahasa daerah Nusantara lewat petualangan seru & interaktif!</p>
      <div className="mt-8 w-full space-y-3">
        <Btn to="/masuk">Saya sudah punya akun</Btn>
        <Btn to="/daftar" variant="soft">Daftar akun baru</Btn>
      </div>
      <Link to="/admin/masuk" className="mt-6 text-xs font-bold text-forest/70 underline">Masuk sebagai admin</Link>
    </Phone>
  )
}

export function Masuk() {
  const go = useNavigate()
  const { configured } = useAuth()
  const [f, setF] = useState({ email: '', pass: '' })
  const [err, setErr] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [lockedUntil, setLockedUntil] = useState(0)
  const [clock, setClock] = useState(Date.now())

  useEffect(() => {
    if (!/^\S+@\S+\.\S+$/.test(f.email)) {
      setLockedUntil(0)
      return
    }
    try {
      setLockedUntil(readLoginAttempts(f.email).lockedUntil)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Status percobaan masuk tidak dapat dibaca.')
    }
  }, [f.email])

  useEffect(() => {
    if (!lockedUntil) return undefined
    const timer = window.setInterval(() => {
      const currentTime = Date.now()
      setClock(currentTime)
      if (currentTime >= lockedUntil) {
        setLockedUntil(0)
        setMessage('')
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [lockedUntil])

  const secondsLeft = Math.max(0, Math.ceil((lockedUntil - clock) / 1000))
  const isLocked = secondsLeft > 0

  const submit = async (event) => {
    event.preventDefault()
    const e = {}
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Format email belum benar. Contoh: nama@email.com'
    if (!f.pass) e.pass = 'Kata sandi tidak boleh kosong'
    setErr(e)
    if (Object.keys(e).length) return
    if (!configured) {
      setMessage('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local.')
      return
    }
    try {
      const attempts = readLoginAttempts(f.email)
      if (attempts.lockedUntil > Date.now()) {
        setLockedUntil(attempts.lockedUntil)
        setMessage(`Terlalu banyak percobaan gagal. Coba lagi dalam ${Math.ceil((attempts.lockedUntil - Date.now()) / 60000)} menit.`)
        return
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Status percobaan masuk tidak dapat dibaca.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.pass })
      if (loginError) {
        if (loginError.status === 400 && loginError.message.toLowerCase().includes('invalid login credentials')) {
          const attempts = recordLoginFailure(f.email)
          setLockedUntil(attempts.lockedUntil)
          setMessage(attempts.lockedUntil
            ? 'Terlalu banyak percobaan gagal. Masuk dikunci selama 15 menit di browser ini.'
            : `Email atau kata sandi salah. Sisa percobaan: ${LOGIN_ATTEMPT_LIMIT - attempts.count}.`)
          return
        }
        throw loginError
      }
      clearLoginAttempts(f.email)
      setLockedUntil(0)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('peran,aktif')
        .eq('id', data.user.id)
        .maybeSingle()
      if (profileError) throw profileError
      if (!profile || !profile.aktif) {
        await supabase.auth.signOut()
        throw new Error('Profil belum tersedia atau akun sedang dinonaktifkan.')
      }
      go(profile.peran === 'admin' ? '/admin' : '/belajar', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Tidak dapat masuk. Periksa koneksi dan coba lagi.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <Phone className="px-6 pt-10">
      <div className="text-center">
        <img src={kanci} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" />
        <h1 className="mt-3 text-2xl font-extrabold text-forest">Selamat Datang Kembali!</h1>
        <p className="text-sm text-gray-600">Yuk, lanjutkan petualangan melestarikan bahasa daerah.</p>
      </div>
      <form className="mt-5 space-y-3" onSubmit={submit}>
        <Field label="Alamat Email" type="email" autoComplete="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nama@email.com" required />
        <Field label="Kata Sandi" type="password" autoComplete="current-password" value={f.pass} error={err.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} required />
        {message && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{message}</p>}
        {isLocked && <p role="status" className="rounded-2xl bg-sun/30 p-3 text-xs font-bold text-amber-900">Terlalu banyak percobaan gagal. Coba lagi dalam {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')} menit. Batas ini berlaku di browser ini.</p>}
        <button type="submit" disabled={busy || isLocked} className="block w-full rounded-2xl bg-leaf px-4 py-3.5 text-center text-sm font-extrabold uppercase tracking-wide text-white disabled:opacity-60">{busy ? 'Memeriksa akun…' : isLocked ? 'Coba lagi nanti' : 'Masuk sekarang'}</button>
      </form>
      <div className="mt-4 space-y-2 text-center text-xs font-bold text-forest">
        <p>Belum punya akun? <Link to="/daftar" className="underline">Daftar di sini</Link></p>
        <p><Link to="/admin/masuk" className="underline">Masuk sebagai admin</Link></p>
      </div>
    </Phone>
  )
}

export function Daftar() {
  const go = useNavigate()
  const { configured } = useAuth()
  const [form, setForm] = useState({ nama: '', email: '', password: '', peran: 'pelajar', bahasa: 'Jawa', target: 10 })
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!configured) {
      setMessage('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env.local.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = await supabase.auth.signUp({
        email: form.email.trim(),
        password: form.password,
        options: {
          data: { nama: form.nama.trim(), peran: form.peran, bahasa: form.bahasa, target_menit: form.target },
        },
      })
      if (error) throw error
      if (!data.session) {
        setMessage('Pendaftaran berhasil. Periksa email untuk mengonfirmasi akun sebelum masuk.')
        return
      }
      go('/belajar', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Pendaftaran gagal. Periksa koneksi dan coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Phone className="px-6 pb-10 pt-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-forest"><ArrowLeft size={17} /> Kembali</Link>
      <div className="mt-5 text-center">
        <img src={kanci} alt="Kanci, maskot LestariBasa" className="mx-auto h-24 w-24 rounded-full object-cover" />
        <h1 className="mt-3 text-2xl font-extrabold text-forest">Daftar Akun Baru</h1>
        <p className="text-sm text-gray-600">Baru di LestariBasa? Isi data berikut untuk membuat akun dan mulai belajar.</p>
      </div>
      <form className="mt-5 space-y-3" onSubmit={submit}>
        <Field label="Nama lengkap" autoComplete="name" value={form.nama} onChange={(event) => setForm({ ...form, nama: event.target.value })} minLength={2} required />
        <Field label="Alamat email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@gmail.com" hint="Masukkan email aktif, misalnya nama@gmail.com. Email ini digunakan untuk konfirmasi akun." required />
        <Field label="Kata sandi (minimal 8 karakter)" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={8} required />
        <label className="block text-xs font-extrabold text-forest">Daftar sebagai
          <select value={form.peran} onChange={(event) => setForm({ ...form, peran: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink">
            <option value="pelajar">Pelajar</option>
            <option value="kontributor">Kontributor</option>
          </select>
        </label>
        {form.peran === 'pelajar' && <div className="grid grid-cols-2 gap-3">
          <label className="block text-xs font-extrabold text-forest">Bahasa pilihan
            <select value={form.bahasa} onChange={(event) => setForm({ ...form, bahasa: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-3 py-3 text-sm font-normal text-ink">
              {['Jawa', 'Sunda', 'Bali', 'Minang', 'Bugis', 'Madura', 'Batak'].map((language) => <option key={language}>{language}</option>)}
            </select>
          </label>
          <label className="block text-xs font-extrabold text-forest">Target harian
            <select value={form.target} onChange={(event) => setForm({ ...form, target: Number(event.target.value) })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-3 py-3 text-sm font-normal text-ink">
              {[5, 10, 15, 20].map((minutes) => <option key={minutes} value={minutes}>{minutes} menit</option>)}
            </select>
          </label>
        </div>}
        {message && <p role="status" className="rounded-2xl bg-mint p-3 text-xs font-bold text-forest">{message}</p>}
        <button type="submit" disabled={busy} className="block w-full rounded-2xl bg-leaf px-4 py-3.5 text-center text-sm font-extrabold uppercase tracking-wide text-white disabled:opacity-60">{busy ? 'Membuat akun…' : 'Daftar akun'}</button>
      </form>
      <p className="mt-4 text-center text-xs text-gray-600">Sudah punya akun? <Link to="/masuk" className="font-bold text-forest underline">Masuk</Link></p>
    </Phone>
  )
}

export function Beranda() {
  const pos = ['ml-0', 'ml-24', 'ml-40', 'ml-24', 'ml-0']
  const { profile } = useAuth()
  const [lessons, setLessons] = useState([])
  const [completedIds, setCompletedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadLessons = async () => {
      const lessonResult = await supabase.from('kata').select('id,kata,bahasa,level,kategori')
        .eq('status', 'terbit').eq('bahasa', profile.bahasa || 'Jawa').order('level')
      if (lessonResult.error) {
        if (active) {
          setError(lessonResult.error.message)
          setLoading(false)
        }
        return
      }
      const lessonIds = (lessonResult.data || []).map((lesson) => lesson.id)
      const completionResult = lessonIds.length
        ? await supabase.from('lesson_completions').select('kata_id').eq('user_id', profile.id).in('kata_id', lessonIds)
        : { data: [], error: null }
      if (!active) return
      if (completionResult.error) setError(completionResult.error.message)
      else {
        setLessons(lessonResult.data || [])
        setCompletedIds((completionResult.data || []).map((item) => item.kata_id))
      }
      setLoading(false)
    }
    if (profile?.id) void loadLessons()
    return () => { active = false }
  }, [profile?.id, profile?.bahasa])

  const isComplete = (lessonId) => completedIds.some((completedId) => String(completedId) === String(lessonId))
  const currentIndex = lessons.findIndex((lesson) => !isComplete(lesson.id))
  const progress = lessons.length ? Math.round((completedIds.length / lessons.length) * 100) : 0

  return (
    <Phone className="pb-20">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white px-4 py-3 shadow-sm">
        <Logo />
        <div className="flex gap-3 text-sm font-extrabold"><span>🔥 {profile?.streak ?? 0}</span><span>⭐ {profile?.xp ?? 0}</span></div>
      </header>
      <div className="p-4">
        <Card className="bg-mint">
          <Chip tone="green">Bahasa pilihan · {profile?.bahasa || 'Jawa'}</Chip>
          <h2 className="mt-1 font-extrabold text-forest">Jalur Belajar</h2>
          <div className="mt-2 h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-leaf transition-all" style={{ width: `${progress}%` }} /></div>
          <p className="mt-1 text-[11px] text-gray-600">{completedIds.length} dari {lessons.length} materi selesai</p>
        </Card>
        {error && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{error}</p>}
        <div className="mt-6 space-y-6 px-6">
          {loading && <p role="status" className="text-sm text-gray-500">Memuat jalur belajar…</p>}
          {!loading && !error && lessons.map((lesson, i) => {
            const done = isComplete(lesson.id)
            const locked = !done && i !== currentIndex
            return <div key={lesson.id} className={pos[i % pos.length]}>
              {locked
                ? <button type="button" disabled aria-label={`Materi ${i + 1} terkunci`} className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-300 text-2xl text-white">🔒</button>
                : <Link to={`/pelajaran/${lesson.id}`} aria-label={`Mulai materi ${lesson.kata}`} className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl font-extrabold text-white ${done ? 'bg-leaf btn3d' : 'bg-sun btn3d ring-4 ring-sun/40'}`}>{done ? '✓' : '▶'}</Link>}
              <p className="mt-1 text-xs font-extrabold text-forest">{i + 1}. {lesson.kata}</p>
              <p className="text-[11px] text-gray-500">{lesson.kategori}</p>
            </div>
          })}
          {!loading && !error && !lessons.length && <Card className="text-sm text-gray-600">Belum ada materi untuk bahasa pilihanmu. Admin dapat menambahkannya melalui menu Kelola Materi.</Card>}
        </div>
      </div>
      <Nav items={learnerNav} />
    </Phone>
  )
}

const say = (t, rate = 1) => {
  if (!('speechSynthesis' in window)) return
  const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; u.rate = rate
  speechSynthesis.cancel(); speechSynthesis.speak(u)
}

export function Kata() {
  const { id } = useParams()
  const { profile } = useAuth()
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const loadLesson = async () => {
      let request = supabase.from('kata')
        .select('id,bahasa,kata,arti,contoh,pertanyaan,pilihan,jawaban,kategori')
        .eq('status', 'terbit')
      if (id) {
        const lessonId = Number(id)
        if (!Number.isSafeInteger(lessonId) || lessonId < 1) {
          setError('Materi tidak ditemukan.')
          setLoading(false)
          return
        }
        request = request.eq('id', lessonId)
      } else {
        request = request.eq('bahasa', profile?.bahasa || 'Jawa').order('level').limit(1)
      }
      const { data, error: loadError } = await request.maybeSingle()
      if (!active) return
      if (loadError) setError(loadError.message)
      else if (!data) setError('Materi tidak ditemukan atau belum dipublikasikan.')
      else setLesson(data)
      setLoading(false)
    }
    if (profile?.id) void loadLesson()
    return () => { active = false }
  }, [id, profile?.id, profile?.bahasa])

  if (loading) return <Phone className="p-6"><p role="status" className="text-center text-sm text-gray-500">Memuat materi…</p></Phone>
  if (error || !lesson) return <Phone className="p-5"><Link to="/belajar" className="font-bold text-forest">← Kembali</Link><Card role="alert" className="mt-4 text-sm text-red-700">{error || 'Materi tidak ditemukan.'}</Card></Phone>
  const canQuiz = Array.isArray(lesson.pilihan) && lesson.pilihan.length >= 2 && Number.isInteger(lesson.jawaban) && lesson.jawaban >= 0 && lesson.jawaban < lesson.pilihan.length && lesson.pertanyaan
  return (
    <Phone className="px-5 pb-8 pt-4">
      <div className="mb-4 flex items-center gap-3"><Link to="/belajar" className="text-xl">✕</Link><div className="h-2 flex-1 rounded-full bg-white"><div className="h-2 w-1/3 rounded-full bg-leaf" /></div></div>
      <Chip tone="sun">{lesson.kategori} · Basa {lesson.bahasa}</Chip>
      <h1 className="mt-2 text-2xl font-extrabold">Kenali Kata Baru</h1>
      <Card className="mt-4 text-center">
        <img src={kanci} alt="Kanci" className="mx-auto h-40 w-40 rounded-3xl object-cover" />
        <p className="mt-3 text-4xl font-extrabold text-forest">{lesson.kata}</p>
        <p className="text-gray-600">{lesson.arti}</p>
        {lesson.contoh && <p className="mt-3 rounded-2xl bg-mint p-3 text-sm text-forest">{lesson.contoh}</p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Btn onClick={() => say(lesson.kata)}>🔊 Dengarkan</Btn>
          <Btn variant="soft" onClick={() => say(lesson.kata, 0.5)}>🐢 Pelan</Btn>
        </div>
      </Card>
      <Card className="mt-3 bg-mint text-sm"><b>Kanci:</b> “Ayo ucapkan dan ingat contoh penggunaannya!”</Card>
      <div className="mt-6">{canQuiz
        ? <Btn to={`/kuis/${lesson.id}`}>Mulai kuis →</Btn>
        : <Card role="status" className="text-sm text-gray-600">Kuis untuk materi ini belum tersedia. Admin perlu melengkapi pertanyaan dan pilihan jawabannya.</Card>}</div>
    </Phone>
  )
}

export function Kuis() {
  const go = useNavigate()
  const { id } = useParams()
  const [pick, setPick] = useState(null)
  const [checked, setChecked] = useState(false)
  const [hearts, setHearts] = useState(5)
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const lessonId = Number(id)
    if (!Number.isSafeInteger(lessonId) || lessonId < 1) {
      setError('Materi tidak ditemukan.')
      setLoading(false)
      return () => { active = false }
    }
    supabase.from('kata').select('id,kata,bahasa,pertanyaan,pilihan,jawaban')
      .eq('id', lessonId).eq('status', 'terbit').maybeSingle()
      .then(({ data, error: queryError }) => {
        if (!active) return
        if (queryError) setError(queryError.message)
        else if (!data) setError('Kuis untuk materi ini tidak ditemukan.')
        else setLesson(data)
        setLoading(false)
      })
    return () => { active = false }
  }, [id])

  const options = Array.isArray(lesson?.pilihan) ? lesson.pilihan : []
  const q = lesson ? { q: lesson.pertanyaan, opts: options, a: lesson.jawaban, why: lesson.arti } : null
  const ok = pick === q?.a
  const next = () => {
    go('/selesai', { state: { s: ok ? 1 : 0, n: 1, wordId: lesson.id } })
  }
  const check = () => { setChecked(true); if (!ok) setHearts((h) => h - 1) }
  if (loading) return <Phone className="p-6"><p role="status" className="text-center text-sm text-gray-500">Memuat kuis…</p></Phone>
  if (error || !q || !q.q || q.opts.length < 2 || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.opts.length) {
    return <Phone className="p-5"><Link to="/belajar" className="font-bold text-forest">← Kembali</Link><Card role="alert" className="mt-4 text-sm text-red-700">{error || 'Pertanyaan kuis belum lengkap.'}</Card></Phone>
  }
  return (
    <Phone className="px-5 pb-40 pt-4">
      <div className="mb-4 flex items-center gap-3"><Link to="/belajar" className="text-xl">✕</Link><div className="h-2 flex-1 rounded-full bg-white"><div className="h-2 rounded-full bg-leaf" style={{ width: `${checked ? 100 : 0}%` }} /></div><span className="font-extrabold">❤️ {hearts}</span></div>
      <Chip tone="sun">Kuis pilihan ganda · Basa {lesson.bahasa}</Chip>
      <h1 className="mt-3 text-xl font-extrabold">{q.q}</h1>
      <div className="mt-5 space-y-3">
        {q.opts.map((o, k) => {
          const state = checked ? (k === q.a ? 'border-leaf bg-mint' : k === pick ? 'border-red-400 bg-red-50' : 'border-transparent bg-white') : pick === k ? 'border-leaf bg-mint' : 'border-transparent bg-white'
          return <button key={o} disabled={checked} onClick={() => setPick(k)} className={`w-full rounded-2xl border-2 p-4 text-left text-sm font-extrabold shadow-sm ${state}`}>{String.fromCharCode(65 + k)}. {o}</button>
        })}
      </div>
      <div className={`fixed bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 p-4 ${checked ? (ok ? 'bg-mint' : 'bg-red-50') : 'bg-cream'}`}>
        {checked && (
          <div className="mb-3 text-sm">
            <p className={`font-extrabold ${ok ? 'text-forest' : 'text-red-700'}`}>{ok ? 'Bener Tenan! +10 XP 🎉' : 'Kurang tepat, tetap semangat!'}</p>
            <p className="text-gray-700">{q.why}</p>
          </div>
        )}
        {checked ? <Btn variant={ok ? 'primary' : 'danger'} onClick={next}>Lanjut</Btn> : <Btn onClick={check} disabled={pick === null} className={pick === null ? 'opacity-50' : ''}>Periksa</Btn>}
      </div>
    </Phone>
  )
}

export function Selesai() {
  const { state } = useLocation()
  const { session, loadProfile } = useAuth()
  const s = state?.s ?? 0, n = state?.n ?? 1
  const wordId = state?.wordId
  const [award, setAward] = useState(null)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    let active = true
    const saveResult = async () => {
      if (!wordId) {
        setSaveError('Hasil tidak tersimpan karena sesi belajar tidak ditemukan. Mulai pelajaran dari halaman Belajar.')
        return
      }
      const { data, error: saveErrorResult } = await supabase.rpc('record_lesson_completion', {
        p_kata_id: wordId,
        p_correct_count: s,
        p_question_count: n,
      })
      if (!active) return
      if (saveErrorResult) setSaveError(saveErrorResult.message)
      else {
        setAward(data ?? 0)
        if (session?.user.id) await loadProfile(session.user.id)
      }
    }
    void saveResult()
    return () => { active = false }
  }, [wordId, s, n, session?.user.id, loadProfile])

  return (
    <Phone className="px-6 pt-12 text-center">
      <img src={kanci} alt="" className="mx-auto h-44 w-44 rounded-full object-cover shadow-lg" />
      <h1 className="mt-4 text-3xl font-extrabold text-forest">Luar Biasa!</h1>
      <p className="text-gray-600">Level selesai! Kamu makin fasih berbahasa daerah Nusantara.</p>
      {saveError && <p role="alert" className="mt-3 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">{saveError}</p>}
      {award === 0 && <p role="status" className="mt-3 rounded-2xl bg-mint p-3 text-xs font-bold text-forest">Materi ini sudah pernah diselesaikan. XP tidak dihitung dua kali.</p>}
      <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
        <Card><b className="text-xl">+{award === null ? '…' : award}</b><br />XP</Card>
        <Card><b className="text-xl">{Math.round((s / n) * 100)}%</b><br />Ketepatan</Card>
        <Card><b className="text-xl">{s}/{n}</b><br />Benar</Card>
      </div>
      <div className="mt-8 space-y-3"><Btn to="/belajar">Lanjut belajar →</Btn><Btn to="/pelajaran" variant="soft">Ulangi sesi</Btn></div>
    </Phone>
  )
}

const blankContribution = {
  jenis: 'Cerita Rakyat',
  judul: '',
  asal_daerah: '',
  ringkasan: '',
  isi: '',
  contoh: '',
  pertanyaan: '',
  pilihan: ['', '', '', ''],
  jawaban: '0',
}

export function Kontribusi() {
  const { profile } = useAuth()
  const [items, setItems] = useState([])
  const [form, setForm] = useState(blankContribution)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    const loadSubmissions = async () => {
      const { data, error: loadError } = await supabase.from('kontribusi')
        .select('id,judul,jenis,bahasa,status,alasan_tolak,dibuat')
        .eq('oleh', profile.id)
        .order('dibuat', { ascending: false })
      if (!active) return
      if (loadError) setError(loadError.message)
      else setItems(data || [])
      setLoading(false)
    }
    if (profile?.id) void loadSubmissions()
    return () => { active = false }
  }, [profile?.id])

  const edit = async (item) => {
    setError('')
    const { data, error: loadError } = await supabase.from('kontribusi')
      .select('id,jenis,judul,asal_daerah,ringkasan,isi,contoh,pertanyaan,pilihan,jawaban')
      .eq('id', item.id)
      .maybeSingle()
    if (loadError) {
      setError(loadError.message)
      return
    }
    if (!data) {
      setError('Kiriman tidak ditemukan atau tidak dapat diakses.')
      return
    }
    const choices = Array.isArray(data.pilihan) ? data.pilihan : []
    setEditingId(data.id)
    setForm({
      ...blankContribution,
      ...data,
      pilihan: Array.from({ length: 4 }, (_, index) => choices[index] || ''),
      jawaban: String(data.jawaban ?? 0),
    })
    setShowForm(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    const isWord = form.jenis === 'Kosakata'
    const payload = {
      judul: form.judul.trim(),
      jenis: form.jenis,
      bahasa: profile?.bahasa || 'Jawa',
      asal_daerah: form.asal_daerah.trim() || null,
      ringkasan: form.ringkasan.trim() || null,
      isi: form.isi.trim(),
      contoh: form.contoh.trim() || null,
      pertanyaan: isWord ? form.pertanyaan.trim() : null,
      pilihan: isWord ? form.pilihan.map((choice) => choice.trim()) : [],
      jawaban: isWord ? Number(form.jawaban) : null,
      status: 'menunggu',
    }
    const result = editingId
      ? await supabase.from('kontribusi').update(payload).eq('id', editingId)
        .select('id,judul,jenis,bahasa,status,alasan_tolak,dibuat').single()
      : await supabase.from('kontribusi').insert({ ...payload, oleh: profile.id })
        .select('id,judul,jenis,bahasa,status,alasan_tolak,dibuat').single()
    if (result.error) setError(result.error.message)
    else {
      setItems((current) => [result.data, ...current.filter((item) => item.id !== result.data.id)])
      setNotice(editingId ? 'Perbaikan berhasil dikirim kembali ke kurator.' : 'Kiriman masuk ke antrean kurator.')
      setEditingId(null)
      setForm(blankContribution)
      setShowForm(false)
    }
    setBusy(false)
  }

  return (
    <Phone className="pb-20">
      <header className="bg-white px-5 pb-5 pt-6">
        <Link to="/profil" className="inline-flex items-center gap-2 text-sm font-bold text-forest"><ArrowLeft size={17} /> Profil</Link>
        <div className="mt-4"><Logo /></div>
        <div className="mt-4"><Chip tone="sun">KONTRIBUSI UNTUK NUSANTARA</Chip></div>
        <h1 className="mt-2 text-2xl font-extrabold text-forest">Bagikan pengetahuanmu</h1>
        <p className="text-sm text-gray-600">Kirim cerita atau kosakata untuk ditinjau kurator.</p>
        <button type="button" onClick={() => { setEditingId(null); setForm(blankContribution); setShowForm(true) }} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-leaf px-4 py-3 text-sm font-extrabold text-white"><Send size={16} /> Buat kiriman</button>
      </header>
      <main className="space-y-3 p-4">
        {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-2xl bg-mint p-3 text-sm text-forest">{notice}</p>}
        <h2 className="font-extrabold text-forest">Kiriman saya</h2>
        {loading ? <p role="status" className="py-6 text-center text-sm text-gray-500">Memuat kiriman…</p> : items.length ? items.map((item) => (
          <Card key={item.id}>
            <div className="flex items-start justify-between gap-2">
              <div><p className="font-extrabold text-forest">{item.judul}</p><p className="text-xs text-gray-500">{item.jenis} · {item.bahasa}</p></div>
              <Chip tone={item.status === 'disetujui' ? 'green' : item.status === 'ditolak' ? 'red' : 'sun'}>{item.status.replace('_', ' ')}</Chip>
            </div>
            {item.alasan_tolak && <p className="mt-3 rounded-xl bg-sun/20 p-3 text-xs text-gray-700">Catatan kurator: {item.alasan_tolak}</p>}
            {['perlu_perbaikan', 'ditolak'].includes(item.status) && <button type="button" onClick={() => edit(item)} className="mt-3 w-full rounded-xl bg-mint px-3 py-2 text-xs font-extrabold text-forest">Perbaiki dan kirim ulang</button>}
          </Card>
        )) : <Card className="py-8 text-center text-sm text-gray-500">Kamu belum mengirim kontribusi.</Card>}
      </main>
      <Sheet open={showForm} onClose={() => setShowForm(false)}>
        <h2 className="text-lg font-extrabold text-forest">{editingId ? 'Perbaiki kiriman' : 'Buat kiriman baru'}</h2>
        <form className="mt-3 max-h-[70vh] space-y-3 overflow-y-auto" onSubmit={submit}>
          <label className="block text-xs font-extrabold text-forest">Jenis kiriman
            <select value={form.jenis} onChange={(event) => setForm({ ...form, jenis: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink">
              <option>Cerita Rakyat</option><option>Kosakata</option>
            </select>
          </label>
          <Field label="Judul" value={form.judul} onChange={(event) => setForm({ ...form, judul: event.target.value })} required />
          {form.jenis === 'Cerita Rakyat' && <>
            <Field label="Asal daerah" value={form.asal_daerah} onChange={(event) => setForm({ ...form, asal_daerah: event.target.value })} />
            <Field label="Ringkasan" value={form.ringkasan} onChange={(event) => setForm({ ...form, ringkasan: event.target.value })} />
          </>}
          <label className="block text-xs font-extrabold text-forest">{form.jenis === 'Kosakata' ? 'Arti atau penjelasan' : 'Isi cerita'}
            <textarea value={form.isi} onChange={(event) => setForm({ ...form, isi: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 p-3 text-sm font-normal" rows="4" required />
          </label>
          {form.jenis === 'Kosakata' && <>
            <Field label="Contoh penggunaan (opsional)" value={form.contoh} onChange={(event) => setForm({ ...form, contoh: event.target.value })} />
            <Field label="Pertanyaan kuis" value={form.pertanyaan} onChange={(event) => setForm({ ...form, pertanyaan: event.target.value })} required />
            {form.pilihan.map((choice, index) => <Field key={index} label={`Pilihan ${String.fromCharCode(65 + index)}`} value={choice} onChange={(event) => setForm({ ...form, pilihan: form.pilihan.map((current, choiceIndex) => choiceIndex === index ? event.target.value : current) })} required />)}
            <label className="block text-xs font-extrabold text-forest">Jawaban benar
              <select value={form.jawaban} onChange={(event) => setForm({ ...form, jawaban: event.target.value })} className="mt-1 w-full rounded-2xl border-2 border-leaf/30 bg-white px-4 py-3 text-sm font-normal text-ink">
                {form.pilihan.map((_, index) => <option key={index} value={index}>{String.fromCharCode(65 + index)}</option>)}
              </select>
            </label>
          </>}
          <Btn type="submit" disabled={busy}>{busy ? 'Mengirim…' : editingId ? 'Kirim perbaikan' : 'Kirim untuk ditinjau'}</Btn>
          <Btn type="button" variant="ghost" onClick={() => setShowForm(false)}>Batal</Btn>
        </form>
      </Sheet>
      <Nav items={learnerNav} />
    </Phone>
  )
}

export function Cerita() {
  const [stories, setStories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase.from('cerita').select(storySelect).eq('status', 'terbit').order('dibuat', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return
        if (queryError) setError(queryError.message)
        else setStories((data || []).map(mapStory))
        setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <Phone className="pb-20">
      <header className="bg-white px-5 pb-5 pt-6">
        <Logo />
        <div className="mt-4"><Chip tone="sun">PUSTAKA NUSANTARA</Chip></div>
        <h1 className="mt-2 text-2xl font-extrabold text-forest">Cerita Rakyat</h1>
        <p className="text-sm text-gray-600">Baca kisah dari berbagai daerah dan temukan pesan baiknya.</p>
      </header>
      <main className="space-y-3 p-4">
        {loading && <p role="status" className="py-8 text-center text-sm text-gray-500">Memuat cerita…</p>}
        {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">Cerita gagal dimuat: {error}</p>}
        {stories.map((story) => (
          <Link to={`/cerita/${story.id}`} key={story.id} className="block">
            <Card className="flex items-center gap-4 transition hover:-translate-y-0.5 hover:shadow-md">
              {story.illustrationUrl
                ? <img src={story.illustrationUrl} alt="" className="h-16 w-16 shrink-0 rounded-2xl object-cover" />
                : <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sun/20 text-3xl">📖</span>}
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-extrabold text-leaf">{story.region} · {story.category}</span>
                <b className="mt-1 block text-forest">{story.title}</b>
                <span className="mt-1 block text-xs text-gray-600">{story.summary}</span>
              </span>
              <ArrowLeft aria-hidden="true" className="rotate-180 text-leaf" size={18} />
            </Card>
          </Link>
        ))}
        {!loading && !error && !stories.length && <Card className="py-10 text-center"><BookOpenText className="mx-auto text-leaf" size={30} /><p className="mt-2 font-extrabold text-forest">Cerita sedang disiapkan</p><p className="mt-1 text-xs text-gray-500">Cerita yang telah dipublikasikan akan muncul di sini.</p></Card>}
      </main>
      <Nav items={learnerNav} />
    </Phone>
  )
}

export function BacaCerita() {
  const { id } = useParams()
  const [story, setStory] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const storyId = Number(id)
    if (!Number.isSafeInteger(storyId) || storyId < 1) {
      setError('Cerita tidak ditemukan.')
      setLoading(false)
      return () => { active = false }
    }
    supabase.from('cerita').select(storySelect).eq('id', storyId).eq('status', 'terbit').maybeSingle()
      .then(({ data, error: queryError }) => {
        if (!active) return
        if (queryError) setError(queryError.message)
        else if (!data) setError('Cerita tidak ditemukan atau belum dipublikasikan.')
        else setStory(mapStory(data))
        setLoading(false)
      })
    return () => { active = false }
  }, [id])

  return (
    <Phone className="pb-20">
      <main className="p-4">
        <Link to="/cerita" className="inline-flex items-center gap-2 text-sm font-extrabold text-forest"><ArrowLeft size={17} /> Kembali ke cerita</Link>
        {loading && <p role="status" className="py-10 text-center text-sm text-gray-500">Memuat cerita…</p>}
        {error && <Card className="mt-4 text-sm text-red-700">{error}</Card>}
        {story && <Card className="mt-4">
          {story.illustrationUrl && <img src={story.illustrationUrl} alt="" className="mb-4 h-48 w-full rounded-2xl object-cover" />}
          <Chip tone="green">{story.region} · {story.category}</Chip>
          <h1 className="mt-2 text-2xl font-extrabold text-forest">{story.title}</h1>
          <p className="mt-2 text-sm leading-6 text-gray-700">{story.content}</p>
          {story.moral && <div className="mt-4 rounded-2xl bg-mint p-4"><b className="text-sm text-forest">Pesan moral</b><p className="mt-1 text-sm text-gray-700">{story.moral}</p></div>}
        </Card>}
      </main>
      <Nav items={learnerNav} />
    </Phone>
  )
}

export function Peringkat() {
  const { profile } = useAuth()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase.from('public_rankings').select('id,nama,xp,bahasa').order('xp', { ascending: false }).limit(20)
      .then(({ data, error: queryError }) => {
        if (!active) return
        if (queryError) setError(queryError.message)
        else setRows(data || [])
        setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <Phone className="pb-20">
      <header className="bg-white px-5 pb-5 pt-6">
        <Logo />
        <div className="mt-4"><Chip tone="sun">APRESIASI PEMBELAJAR</Chip></div>
        <h1 className="mt-2 text-2xl font-extrabold text-forest">Peringkat Mingguan</h1>
        <p className="text-sm text-gray-600">Terus belajar dan kumpulkan XP bersama Sahabat Basa.</p>
      </header>
      <main className="p-4">
        <Card className="relative overflow-hidden bg-gradient-to-br from-[#fff0c8] to-[#f9d976] text-center">
          <div className="absolute -right-5 -top-5 text-8xl opacity-20"><Trophy /></div>
          <div className="relative"><Chip tone="sun">LIGA EMAS · MINGGU INI</Chip><h2 className="mt-2 text-xl font-extrabold text-forest">Belajar bersama, tumbuh bersama</h2><p className="mt-1 text-xs text-gray-700">XP bertambah setiap kali kamu menuntaskan latihan.</p></div>
        </Card>
        {loading && <p role="status" className="py-8 text-center text-sm text-gray-500">Memuat peringkat…</p>}
        {error && <p role="alert" className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700">Peringkat gagal dimuat: {error}</p>}
        {!loading && !error && rows.length > 0 && <div className="mt-5 grid grid-cols-3 items-end gap-2">
          {[rows[1], rows[0], rows[2]].filter(Boolean).map((row, slot) => {
            const place = slot === 1 ? 1 : slot === 0 ? 2 : 3
            const isMe = row.id === profile?.id
            return <Card key={row.id} className={`flex flex-col items-center px-2 py-3 text-center ${place === 1 ? 'min-h-44 border-2 border-sun bg-[#fff4d4]' : 'min-h-36'} ${isMe ? 'ring-2 ring-leaf' : ''}`}>
              {place === 1 ? <Crown className="mb-1 text-amber-500" size={21} /> : <Medal className={`mb-1 ${place === 2 ? 'text-slate-400' : 'text-orange-500'}`} size={20} />}
              <span className={`grid h-12 w-12 place-items-center rounded-full font-extrabold text-forest ${place === 1 ? 'bg-sun/40' : 'bg-mint'}`}>{row.nama?.[0] || 'S'}</span>
              <b className="mt-2 w-full truncate text-xs text-forest">{row.nama}{isMe ? ' (Kamu)' : ''}</b>
              <small className="truncate text-[10px] text-gray-500">Basa {row.bahasa}</small>
              <strong className="mt-1 text-sm text-forest">{row.xp} XP</strong>
              <span className="mt-auto rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-forest">#{place}</span>
            </Card>
          })}
        </div>}
        {!loading && !error && rows.length > 3 && <div className="mt-4 space-y-2">{rows.slice(3).map((row, index) => <Card key={row.id} className={`flex items-center gap-3 ${row.id === profile?.id ? 'border-2 border-leaf bg-mint' : ''}`}>
          <b className="w-7 text-center text-forest">#{index + 4}</b>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-sun/30 font-extrabold text-forest">{row.nama?.[0] || 'S'}</span>
          <span className="min-w-0 flex-1"><b className="block truncate text-sm text-forest">{row.nama}{row.id === profile?.id ? ' (Kamu)' : ''}</b><small className="text-xs text-gray-500">Basa {row.bahasa}</small></span>
          <b className="text-sm text-forest">{row.xp} XP</b>
        </Card>)}</div>}
        {!loading && !error && !rows.length && <Card className="mt-4 py-8 text-center"><Trophy className="mx-auto text-leaf" size={30} /><p className="mt-2 font-extrabold text-forest">Peringkat belum tersedia</p><p className="mt-1 text-xs text-gray-500">Selesaikan latihan untuk mulai mengumpulkan XP.</p></Card>}
      </main>
      <Nav items={learnerNav} />
    </Phone>
  )
}

export function Profil() {
  const go = useNavigate()
  const { profile, session } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const name = profile?.nama || 'Sahabat Basa'
  const signOut = async () => {
    setBusy(true)
    setError('')
    const { error: signOutError } = await supabase.auth.signOut()
    setBusy(false)
    if (signOutError) {
      setError(signOutError.message)
      return
    }
    go('/', { replace: true })
  }
  return (
    <Phone className="pb-20">
      <header className="bg-white px-5 pb-5 pt-6"><Logo /><h1 className="mt-3 text-2xl font-extrabold text-forest">Profil Saya</h1></header>
      <main className="space-y-4 p-4">
        <Card className="text-center">
          <img src={kanci} alt="Maskot LestariBasa" className="mx-auto h-24 w-24 rounded-full object-cover ring-4 ring-mint" />
          <h2 className="mt-3 text-xl font-extrabold text-forest">{name}</h2>
          <p className="text-sm text-gray-500">{session?.user.email}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-sun/20 p-3"><b className="block text-lg text-forest">{profile?.xp ?? 0}</b><span className="text-xs text-gray-600">Total XP</span></div>
            <div className="rounded-2xl bg-mint p-3"><b className="block text-lg text-forest">{profile?.streak ?? 0}</b><span className="text-xs text-gray-600">Hari belajar</span></div>
          </div>
        </Card>
        <Card>
          <h2 className="font-extrabold text-forest"><Settings className="mr-2 inline text-leaf" size={17} />Preferensi belajar</h2>
          <div className="mt-3 flex justify-between border-t border-leaf/10 pt-3 text-sm"><span>Bahasa pilihan</span><b>Basa {profile?.bahasa || 'Jawa'}</b></div>
          <div className="mt-3 flex justify-between border-t border-leaf/10 pt-3 text-sm"><span>Target harian</span><b>{profile?.target_menit || 10} menit</b></div>
        </Card>
        <Btn to="/kontribusi" variant="soft">Bagikan cerita atau kosakata</Btn>
        {error && <p role="alert" className="rounded-2xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        <button type="button" onClick={signOut} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-mint px-4 py-3.5 text-sm font-extrabold uppercase tracking-wide text-forest disabled:opacity-60"><LogOut size={17} />{busy ? 'Keluar…' : 'Keluar dari akun'}</button>
      </main>
      <Nav items={learnerNav} />
    </Phone>
  )
}
