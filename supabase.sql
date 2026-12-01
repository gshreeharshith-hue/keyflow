-- Keyflow cloud sync. Run this once in Supabase: SQL Editor > New query > paste > Run.
-- Safe to run again: it skips what already exists and recreates the security rules.

-- One row per signed-in user, holding that user's progress (xp, history, records, settings).
create table if not exists public.keyflow_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row level security: each user can only see and change their own row.
alter table public.keyflow_data enable row level security;

drop policy if exists "read own" on public.keyflow_data;
drop policy if exists "insert own" on public.keyflow_data;
drop policy if exists "update own" on public.keyflow_data;
drop policy if exists "delete own" on public.keyflow_data;

create policy "read own" on public.keyflow_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own" on public.keyflow_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own" on public.keyflow_data for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.keyflow_data for delete to authenticated using ((select auth.uid()) = user_id);

-- Signed-in users may use the table (still limited to their own row by the rules above); signed-out visitors get nothing.
revoke all on public.keyflow_data from anon;
grant select, insert, update, delete on public.keyflow_data to authenticated;
