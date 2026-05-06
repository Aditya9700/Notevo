-- ============================================================
-- NOTEVO — Supabase Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- FOLDERS
-- ─────────────────────────────────────────────
create table folders (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  name        text not null,
  color       text default '#6366f1',
  icon        text default 'folder',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table folders enable row level security;

create policy "Users can manage own folders"
  on folders for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─────────────────────────────────────────────
-- NOTES
-- ─────────────────────────────────────────────
create table notes (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  folder_id   uuid references folders(id) on delete set null,
  title       text not null default 'Untitled',
  content     jsonb,           -- Tiptap JSON doc
  content_text text,           -- Plain text for search
  tags        text[] default '{}',
  is_pinned   boolean default false,
  is_archived boolean default false,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table notes enable row level security;

create policy "Users can manage own notes"
  on notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Full text search index
create index notes_fts_idx on notes
  using gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content_text, '')));

-- ─────────────────────────────────────────────
-- PUBLIC SHARES
-- ─────────────────────────────────────────────
create table shares (
  id          uuid primary key default uuid_generate_v4(),
  note_id     uuid references notes(id) on delete cascade not null,
  user_id     uuid references auth.users(id) on delete cascade not null,
  slug        text unique not null,
  is_active   boolean default true,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table shares enable row level security;

create policy "Users can manage own shares"
  on shares for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Anyone can view active shares"
  on shares for select
  using (is_active = true);

-- ─────────────────────────────────────────────
-- TAGS (derived from notes.tags)
-- ─────────────────────────────────────────────
create view user_tags as
  select distinct user_id, unnest(tags) as tag
  from notes
  where not is_archived;

-- ─────────────────────────────────────────────
-- UPDATED_AT trigger
-- ─────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger folders_updated_at
  before update on folders
  for each row execute function update_updated_at();

create trigger notes_updated_at
  before update on notes
  for each row execute function update_updated_at();
