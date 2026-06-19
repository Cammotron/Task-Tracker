-- TaskFlow database schema
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- Safe to re-run: policies are dropped-if-exists and functions use CREATE OR REPLACE.

-- =====================================================================
-- Tables
-- =====================================================================

-- profiles: one row per auth user, created automatically on sign up.
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

-- tasks: user-owned task items.
create table if not exists public.tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  title       text not null,
  description text default '',
  due_date    timestamptz,
  priority    text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  completed   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- =====================================================================
-- Indexes
-- =====================================================================

create index if not exists tasks_user_id_idx
  on public.tasks (user_id);

create index if not exists tasks_user_id_completed_idx
  on public.tasks (user_id, completed);

-- =====================================================================
-- Row Level Security
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.tasks    enable row level security;

-- profiles policies (a user can only touch their own profile row).
drop policy if exists "Profiles are viewable by owner"   on public.profiles;
drop policy if exists "Profiles are insertable by owner"  on public.profiles;
drop policy if exists "Profiles are updatable by owner"   on public.profiles;
drop policy if exists "Profiles are deletable by owner"   on public.profiles;

create policy "Profiles are viewable by owner"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Profiles are insertable by owner"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Profiles are updatable by owner"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Profiles are deletable by owner"
  on public.profiles for delete
  using (auth.uid() = id);

-- tasks policies (a user can only touch their own tasks).
drop policy if exists "Tasks are viewable by owner"  on public.tasks;
drop policy if exists "Tasks are insertable by owner" on public.tasks;
drop policy if exists "Tasks are updatable by owner"  on public.tasks;
drop policy if exists "Tasks are deletable by owner"  on public.tasks;

create policy "Tasks are viewable by owner"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Tasks are insertable by owner"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Tasks are updatable by owner"
  on public.tasks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Tasks are deletable by owner"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- =====================================================================
-- Trigger: auto-create a profile row when a new auth user signs up
-- =====================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- =====================================================================
-- Trigger: keep tasks.updated_at fresh on UPDATE
-- =====================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row
  execute function public.set_updated_at();
