-- Báo tường điện tử Khoa SPQS
-- Chạy toàn bộ trong Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'editor' check (role in ('editor','admin')),
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  excerpt text default '',
  content text not null,
  cover_url text,
  published boolean not null default false,
  author_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.articles enable row level security;

-- Hàm kiểm tra quyền admin, tránh vòng lặp RLS khi đọc profiles.
create or replace function public.is_spqs_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_spqs_admin() from public;
grant execute on function public.is_spqs_admin() to authenticated;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = auth.uid() or public.is_spqs_admin());

drop policy if exists "Admins manage profiles" on public.profiles;
create policy "Admins manage profiles"
on public.profiles for all to authenticated
using (public.is_spqs_admin())
with check (public.is_spqs_admin());

drop policy if exists "Public read published, admins read all" on public.articles;
create policy "Public read published, admins read all"
on public.articles for select
using (published = true or public.is_spqs_admin());

drop policy if exists "Admins create articles" on public.articles;
create policy "Admins create articles"
on public.articles for insert to authenticated
with check (public.is_spqs_admin() and author_id = auth.uid());

drop policy if exists "Admins update articles" on public.articles;
create policy "Admins update articles"
on public.articles for update to authenticated
using (public.is_spqs_admin())
with check (public.is_spqs_admin());

drop policy if exists "Admins delete articles" on public.articles;
create policy "Admins delete articles"
on public.articles for delete to authenticated
using (public.is_spqs_admin());

-- SAU KHI TẠO TÀI KHOẢN TRONG AUTHENTICATION > USERS:
-- thay EMAIL_BAN_BIEN_TAP bằng email thực tế, rồi chạy câu lệnh:
-- insert into public.profiles (id, role, display_name)
-- select id, 'admin', 'Ban Biên tập Khoa SPQS'
-- from auth.users where email = 'EMAIL_BAN_BIEN_TAP'
-- on conflict (id) do update set role = 'admin';

-- Mọi thành viên Ban Biên tập cần quyền quản trị đều phải có dòng profiles role='admin'.
-- Không đưa service_role key vào config.js hoặc GitHub.

-- Audio và media storage: chạy sau phần schema chính.
alter table public.articles add column if not exists audio_url text;
alter table public.articles add column if not exists audio_title text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-media','article-media',true,36700160,
 array['image/jpeg','image/png','image/webp','image/gif','audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/x-m4a'])
on conflict (id) do update set public=true,file_size_limit=36700160,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists "Public can read article media" on storage.objects;
create policy "Public can read article media" on storage.objects for select using (bucket_id='article-media');
drop policy if exists "Admins upload article media" on storage.objects;
create policy "Admins upload article media" on storage.objects for insert to authenticated with check (bucket_id='article-media' and public.is_spqs_admin());
drop policy if exists "Admins update article media" on storage.objects;
create policy "Admins update article media" on storage.objects for update to authenticated using (bucket_id='article-media' and public.is_spqs_admin()) with check (bucket_id='article-media' and public.is_spqs_admin());
drop policy if exists "Admins delete article media" on storage.objects;
create policy "Admins delete article media" on storage.objects for delete to authenticated using (bucket_id='article-media' and public.is_spqs_admin());
