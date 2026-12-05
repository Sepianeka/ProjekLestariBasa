-- Jalankan di Supabase → SQL Editor
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nama text, peran text check (peran in ('pelajar','kontributor','admin')) default 'pelajar',
  xp int default 0, streak int default 0, aktif boolean default true
);
create table kata (
  id bigint generated always as identity primary key,
  bahasa text, level int, kata text, arti text, contoh text, status text default 'draf'
);
create table kontribusi (
  id bigint generated always as identity primary key,
  oleh uuid references profiles(id), judul text, jenis text, bahasa text, isi text,
  status text check (status in ('menunggu','disetujui','ditolak')) default 'menunggu',
  alasan_tolak text, dibuat timestamptz default now()
);
alter table profiles enable row level security;
alter table kata enable row level security;
alter table kontribusi enable row level security;
create policy "baca kata terbit" on kata for select using (status = 'terbit');
create policy "kontributor lihat miliknya" on kontribusi for select using (oleh = auth.uid());
