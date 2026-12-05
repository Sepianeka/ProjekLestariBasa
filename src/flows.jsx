import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCircle2, ChevronRight, Clock3, FileAudio, FileText, Headphones, Leaf, Mic, Plus, Save, Send, ShieldCheck, Sparkles, Upload, Users, X } from 'lucide-react';

export const initialContributions = [
  {
    id: 101,
    title: 'Salam dalam Basa Jawa',
    type: 'Kosakata',
    language: 'Basa Jawa',
    region: 'Jawa Tengah',
    category: 'Kosakata',
    description: 'Sapaan sederhana yang digunakan sehari-hari.',
    content: 'Sugeng enjing berarti selamat pagi.',
    pronunciation: 'sugeng enjing',
    audioName: '',
    authorName: 'Ayu Lestari',
    authorEmail: 'ayu.lestari@email.id',
    status: 'Menunggu',
    submittedAt: 'Hari ini'
  }
];

const languageOptions = ['Jawa', 'Sunda', 'Bali', 'Minang', 'Bugis', 'Madura', 'Batak'];
const targets = [5, 10, 15, 20];

function FlowHeader({ eyebrow, title, description, onBack, step }) {
  return (
    <header className="flow-header">
      {onBack && <button className="flow-back" onClick={onBack} aria-label="Kembali"><ArrowLeft size={20} /></button>}
      <div className="flow-brand"><span className="brand-mark"><Leaf size={19} /></span><b>Lestari<span>Basa</span></b></div>
      {step && <span className="flow-step">{step}</span>}
      <div className="flow-intro">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </header>
  );
}

export function UserWelcomeFlow({ onEnter, onAdmin }) {
  const [stage, setStage] = useState('welcome');
  const [role, setRole] = useState('Pelajar');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('Jawa');
  const [target, setTarget] = useState(10);

  useEffect(() => { window.scrollTo(0, 0); }, [stage]);

  const chooseRole = (selectedRole) => {
    setRole(selectedRole);
    setStage('register');
  };

  const register = (event) => {
    event.preventDefault();
    if (role === 'Pelajar') setStage('setup');
    else onEnter({ name, email, role, language, target });
  };

  return (
    <div className="flow-shell">
      <FlowHeader
        eyebrow={stage === 'setup' ? 'LANGKAH 2 DARI 2' : 'PETUALANGAN BAHASA NUSANTARA'}
        title={stage === 'welcome' ? 'Bahasa daerah, cerita kita.' : stage === 'role' ? 'Mau bergabung sebagai siapa?' : stage === 'register' ? 'Buat akun LestariBasa' : 'Pilih bahasa & ritme'}
        description={stage === 'welcome' ? 'Belajar bahasa daerah lewat cerita, latihan, dan budaya.' : stage === 'role' ? 'Pilih perjalanan yang paling sesuai untukmu.' : stage === 'register' ? 'Satu akun untuk mulai menjaga bahasa dan budaya.' : 'Kamu bisa menambahkan bahasa lain kapan saja.'}
        onBack={stage === 'welcome' ? null : () => setStage(stage === 'setup' ? 'register' : stage === 'register' ? 'role' : 'welcome')}
        step={stage === 'setup' ? '2 / 2' : stage === 'register' ? '1 / 2' : null}
      />
      {stage === 'welcome' && (
        <section className="flow-panel welcome-panel">
          <div className="welcome-illustration" aria-hidden="true">🌾📚</div>
          <div className="flow-tag"><Sparkles size={14} /> BELAJAR SERU BERSAMA KANCI</div>
          <h2>Jelajahi bahasa dari Sabang sampai Merauke.</h2>
          <p>Mulai dari satu kata, temukan banyak cerita, dan lestarikan budaya bersama.</p>
          <button className="btn primary full" onClick={() => setStage('role')}>Mulai petualangan <ArrowRight size={17} /></button>
          <button className="flow-text-button" onClick={onAdmin}><ShieldCheck size={15} /> Masuk sebagai admin</button>
        </section>
      )}
      {stage === 'role' && (
        <section className="flow-panel role-panel">
          <button className="role-card" onClick={() => chooseRole('Pelajar')}>
            <span className="role-card-icon learner"><BookOpen size={23} /></span>
            <span><small>01 · BELAJAR</small><b>Pelajar</b><em>Belajar bahasa daerah, ikuti kuis, dan kumpulkan pencapaian.</em><strong>Pilih pelajar <ChevronRight size={16} /></strong></span>
          </button>
          <button className="role-card" onClick={() => chooseRole('Kontributor')}>
            <span className="role-card-icon contributor"><Users size={23} /></span>
            <span><small>02 · BERBAGI</small><b>Kontributor</b><em>Bagikan kosakata, cerita, atau rekaman suara daerahmu.</em><strong>Pilih kontributor <ChevronRight size={16} /></strong></span>
          </button>
          <button className="flow-text-button" onClick={() => setStage('welcome')}><ArrowLeft size={15} /> Kembali</button>
        </section>
      )}
      {stage === 'register' && (
        <form className="flow-panel flow-form" onSubmit={register}>
          <div className="flow-tag"><ShieldCheck size={14} /> DAFTAR SEBAGAI {role.toUpperCase()}</div>
          <label>Nama lengkap<input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama yang ingin ditampilkan" /></label>
          <label>Email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" /></label>
          <label>Kata sandi<input required minLength={6} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" /></label>
          <button className="btn primary full">Lanjutkan <ArrowRight size={17} /></button>
          <p className="flow-note">Akun demo ini hanya tersimpan di browser perangkat ini.</p>
        </form>
      )}
      {stage === 'setup' && (
        <form className="flow-panel flow-form setup-form" onSubmit={(event) => { event.preventDefault(); onEnter({ name, email, role, language, target }); }}>
          <label>Bahasa daerah yang ingin dipelajari
            <div className="language-options">{languageOptions.map((option) => <button type="button" className={language === option ? 'language-option selected' : 'language-option'} key={option} onClick={() => setLanguage(option)}>{option}{language === option && <Check size={16} />}</button>)}</div>
          </label>
          <label>Target belajar harian
            <div className="target-options">{targets.map((minutes) => <button type="button" className={target === minutes ? 'target-option selected' : 'target-option'} key={minutes} onClick={() => setTarget(minutes)}>{minutes} menit</button>)}</div>
          </label>
          <button className="btn primary full">Simpan & mulai belajar <ArrowRight size={17} /></button>
        </form>
      )}
    </div>
  );
}

export function ContributorHome({ items, onNew, onResume }) {
  const mine = items.filter((item) => item.status === 'Draft' || item.status === 'Menunggu' || item.status === 'Ditolak');
  return (
    <div className="flow-shell contributor-home">
      <div className="flow-page-heading">
        <div><span className="eyebrow">RUANG KONTRIBUTOR</span><h1>Warisan kata dimulai darimu.</h1><p>Bagikan bahasa dan cerita dari daerahmu.</p></div>
        <button className="btn primary" onClick={() => onNew()}><Plus size={17} /> Buat kontribusi</button>
      </div>
      <section className="contributor-welcome">
        <div><div className="flow-tag"><Sparkles size={14} /> KONTRIBUSI UNTUK NUSANTARA</div><h2>Satu kata darimu, warisan untuk semua.</h2><p>Kirim cerita, kosakata, dan audio untuk ditinjau kurator.</p><button className="btn white-btn" onClick={() => onNew()}>Mulai kontribusi <ArrowRight size={16} /></button></div>
        <div className="contributor-art" aria-hidden="true">🪶</div>
      </section>
      <div className="flow-section-heading"><div><h2>Kiriman saya</h2><p>Pantau status kiriman dan lanjutkan drafmu.</p></div><span className="small-pill">{mine.length} kiriman</span></div>
      <div className="submission-list">
        {mine.map((item) => <article className="submission-card" key={item.id}>
          <div className="submission-icon"><FileText size={19} /></div>
          <div className="submission-copy"><b>{item.title}</b><small>{item.type} · {item.region || item.language}</small><span className={`flow-status ${item.status === 'Menunggu' ? 'waiting' : item.status === 'Ditolak' ? 'rejected' : 'draft-status'}`}>{item.status}</span>{item.reviewReason && <em>Catatan kurator: {item.reviewReason}</em>}</div>
          {item.status === 'Draft' && <button className="btn small secondary" onClick={() => onResume(item)}>Lanjutkan</button>}
        </article>)}
        {!mine.length && <div className="flow-empty"><FileText size={24} /><b>Belum ada kiriman</b><span>Kontribusi pertamamu akan muncul di sini.</span></div>}
      </div>
    </div>
  );
}

const emptyContribution = {
  type: '',
  title: '',
  language: 'Basa Jawa',
  region: 'Jawa Tengah',
  category: 'Kosakata',
  description: '',
  content: '',
  pronunciation: '',
  characters: '',
  moral: '',
  audioName: ''
};

export function ContributionWizard({ initial, onCancel, onSaveDraft, onSubmit }) {
  const [step, setStep] = useState(initial?.type ? 2 : 1);
  const [form, setForm] = useState(() => ({ ...emptyContribution, ...initial }));
  const [audioUrl, setAudioUrl] = useState('');
  const [recording, setRecording] = useState(false);
  const [audioError, setAudioError] = useState('');
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => { window.scrollTo(0, 0); }, [step]);

  useEffect(() => () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  const startRecording = async () => {
    setAudioError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setAudioError('Perekaman tidak tersedia di browser ini. Silakan unggah file audio.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const nextUrl = URL.createObjectURL(blob);
        setAudioUrl((currentUrl) => { if (currentUrl) URL.revokeObjectURL(currentUrl); return nextUrl; });
        update('audioName', 'Rekaman suara.webm');
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (error) {
      setAudioError(error instanceof Error ? `Mikrofon tidak dapat diakses: ${error.message}` : 'Mikrofon tidak dapat diakses. Silakan unggah file audio.');
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    setRecording(false);
  };

  const saveDraft = () => onSaveDraft({ ...form, status: 'Draft' });
  const submit = () => onSubmit({ ...form, status: 'Menunggu', submittedAt: new Date().toLocaleDateString('id-ID') });

  return (
    <div className="flow-shell wizard-shell">
      <FlowHeader eyebrow="KIRIM KONTRIBUSI" title="Bagikan cerita daerahmu" description="Kontribusimu akan ditinjau kurator sebelum diterbitkan." onBack={onCancel} step={`${step === 1 ? 1 : step === 2 ? 2 : 3} / 3`} />
      <div className="wizard-progress"><i style={{ width: `${step === 1 ? 25 : step === 2 ? 55 : step === 3 ? 80 : 100}%` }} /></div>
      <section className="flow-panel wizard-panel">
        {step === 1 && <>
          <div className="flow-tag">LANGKAH 1 · PILIH JENIS KONTRIBUSI</div>
          <h2>Apa yang ingin kamu bagikan?</h2>
          <div className="contribution-types">
            {['Kosakata', 'Cerita Rakyat'].map((type) => <button type="button" key={type} className={form.type === type ? 'contribution-type selected' : 'contribution-type'} onClick={() => update('type', type)}>
              <span>{type === 'Kosakata' ? <BookOpen size={22} /> : <Sparkles size={22} />}</span><b>{type}</b><small>{type === 'Kosakata' ? 'Arti kata dan cara pengucapan' : 'Kisah dan pesan dari daerahmu'}</small>{form.type === type && <CheckCircle2 size={18} />}
            </button>)}
          </div>
          <button className="btn primary full" disabled={!form.type} onClick={() => setStep(2)}>Lanjutkan <ArrowRight size={17} /></button>
        </>}
        {step === 2 && <form className="flow-form" onSubmit={(event) => { event.preventDefault(); setStep(3); }}>
          <div className="flow-tag">LANGKAH 2 · INFORMASI KONTRIBUSI</div>
          <h2>Lengkapi detail {form.type === 'Cerita Rakyat' ? 'cerita' : 'kosakata'}.</h2>
          <label>{form.type === 'Cerita Rakyat' ? 'Judul cerita' : 'Kata atau frasa'}<input required value={form.title} onChange={(event) => update('title', event.target.value)} placeholder={form.type === 'Cerita Rakyat' ? 'Contoh: Asal-usul Danau Toba' : 'Contoh: Sugeng enjing'} /></label>
          {form.type === 'Cerita Rakyat' ? <>
            <div className="flow-form-row"><label>Asal daerah<select value={form.region} onChange={(event) => update('region', event.target.value)}>{['Jawa Tengah','Yogyakarta','Jawa Barat','Bali','Sumatera Barat','Kalimantan Timur','Sulawesi Selatan','Papua'].map((region) => <option key={region}>{region}</option>)}</select></label><label>Kategori<select value={form.category} onChange={(event) => update('category', event.target.value)}>{['Legenda','Mite','Fabel','Sage','Cerita rakyat'].map((category) => <option key={category}>{category}</option>)}</select></label></div>
            <label>Ringkasan cerita<textarea required rows="2" value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
            <label>Isi cerita<textarea required rows="5" value={form.content} onChange={(event) => update('content', event.target.value)} /></label>
            <label>Tokoh & pesan moral<input value={form.characters} onChange={(event) => update('characters', event.target.value)} placeholder="Tokoh utama (opsional)" /></label>
            <label>Pesan moral<textarea rows="2" value={form.moral} onChange={(event) => update('moral', event.target.value)} /></label>
          </> : <>
            <div className="flow-form-row"><label>Bahasa daerah<select value={form.language} onChange={(event) => update('language', event.target.value)}>{['Basa Jawa','Basa Sunda','Basa Bali','Basa Minang','Bahasa Bugis','Bahasa Madura','Bahasa Batak'].map((language) => <option key={language}>{language}</option>)}</select></label><label>Wilayah<select value={form.region} onChange={(event) => update('region', event.target.value)}>{['Jawa Tengah','Yogyakarta','Jawa Barat','Bali','Sumatera Barat','Sulawesi Selatan','Madura','Sumatera Utara'].map((region) => <option key={region}>{region}</option>)}</select></label></div>
            <label>Arti / deskripsi<textarea required rows="2" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Tuliskan arti kata ini dalam Bahasa Indonesia." /></label>
            <label>Contoh penggunaan<textarea required rows="3" value={form.content} onChange={(event) => update('content', event.target.value)} placeholder="Tuliskan contoh kalimat." /></label>
            <label>Panduan pelafalan<input value={form.pronunciation} onChange={(event) => update('pronunciation', event.target.value)} placeholder="Cara melafalkan (opsional)" /></label>
          </>}
          <div className="wizard-actions"><button type="button" className="btn secondary" onClick={() => setStep(1)}>Kembali</button><button className="btn primary">Lanjut: audio <ArrowRight size={16} /></button></div>
        </form>}
        {step === 3 && <>
          <div className="flow-tag">LANGKAH 3 · UNGGAH & REKAM SUARA</div>
          <h2>Tambahkan pelafalan atau cerita.</h2>
          <p className="flow-note">Audio opsional, tetapi membantu pelajar mengenali bunyi bahasa daerah.</p>
          <label className="upload-zone"><Upload size={23} /><b>Pilih file audio</b><span>MP3, WAV, atau WebM</span><input type="file" accept="audio/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) { update('audioName', file.name); setAudioUrl((oldUrl) => { if (oldUrl) URL.revokeObjectURL(oldUrl); return URL.createObjectURL(file); }); } }} /></label>
          <div className="record-controls">{recording ? <button className="btn danger" onClick={stopRecording}><AudioLines size={17} /> Selesai merekam</button> : <button className="btn secondary" onClick={startRecording}><Mic size={17} /> Rekam suara</button>}{audioError && <p className="error-text">{audioError}</p>}</div>
          {form.audioName && <div className="audio-selected"><FileAudio size={18} /><span>{form.audioName}</span><button aria-label="Hapus audio" onClick={() => { update('audioName', ''); setAudioUrl((oldUrl) => { if (oldUrl) URL.revokeObjectURL(oldUrl); return ''; }); }}><X size={16} /></button></div>}
          {audioUrl && <audio className="audio-preview" controls src={audioUrl}>Browser ini tidak mendukung pemutar audio.</audio>}
          <div className="wizard-actions"><button className="btn secondary" onClick={() => setStep(2)}>Kembali</button><button className="btn primary" onClick={() => setStep(4)}>Tinjau kiriman <ArrowRight size={16} /></button></div>
        </>}
        {step === 4 && <>
          <div className="flow-tag">TINJAU & KIRIM</div>
          <h2>Periksa kontribusimu sebelum dikirim.</h2>
          <div className="review-summary"><span>{form.type} · {form.region}</span><h3>{form.title}</h3><p>{form.description}</p><div className="review-content">{form.content}</div>{form.audioName && <small><Headphones size={14} /> Audio: {form.audioName}</small>}</div>
          <p className="flow-note">Setelah dikirim, kontribusi masuk ke antrean kurator. Kamu bisa memantau statusnya di Kiriman Saya.</p>
          <div className="wizard-actions"><button className="btn secondary" onClick={() => setStep(3)}>Kembali</button><button className="btn primary" onClick={submit}><Send size={16} /> Kirim untuk ditinjau</button></div>
          <button className="flow-text-button" onClick={saveDraft}><Save size={15} /> Simpan sebagai draf</button>
        </>}
      </section>
    </div>
  );
}

export function ContributionQueue({ items, onReview }) {
  const [filter, setFilter] = useState('Menunggu');
  const filtered = items.filter((item) => filter === 'Semua' || item.status === filter);
  return (
    <div className="flow-shell queue-shell">
      <div className="flow-page-heading"><div><span className="eyebrow">KURASI BUDAYA</span><h1>Verifikasi kontribusi</h1><p>Tinjau dan pastikan setiap kiriman layak dipublikasikan.</p></div><span className="queue-count"><Clock3 size={16} /> {items.filter((item) => item.status === 'Menunggu').length} menunggu</span></div>
      <div className="flow-tabs">{['Menunggu','Terpublikasi','Ditolak','Semua'].map((status) => <button key={status} className={filter === status ? 'active' : ''} onClick={() => setFilter(status)}>{status}{status === 'Menunggu' && <b>{items.filter((item) => item.status === status).length}</b>}</button>)}</div>
      <div className="queue-list">{filtered.map((item) => <article className="queue-card" key={item.id}>
        <div className="queue-card-icon">{item.type === 'Cerita Rakyat' ? '📚' : '🗣️'}</div>
        <div className="queue-card-copy"><div className="queue-meta"><span>{item.type}</span><span>·</span><span>{item.region || item.language}</span></div><h2>{item.title}</h2><p>{item.description}</p><small>Oleh {item.authorName || 'Kontributor'} · {item.submittedAt || 'Baru saja'}</small></div>
        <div className="queue-card-action"><span className={`flow-status ${item.status === 'Menunggu' ? 'waiting' : item.status === 'Ditolak' ? 'rejected' : 'published-status'}`}>{item.status}</span>{item.status === 'Menunggu' && <button className="btn primary small" onClick={() => onReview(item)}>Tinjau <ChevronRight size={15} /></button>}</div>
      </article>)}
      {!filtered.length && <div className="flow-empty"><CheckCircle2 size={24} /><b>{filter === 'Menunggu' ? 'Antrean kurasi kosong' : 'Belum ada kiriman di sini'}</b><span>Kiriman baru dari kontributor akan muncul di halaman ini.</span></div>}</div>
    </div>
  );
}

export function ContributionReview({ item, onClose, onApprove, onReject }) {
  const [reason, setReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  return (
    <div className="overlay flow-overlay" onClick={onClose}>
      <section className="form-dialog contribution-review-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head"><div><div className="eyebrow">TINJAU KONTRIBUSI</div><h2>{item.title}</h2><p>{item.type} · {item.region || item.language} · oleh {item.authorName || 'Kontributor'}</p></div><button className="icon-btn" onClick={onClose} aria-label="Tutup"><X /></button></div>
        <div className="review-detail"><b>Deskripsi</b><p>{item.description}</p><b>Isi kontribusi</b><div>{item.content}</div>{item.pronunciation && <><b>Pelafalan</b><p>{item.pronunciation}</p></>}{item.characters && <><b>Tokoh</b><p>{item.characters}</p></>}{item.moral && <><b>Pesan moral</b><p>{item.moral}</p></>}{item.audioName && <p className="audio-info"><FileAudio size={15} /> File audio: {item.audioName} <small>(prototipe lokal: hanya nama file yang dicatat)</small></p>}</div>
        {rejecting ? <form className="reject-form" onSubmit={(event) => { event.preventDefault(); onReject(reason); }}><label>Alasan penolakan<textarea required minLength={5} rows="3" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Jelaskan bagian yang perlu diperbaiki." /></label><div className="wizard-actions"><button type="button" className="btn secondary" onClick={() => setRejecting(false)}>Batal</button><button className="btn danger">Kirim penolakan</button></div></form> : <div className="dialog-actions"><button className="btn secondary" onClick={() => setRejecting(true)}>Tolak kontribusi</button><button className="btn primary" onClick={onApprove}><CheckCircle2 size={16} /> Publikasikan</button></div>}
      </section>
    </div>
  );
}
