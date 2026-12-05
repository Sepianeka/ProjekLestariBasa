-- Run in Supabase SQL Editor. Safe to re-run for existing projects.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null default 'Sahabat Basa',
  peran text not null default 'pelajar' check (peran in ('pelajar', 'kontributor', 'admin')),
  xp integer not null default 0 check (xp >= 0),
  streak integer not null default 0 check (streak >= 0),
  aktif boolean not null default true,
  bahasa text not null default 'Jawa',
  target_menit integer not null default 10 check (target_menit in (5, 10, 15, 20)),
  dibuat timestamptz not null default now()
);

alter table public.profiles add column if not exists nama text not null default 'Sahabat Basa';
alter table public.profiles add column if not exists peran text not null default 'pelajar';
alter table public.profiles add column if not exists xp integer not null default 0;
alter table public.profiles add column if not exists streak integer not null default 0;
alter table public.profiles add column if not exists aktif boolean not null default true;
alter table public.profiles add column if not exists bahasa text not null default 'Jawa';
alter table public.profiles add column if not exists target_menit integer not null default 10;
alter table public.profiles add column if not exists dibuat timestamptz not null default now();
alter table public.profiles add column if not exists last_active_on date;

create table if not exists public.kata (
  id bigint generated always as identity primary key,
  bahasa text not null,
  level integer not null default 1,
  kategori text not null default 'Kosakata',
  kata text not null,
  arti text not null,
  contoh text,
  pertanyaan text,
  pilihan jsonb not null default '[]'::jsonb,
  jawaban integer,
  gambar_url text,
  status text not null default 'draf' check (status in ('draf', 'terbit')),
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now()
);

alter table public.kata add column if not exists bahasa text not null default 'Jawa';
alter table public.kata add column if not exists level integer not null default 1;
alter table public.kata add column if not exists kata text;
alter table public.kata add column if not exists arti text;
alter table public.kata add column if not exists contoh text;
alter table public.kata add column if not exists status text not null default 'draf';
alter table public.kata add column if not exists kategori text not null default 'Kosakata';
alter table public.kata add column if not exists pertanyaan text;
alter table public.kata add column if not exists pilihan jsonb not null default '[]'::jsonb;
alter table public.kata add column if not exists jawaban integer;
alter table public.kata add column if not exists gambar_url text;
alter table public.kata add column if not exists dibuat timestamptz not null default now();
alter table public.kata add column if not exists diperbarui timestamptz not null default now();

create table if not exists public.lesson_completions (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kata_id bigint not null references public.kata(id) on delete cascade,
  benar integer not null check (benar >= 0),
  jumlah_soal integer not null check (jumlah_soal > 0),
  xp_diperoleh integer not null check (xp_diperoleh >= 0),
  selesai timestamptz not null default now(),
  unique (user_id, kata_id),
  check (benar <= jumlah_soal)
);

create table if not exists public.cerita (
  id bigint generated always as identity primary key,
  judul text not null,
  asal_daerah text not null,
  kategori text not null default 'Legenda',
  ringkasan text not null,
  isi text not null,
  pesan_moral text,
  ilustrasi_url text,
  status text not null default 'draf' check (status in ('draf', 'terbit')),
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now()
);

create table if not exists public.kontribusi (
  id bigint generated always as identity primary key,
  oleh uuid not null references public.profiles(id) on delete cascade,
  judul text not null,
  jenis text not null,
  bahasa text not null,
  asal_daerah text,
  ringkasan text,
  isi text not null,
  contoh text,
  pertanyaan text,
  pilihan jsonb not null default '[]'::jsonb,
  jawaban integer,
  pelafalan text,
  audio_url text,
  status text not null default 'menunggu' check (status in ('draf', 'menunggu', 'disetujui', 'ditolak')),
  alasan_tolak text,
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now()
);

alter table public.kontribusi add column if not exists oleh uuid references public.profiles(id) on delete cascade;
alter table public.kontribusi add column if not exists judul text;
alter table public.kontribusi add column if not exists jenis text;
alter table public.kontribusi add column if not exists bahasa text;
alter table public.kontribusi add column if not exists isi text;
alter table public.kontribusi add column if not exists status text not null default 'menunggu';
alter table public.kontribusi add column if not exists alasan_tolak text;
alter table public.kontribusi add column if not exists dibuat timestamptz not null default now();
alter table public.kontribusi add column if not exists asal_daerah text;
alter table public.kontribusi add column if not exists ringkasan text;
alter table public.kontribusi add column if not exists contoh text;
alter table public.kontribusi add column if not exists pertanyaan text;
alter table public.kontribusi add column if not exists pilihan jsonb not null default '[]'::jsonb;
alter table public.kontribusi add column if not exists jawaban integer;
alter table public.kontribusi add column if not exists pelafalan text;
alter table public.kontribusi add column if not exists audio_url text;
alter table public.kontribusi add column if not exists diperbarui timestamptz not null default now();
alter table public.kontribusi drop constraint if exists kontribusi_status_check;
alter table public.kontribusi add constraint kontribusi_status_check
  check (status in ('draf', 'menunggu', 'perlu_perbaikan', 'disetujui', 'ditolak'));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.peran = 'admin'
      and p.aktif = true
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.record_lesson_completion(
  p_kata_id bigint,
  p_correct_count integer,
  p_question_count integer
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  earned_xp integer;
  inserted_rows integer;
begin
  if current_user_id is null then
    raise exception 'Sign in is required';
  end if;
  if p_correct_count is null or p_question_count is null
    or p_correct_count < 0 or p_question_count <= 0 or p_correct_count > p_question_count then
    raise exception 'Invalid lesson score';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = current_user_id and aktif = true and peran in ('pelajar', 'kontributor')
  ) then
    raise exception 'Active learner profile required';
  end if;
  if not exists (
    select 1 from public.kata
    where id = p_kata_id and status = 'terbit'
  ) then
    raise exception 'Published lesson not found';
  end if;

  earned_xp := p_correct_count * 10;
  insert into public.lesson_completions (user_id, kata_id, benar, jumlah_soal, xp_diperoleh)
  values (current_user_id, p_kata_id, p_correct_count, p_question_count, earned_xp)
  on conflict (user_id, kata_id) do nothing;
  get diagnostics inserted_rows = row_count;

  update public.profiles
  set xp = xp + case when inserted_rows = 1 then earned_xp else 0 end,
      streak = case
        when last_active_on = current_date then streak
        when last_active_on = current_date - 1 then streak + 1
        else 1
      end,
      last_active_on = current_date
  where id = current_user_id;

  return case when inserted_rows = 1 then earned_xp else 0 end;
end;
$$;

create or replace function public.review_contribution(
  p_contribution_id bigint,
  p_decision text,
  p_feedback text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  contribution public.kontribusi%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  if p_decision is null or p_decision not in ('disetujui', 'ditolak', 'menunggu', 'perlu_perbaikan') then
    raise exception 'Invalid contribution decision';
  end if;

  select * into contribution
  from public.kontribusi
  where id = p_contribution_id
  for update;
  if not found then
    raise exception 'Contribution not found';
  end if;
  if contribution.status = 'disetujui' then
    raise exception 'Contribution has already been published';
  end if;

  if p_decision = 'disetujui' then
    if contribution.jenis ilike '%cerita%' or contribution.jenis ilike '%fabel%' then
      insert into public.cerita (judul, asal_daerah, kategori, ringkasan, isi, status)
      values (
        contribution.judul,
        coalesce(nullif(trim(contribution.asal_daerah), ''), 'Nusantara'),
        coalesce(nullif(trim(contribution.jenis), ''), 'Cerita Rakyat'),
        coalesce(nullif(trim(contribution.ringkasan), ''), left(contribution.isi, 220)),
        contribution.isi,
        'terbit'
      );
    else
      if contribution.pertanyaan is null or jsonb_typeof(contribution.pilihan) <> 'array' then
        raise exception 'Kosakata contribution needs a valid quiz question';
      end if;
      if jsonb_array_length(contribution.pilihan) < 2
        or contribution.jawaban is null
        or contribution.jawaban < 0
        or contribution.jawaban >= jsonb_array_length(contribution.pilihan) then
        raise exception 'Kosakata contribution needs a valid quiz question';
      end if;
      insert into public.kata (bahasa, kategori, kata, arti, contoh, pertanyaan, pilihan, jawaban, status)
      values (
        coalesce(nullif(trim(contribution.bahasa), ''), 'Indonesia'),
        coalesce(nullif(trim(contribution.jenis), ''), 'Kosakata'),
        contribution.judul,
        contribution.isi,
        contribution.contoh,
        contribution.pertanyaan,
        contribution.pilihan,
        contribution.jawaban,
        'terbit'
      );
    end if;
  end if;

  update public.kontribusi
  set status = p_decision,
      alasan_tolak = nullif(trim(coalesce(p_feedback, '')), ''),
      diperbarui = now()
  where id = p_contribution_id;
end;
$$;

create or replace function public.admin_set_profile_active(
  p_profile_id uuid,
  p_active boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required';
  end if;
  update public.profiles
  set aktif = p_active
  where id = p_profile_id and peran <> 'admin';
  if not found then
    raise exception 'Profile not found or cannot be changed';
  end if;
end;
$$;

revoke all on function public.review_contribution(bigint, text, text) from public;
revoke all on function public.admin_set_profile_active(uuid, boolean) from public;
revoke all on function public.record_lesson_completion(bigint, integer, integer) from public;
grant execute on function public.review_contribution(bigint, text, text) to authenticated;
grant execute on function public.admin_set_profile_active(uuid, boolean) to authenticated;
grant execute on function public.record_lesson_completion(bigint, integer, integer) to authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nama, peran, bahasa, target_menit)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nama'), ''), 'Sahabat Basa'),
    case when new.raw_user_meta_data ->> 'peran' = 'kontributor' then 'kontributor' else 'pelajar' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'bahasa', ''), 'Jawa'),
    case when (new.raw_user_meta_data ->> 'target_menit') in ('5', '10', '15', '20')
      then (new.raw_user_meta_data ->> 'target_menit')::integer else 10 end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.kata enable row level security;
alter table public.lesson_completions enable row level security;
alter table public.cerita enable row level security;
alter table public.kontribusi enable row level security;

drop policy if exists "profiles_read_self_or_admin" on public.profiles;
create policy "profiles_read_self_or_admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "profiles_admin_manage" on public.profiles;
create policy "profiles_admin_manage" on public.profiles
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "kata_read_published" on public.kata;
create policy "kata_read_published" on public.kata
  for select to anon, authenticated using (status = 'terbit');

drop policy if exists "kata_admin_manage" on public.kata;
create policy "kata_admin_manage" on public.kata
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "lesson_completions_read_self_or_admin" on public.lesson_completions;
create policy "lesson_completions_read_self_or_admin" on public.lesson_completions
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "cerita_read_published" on public.cerita;
create policy "cerita_read_published" on public.cerita
  for select to anon, authenticated using (status = 'terbit');

drop policy if exists "cerita_admin_manage" on public.cerita;
create policy "cerita_admin_manage" on public.cerita
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "kontribusi_read_self_or_admin" on public.kontribusi;
create policy "kontribusi_read_self_or_admin" on public.kontribusi
  for select to authenticated
  using (oleh = (select auth.uid()) or (select public.is_admin()));

drop policy if exists "kontribusi_create_self" on public.kontribusi;
create policy "kontribusi_create_self" on public.kontribusi
  for insert to authenticated
  with check (oleh = (select auth.uid()) and status in ('draf', 'menunggu'));

drop policy if exists "kontribusi_update_self" on public.kontribusi;
create policy "kontribusi_update_self" on public.kontribusi
  for update to authenticated
  using (oleh = (select auth.uid()) and status in ('draf', 'perlu_perbaikan', 'ditolak'))
  with check (oleh = (select auth.uid()) and status in ('draf', 'menunggu', 'perlu_perbaikan', 'ditolak'));

drop policy if exists "kontribusi_admin_manage" on public.kontribusi;
create policy "kontribusi_admin_manage" on public.kontribusi
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

revoke all on public.profiles, public.kata, public.lesson_completions, public.cerita, public.kontribusi from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (nama, bahasa, target_menit) on public.profiles to authenticated;
grant select on public.kata, public.cerita to anon, authenticated;
grant insert, update, delete on public.kata, public.cerita to authenticated;
grant select on public.lesson_completions to authenticated;
grant select on public.kontribusi to authenticated;
grant insert (oleh, judul, jenis, bahasa, asal_daerah, ringkasan, isi, contoh, pertanyaan, pilihan, jawaban, pelafalan, audio_url, status) on public.kontribusi to authenticated;
grant update (judul, jenis, bahasa, asal_daerah, ringkasan, isi, contoh, pertanyaan, pilihan, jawaban, pelafalan, audio_url, status) on public.kontribusi to authenticated;
grant update (status, alasan_tolak) on public.kontribusi to authenticated;
grant usage, select on all sequences in schema public to authenticated;

create or replace view public.public_rankings
with (security_invoker = false)
as
select p.id, p.nama, coalesce(sum(c.xp_diperoleh), 0)::integer as xp, p.bahasa
from public.profiles p
left join public.lesson_completions c
  on c.user_id = p.id and c.selesai >= date_trunc('week', now())
where p.aktif = true and p.peran = 'pelajar'
group by p.id, p.nama, p.bahasa;

grant select on public.public_rankings to anon, authenticated;

insert into public.cerita (judul, asal_daerah, kategori, ringkasan, isi, pesan_moral, status)
select seed.judul, seed.asal_daerah, seed.kategori, seed.ringkasan, seed.isi, seed.pesan_moral, 'terbit'
from (values
  ('Timun Mas & Buto Ijo', 'Jawa Tengah', 'Legenda', 'Kisah keberanian seorang gadis menghadapi raksasa.', 'Timun Mas tumbuh menjadi anak yang berani dan cerdik. Ketika Buto Ijo datang menagih janji, ia berusaha menyelamatkan diri dengan bekal benda-benda ajaib. Dengan keberanian dan akalnya, Timun Mas berhasil mengatasi bahaya.', 'Keberanian, kecerdikan, dan keteguhan hati membantu kita menghadapi kesulitan.'),
  ('Malin Kundang', 'Sumatera Barat', 'Legenda', 'Cerita tentang seorang anak dan kasih sayang ibunya.', 'Malin merantau untuk mengubah nasib. Setelah menjadi saudagar, ia kembali ke kampung halaman, tetapi tidak mengakui ibunya. Kisah ini dikenang sebagai pengingat agar tidak melupakan keluarga.', 'Hormati dan sayangi orang tua, di mana pun kita berada.'),
  ('Si Kancil dan Buaya', 'Nusantara', 'Fabel', 'Kancil mencari cara cerdik untuk menyeberangi sungai.', 'Kancil ingin menyeberangi sungai yang dipenuhi buaya. Ia meminta para buaya berbaris untuk dihitung, lalu melompat di punggung mereka sampai tiba di seberang.', 'Gunakan kecerdikan untuk menyelesaikan masalah tanpa menyakiti.')
) as seed(judul, asal_daerah, kategori, ringkasan, isi, pesan_moral)
where not exists (select 1 from public.cerita existing where existing.judul = seed.judul);

insert into public.kata (bahasa, level, kategori, kata, arti, contoh, pertanyaan, pilihan, jawaban, status)
select seed.bahasa, seed.level, seed.kategori, seed.kata, seed.arti, seed.contoh, seed.pertanyaan, seed.pilihan, seed.jawaban, 'terbit'
from (values
  ('Jawa', 1, 'Sapaan', 'Sugeng enjing', 'Selamat pagi', 'Sugeng enjing, Pak Guru.', 'Apa arti “Sugeng enjing”?', '["Selamat pagi","Selamat malam","Terima kasih","Sampai jumpa"]'::jsonb, 0),
  ('Jawa', 2, 'Kosakata', 'Omah', 'Rumah atau tempat tinggal', 'Omahku resik lan asri.', 'Apa bahasa Jawa dari “rumah”?', '["Pasar","Omah","Banyu","Dalan"]'::jsonb, 1),
  ('Jawa', 3, 'Unggah-ungguh', 'Mangan', 'Makan dalam ragam bahasa Ngoko', 'Aku mangan sega.', 'Kata “mangan” digunakan dalam ragam bahasa apa?', '["Krama Inggil","Ngoko","Bahasa Indonesia","Bahasa Bali"]'::jsonb, 1),
  ('Jawa', 4, 'Ungkapan', 'Matur nuwun', 'Terima kasih', 'Matur nuwun sampun rawuh.', 'Apa arti “Matur nuwun”?', '["Permisi","Selamat pagi","Terima kasih","Maaf"]'::jsonb, 2)
) as seed(bahasa, level, kategori, kata, arti, contoh, pertanyaan, pilihan, jawaban)
where not exists (select 1 from public.kata existing where existing.bahasa = seed.bahasa and existing.kata = seed.kata);
