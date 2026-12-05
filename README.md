# LestariBasa

Aplikasi belajar bahasa dan budaya daerah, dibangun dengan React, Vite, Tailwind CSS, dan Supabase. Antarmuka mengikuti desain mobile LestariBasa.

## Menjalankan secara lokal

1. Pasang Node.js versi LTS.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` dari pengaturan API project Supabase milikmu. Gunakan publishable/anon key, jangan pernah gunakan `service_role`.
5. Di Supabase SQL Editor, jalankan seluruh isi `supabase/schema.sql`.
6. Jalankan `npm run dev`, lalu buka alamat lokal yang ditampilkan Vite.

Gunakan email dan kata sandi milikmu pada halaman daftar. Jika konfirmasi email aktif, buka tautan konfirmasi yang dikirim Supabase sebelum masuk.

## Membuat administrator pertama

Daftarkan akun terlebih dahulu melalui aplikasi dan konfirmasikan emailnya. Setelah itu, jalankan query berikut di Supabase SQL Editor dengan email akunmu:

```sql
update public.profiles p
set peran = 'admin'
from auth.users u
where p.id = u.id
  and u.email = 'EMAIL_ADMIN_MU';
```

Jangan menyediakan pilihan admin pada formulir pendaftaran. Role admin hanya diberikan secara manual dari dashboard database.

## Fitur

- Pelajar: pendaftaran/masuk, jalur materi dari Supabase, latihan kuis, XP dan streak tersimpan, cerita rakyat, peringkat, profil, kiriman kontribusi dan perbaikan kiriman, serta keluar akun.
- Admin: ringkasan, moderasi kontribusi, tambah/publikasi/hapus materi, dan mengaktifkan atau menonaktifkan akun.
- Halaman materi menggunakan `kata` dan `cerita`; data awal kosakata Jawa dan cerita rakyat dimasukkan oleh `supabase/schema.sql`.

## Deploy ke Vercel

Impor repository ke Vercel dengan framework Vite dan pastikan **Root Directory menunjuk ke root repository** (folder yang langsung berisi `package.json`, `src/`, dan `vercel.json`), bukan subfolder `lestaribasa-web/` yang merupakan salinan lama. Build command `npm run build`, output directory `dist`.

Atur `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` di Project Settings → Environment Variables untuk Production, lalu redeploy. Tambahkan domain produksi dan URL callback yang sesuai di Supabase Authentication → URL Configuration. Berkas `vercel.json` menangani fallback untuk route aplikasi.

Nilai `VITE_*` tersedia di browser. Supabase Row Level Security membatasi data; jangan menaruh `service_role` atau rahasia server di variabel `VITE_*`.
