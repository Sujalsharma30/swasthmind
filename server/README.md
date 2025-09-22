### Backend Server (Node.js + Express + Supabase)

Setup:
- Copy `.env.example` to `.env` and fill values.
- Install: `npm install`
- Run: `npm start`

Environment:
- PORT, SUPABASE_URL, SUPABASE_KEY (service role), JWT_SECRET

Endpoints:
- POST /auth/signup
- POST /auth/login
- GET /auth/me (cookie or Bearer token)
- POST /auth/logout
- POST /chat (auth)
- POST /train (auth + admin, multipart field `file` or `text`)

Persistent Login:
- Server sets httpOnly `token` cookie on login/signup. Frontend fetches `/auth/me` on app load to restore session.

Supabase Tables (SQL):
```sql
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
```

Notes:
- Ensure RLS policies allow the server (service role key) to insert/select as coded.
- For production, set cookie `secure: true` and specific CORS origin.
