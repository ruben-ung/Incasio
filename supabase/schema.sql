-- Run once in Supabase → SQL Editor.
-- One workspace document per user; row-level security keeps every account's data private.
create table if not exists public.workspaces (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.workspaces enable row level security;

create policy "own workspace: select" on public.workspaces for select using (auth.uid() = user_id);
create policy "own workspace: insert" on public.workspaces for insert with check (auth.uid() = user_id);
create policy "own workspace: update" on public.workspaces for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own workspace: delete" on public.workspaces for delete using (auth.uid() = user_id);
