-- ResumeBuilder cross-device sync — run once in Supabase SQL Editor.
-- Stores one JSON blob per user email: account profile (name/photo from
-- Google sign-in, appearance), saved resumes, and the auto-saved draft.
-- Passwords are NEVER synced.
--
-- SECURITY NOTE: this app signs users in locally / with Google Identity
-- Services, not Supabase Auth, so requests arrive as the "anon" role.
-- The policies below let anon read/write rows, which means anyone who has
-- the (public) anon key AND knows a user's email could read/overwrite that
-- user's resumes. That is the trade-off of the no-backend design.
-- For real per-user privacy, switch sign-in to Supabase Auth and replace
-- the policies with the auth.email() versions commented at the bottom.

create table if not exists public.resumebuilder_data (
  email      text primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.resumebuilder_data enable row level security;

drop policy if exists "rb anon select" on public.resumebuilder_data;
drop policy if exists "rb anon insert" on public.resumebuilder_data;
drop policy if exists "rb anon update" on public.resumebuilder_data;

create policy "rb anon select" on public.resumebuilder_data
  for select to anon using (true);
create policy "rb anon insert" on public.resumebuilder_data
  for insert to anon with check (true);
create policy "rb anon update" on public.resumebuilder_data
  for update to anon using (true) with check (true);

-- Stronger alternative (requires Supabase Auth sign-in, role = authenticated):
-- create policy "rb own row" on public.resumebuilder_data
--   for all to authenticated
--   using (auth.email() = email) with check (auth.email() = email);
