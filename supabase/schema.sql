-- Self-Reflecting Room — schema
-- Jalankan sekali di Supabase Dashboard → SQL Editor → New query → Run.

-- 1) Tabel metadata rekaman
create table if not exists public.recordings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  instagram text,
  video_path text not null,
  duration_ms integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.recordings enable row level security;

drop policy if exists "recordings_insert_own" on public.recordings;
create policy "recordings_insert_own"
  on public.recordings for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "recordings_select_own" on public.recordings;
create policy "recordings_select_own"
  on public.recordings for select to authenticated
  using (auth.uid() = user_id);

-- Akses API eksplisit (auto-grant tabel baru dimatikan)
grant usage on schema public to authenticated;
grant select, insert on public.recordings to authenticated;

-- 2) Storage bucket privat untuk video
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('recordings', 'recordings', false, 104857600, array['video/webm', 'video/mp4'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "recordings_upload_own" on storage.objects;
create policy "recordings_upload_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "recordings_read_own" on storage.objects;
create policy "recordings_read_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'recordings'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
