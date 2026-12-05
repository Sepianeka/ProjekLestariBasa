// Data contoh. Nanti diganti data dari database (lihat supabase/schema.sql).
export const levels = [
  { id: 1, title: 'Sapaan Dasar', sub: 'Sugeng Enjang', state: 'done' },
  { id: 2, title: 'Nyuwun Tulung', sub: 'Meminta Bantuan', state: 'done' },
  { id: 3, title: 'Kalawarga & Sedulur', sub: 'Tingkat Dasar · Ngoko', state: 'now' },
  { id: 4, title: 'Wilangan', sub: 'Angka & Hitungan', state: 'locked' },
  { id: 5, title: 'Pasar & Panganan', sub: 'Belanja & Makanan', state: 'locked' },
]
export const word = { jawa: 'Omah', arti: 'Rumah / Tempat Tinggal', tip: 'Omahku resik lan asri.' }
export const quiz = [
  { q: 'Apa bahasa Jawa dari “Makan”?', opts: ['Mangan', 'Turu', 'Mlayu', 'Tuku'], a: 0, why: 'Mangan dipakai dalam Ngoko (sehari-hari). Bentuk Krama Inggil-nya “Dahar”.' },
  { q: 'Apa bahasa Jawa dari “Rumah”?', opts: ['Sepeda', 'Omah', 'Pasar', 'Banyu'], a: 1, why: 'Omah = rumah atau tempat tinggal.' },
  { q: 'Arti “Matur nuwun” adalah…', opts: ['Selamat pagi', 'Terima kasih', 'Sampai jumpa', 'Maaf saya'], a: 1, why: 'Matur nuwun dipakai untuk mengucap terima kasih dengan sopan.' },
]
export const kontribusi0 = [
  { id: 'KR-802', judul: 'Cerita Si Kancil dan Buaya', jenis: 'Cerita Rakyat', bahasa: 'Jawa', oleh: 'Mbah Darmo', tgl: '12 Mei 2024', status: 'menunggu', isi: 'Ing salah sawijining dina, Kancil mlampah-mlampah ing pinggir kali. Wetenge kluwa kluwe sanget, nanging tetuwuhan ing sak kiwa tansaya wis padha garing…' },
  { id: 'KR-794', judul: 'Mangan vs Dahar', jenis: 'Kosakata', bahasa: 'Jawa', oleh: 'Bp. Sutrisno S.Pd', tgl: '10 Mei 2024', status: 'menunggu', isi: 'Tingkatan tutur: Ngoko lugu (Mangan) → Krama Inggil (Dahar). Digunakan menghormati sesepuh atau orang yang lebih tua.' },
  { id: 'KR-781', judul: 'Gula Jawa & Legen', jenis: 'Materi Budaya', bahasa: 'Sunda', oleh: 'Ibu Euis', tgl: '08 Mei 2024', status: 'disetujui', isi: 'Pengenalan minuman tradisional dari nira kelapa dan cara pembuatannya.' },
]
