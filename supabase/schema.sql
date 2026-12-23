-- ============================================================
-- NOCHEBUENA ARCADE '26 — Esquema SQL para Supabase
-- Pega y ejecuta TODO este script en: Supabase -> SQL Editor
-- ============================================================

-- 1. Tabla de Salas (rooms)
create table if not exists public.rooms (
  code text primary key,
  host_token text not null,
  status text not null default 'lobby', -- 'lobby' | 'playing' | 'final'
  current_game text,                    -- 'show' | 'impostor' | 'torneo' | 'verdad'
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tabla de Jugadores (players)
create table if not exists public.players (
  id text primary key,
  room_code text not null references public.rooms(code) on delete cascade,
  character_id text not null,
  name text not null,
  avatar_url text not null default '',
  tag text not null default '',
  color text not null default '#38e8ff',
  score integer not null default 0,
  stats jsonb not null default '{}'::jsonb,
  is_bot boolean not null default false,
  connected_at timestamptz not null default now()
);

create index if not exists idx_players_room_code on public.players(room_code);

-- 3. Tabla de Respuestas / Votos por ronda (submissions)
create table if not exists public.submissions (
  id text primary key,
  room_code text not null references public.rooms(code) on delete cascade,
  round_key text not null,
  player_id text not null references public.players(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_submissions_room_round on public.submissions(room_code, round_key);

-- 4. Trigger automático para updated_at en rooms
create or replace function public.set_rooms_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_rooms_updated_at on public.rooms;
create trigger trg_rooms_updated_at
  before update on public.rooms
  for each row execute function public.set_rooms_updated_at();

-- 5. Habilitar Row Level Security con acceso libre para juego familiar sin login
alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "public_all_rooms" on public.rooms;
create policy "public_all_rooms" on public.rooms
  for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "public_all_players" on public.players;
create policy "public_all_players" on public.players
  for all to anon, authenticated
  using (true) with check (true);

drop policy if exists "public_all_submissions" on public.submissions;
create policy "public_all_submissions" on public.submissions
  for all to anon, authenticated
  using (true) with check (true);

-- 6. Habilitar Realtime (REPLICA IDENTITY FULL para recibir updates y deletes completos)
alter table public.rooms replica identity full;
alter table public.players replica identity full;
alter table public.submissions replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'rooms'
  ) then
    alter publication supabase_realtime add table public.rooms;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'players'
  ) then
    alter publication supabase_realtime add table public.players;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'submissions'
  ) then
    alter publication supabase_realtime add table public.submissions;
  end if;
end $$;
