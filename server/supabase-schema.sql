-- Supabase schema for users, chats, training_data
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password text not null,
  role text default 'user',
  "createdAt" timestamptz default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  "createdAt" timestamptz default now()
);

create table if not exists public.training_data (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  text text not null,
  embedding real[] not null,
  "createdAt" timestamptz default now()
);
