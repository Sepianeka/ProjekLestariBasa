# LestariBasa (web)

React + Vite + Tailwind. Tampilan mengikuti desain Stitch (lebar ponsel di tengah layar).

## Menjalankan di komputer
1. Pasang Node.js (https://nodejs.org, versi LTS).
2. Buka terminal di folder ini, lalu: `npm install`
3. Jalankan: `npm run dev` → buka alamat yang muncul (biasanya http://localhost:5173)

## Yang sudah ada
- Pelajar: Selamat Datang → Masuk (demo sandi `lestari123`) → Jalur Belajar → Kenali Kata Baru → Kuis → Level Selesai
- Admin: `/admin/masuk` → Beranda → Verifikasi Kontribusi → Tinjau (setujui / minta perbaikan / tolak)

Data masih contoh di `src/data.js`. Skema database siap pakai ada di `supabase/schema.sql`.

## Publish
Unggah folder ke GitHub, lalu impor di vercel.com (Framework: Vite). `vercel.json` sudah mengatur rute.
