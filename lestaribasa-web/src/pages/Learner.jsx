import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { Phone, Btn, Card, Chip, Logo, Field, Nav } from '../ui'
import { levels, word, quiz } from '../data'
import kanci from '../assets/kanci.jpg'

const learnerNav = [['/belajar', '🏠', 'Belajar'], ['#', '📖', 'Cerita', 1], ['#', '🏆', 'Peringkat', 1], ['#', '👤', 'Profil', 1]]

export function Welcome() {
  return (
    <Phone className="flex flex-col items-center px-6 pt-14 text-center">
      <img src={kanci} alt="Kanci" className="h-52 w-52 rounded-full object-cover shadow-lg ring-4 ring-white" />
      <Chip tone="sun">✨ Aplikasi belajar budaya</Chip>
      <h1 className="mt-2 text-4xl font-extrabold text-forest">LestariBasa</h1>
      <p className="mt-2 text-sm text-gray-600">Lestarikan bahasa daerah Nusantara lewat petualangan seru & interaktif!</p>
      <div className="mt-8 w-full space-y-3">
        <Btn to="/masuk">Saya sudah punya akun</Btn>
        <Btn to="/masuk" variant="soft">Daftar akun baru</Btn>
      </div>
      <Link to="/admin/masuk" className="mt-6 text-xs font-bold text-forest/70 underline">Masuk sebagai admin</Link>
    </Phone>
  )
}

export function Masuk() {
  const go = useNavigate()
  const [f, setF] = useState({ email: '', pass: '' })
  const [err, setErr] = useState({})
  const [fail, setFail] = useState(0)
  const submit = () => {
    const e = {}
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Format email belum benar. Contoh: nama@email.com'
    if (!f.pass) e.pass = 'Kata sandi tidak boleh kosong'
    setErr(e)
    if (Object.keys(e).length) return
    if (f.pass !== 'lestari123') return setFail((n) => n + 1)
    go('/belajar')
  }
  const locked = fail >= 3
  return (
    <Phone className="px-6 pt-10">
      <div className="text-center">
        <img src={kanci} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" />
        <h1 className="mt-3 text-2xl font-extrabold text-forest">{locked ? 'Tunggu Sebentar Ya' : 'Selamat Datang Kembali!'}</h1>
        <p className="text-sm text-gray-600">{locked ? 'Kamu sudah mencoba beberapa kali. Coba lagi beberapa menit lagi.' : 'Yuk, lanjutkan petualangan melestarikan bahasa daerah.'}</p>
      </div>
      {fail > 0 && !locked && (
        <div className="mt-4 rounded-2xl bg-red-50 p-3 text-xs font-bold text-red-700">Email atau kata sandi salah. Coba periksa lagi ya. (Percobaan {fail}/3)</div>
      )}
      <div className="mt-5 space-y-3">
        <Field label="Alamat Email" type="email" value={f.email} error={err.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="nama@email.com" disabled={locked} />
        <Field label="Kata Sandi" type="password" value={f.pass} error={err.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} disabled={locked} />
      </div>
      <p className="mt-2 text-[11px] text-gray-500">Demo: kata sandi “lestari123”.</p>
      <div className="mt-5"><Btn onClick={submit} disabled={locked} className={locked ? 'opacity-50' : ''}>Masuk sekarang</Btn></div>
    </Phone>
  )
}

export function Beranda() {
  const pos = ['ml-0', 'ml-24', 'ml-40', 'ml-24', 'ml-0']
  return (
    <Phone className="pb-20">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white px-4 py-3 shadow-sm">
        <Logo />
        <div className="flex gap-3 text-sm font-extrabold"><span>🔥 7</span><span>⭐ 340</span><span>❤️ 5</span></div>
      </header>
      <div className="p-4">
        <Card className="bg-mint">
          <Chip tone="green">Daerah 1 · Jawa Tengah</Chip>
          <h2 className="mt-1 font-extrabold text-forest">Unggah-ungguh & Sapaan</h2>
          <div className="mt-2 h-2 rounded-full bg-white"><div className="h-2 w-3/5 rounded-full bg-leaf" /></div>
        </Card>
        <div className="mt-6 space-y-6 px-6">
          {levels.map((l, i) => (
            <div key={l.id} className={pos[i % pos.length]}>
              <Link to={l.state === 'locked' ? '#' : '/pelajaran'} className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl font-extrabold text-white ${l.state === 'done' ? 'bg-leaf btn3d' : l.state === 'now' ? 'bg-sun btn3d ring-4 ring-sun/40' : 'bg-gray-300'}`}>
                {l.state === 'done' ? '✓' : l.state === 'now' ? '▶' : '🔒'}
              </Link>
              <p className="mt-1 text-xs font-extrabold text-forest">{l.id}. {l.title}</p>
              <p className="text-[11px] text-gray-500">{l.sub}</p>
            </div>
          ))}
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
  return (
    <Phone className="px-5 pb-8 pt-4">
      <div className="mb-4 flex items-center gap-3"><Link to="/belajar" className="text-xl">✕</Link><div className="h-2 flex-1 rounded-full bg-white"><div className="h-2 w-1/3 rounded-full bg-leaf" /></div></div>
      <Chip tone="sun">Kata baru · Basa Jawa</Chip>
      <h1 className="mt-2 text-2xl font-extrabold">Kenali Kata Baru</h1>
      <Card className="mt-4 text-center">
        <img src={kanci} alt="Kanci" className="mx-auto h-40 w-40 rounded-3xl object-cover" />
        <p className="mt-3 text-4xl font-extrabold text-forest">{word.jawa}</p>
        <p className="text-gray-600">{word.arti}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Btn onClick={() => say(word.jawa)}>🔊 Dengarkan</Btn>
          <Btn variant="soft" onClick={() => say(word.jawa, 0.5)}>🐢 Pelan</Btn>
        </div>
      </Card>
      <Card className="mt-3 bg-mint text-sm"><b>Kanci:</b> “Ayo ucapkan! {word.tip}”</Card>
      <div className="mt-6"><Btn to="/kuis">Lanjut →</Btn></div>
    </Phone>
  )
}

export function Kuis() {
  const go = useNavigate()
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)
  const [hearts, setHearts] = useState(5)
  const q = quiz[i]
  const ok = pick === q.a
  const next = () => {
    const s = score + (ok ? 1 : 0)
    if (i + 1 >= quiz.length) return go('/selesai', { state: { s, n: quiz.length } })
    setScore(s); setI(i + 1); setPick(null); setChecked(false)
  }
  const check = () => { setChecked(true); if (!ok) setHearts((h) => h - 1) }
  return (
    <Phone className="px-5 pb-40 pt-4">
      <div className="mb-4 flex items-center gap-3"><Link to="/belajar" className="text-xl">✕</Link><div className="h-2 flex-1 rounded-full bg-white"><div className="h-2 rounded-full bg-leaf" style={{ width: `${((i + (checked ? 1 : 0)) / quiz.length) * 100}%` }} /></div><span className="font-extrabold">❤️ {hearts}</span></div>
      <Chip tone="sun">Kuis pilihan ganda · Basa Jawa</Chip>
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
  const s = state?.s ?? 0, n = state?.n ?? quiz.length
  return (
    <Phone className="px-6 pt-12 text-center">
      <img src={kanci} alt="" className="mx-auto h-44 w-44 rounded-full object-cover shadow-lg" />
      <h1 className="mt-4 text-3xl font-extrabold text-forest">Luar Biasa!</h1>
      <p className="text-gray-600">Level selesai! Kamu makin fasih berbahasa daerah Nusantara.</p>
      <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
        <Card><b className="text-xl">+{s * 10}</b><br />XP</Card>
        <Card><b className="text-xl">{Math.round((s / n) * 100)}%</b><br />Ketepatan</Card>
        <Card><b className="text-xl">{s}/{n}</b><br />Benar</Card>
      </div>
      <div className="mt-8 space-y-3"><Btn to="/belajar">Lanjut belajar →</Btn><Btn to="/pelajaran" variant="soft">Ulangi sesi</Btn></div>
    </Phone>
  )
}
