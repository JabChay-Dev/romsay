create table public.romsay_reflections (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null check (length(id) between 1 and 128),
  prompt_index integer not null check (prompt_index >= 0),
  prompt_text text not null check (length(prompt_text) between 1 and 1000),
  note text not null check (length(btrim(note)) between 1 and 500),
  mood text check (length(mood) <= 80),
  saved_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index romsay_reflections_history on public.romsay_reflections (user_id, saved_at desc, id);
alter table public.romsay_reflections enable row level security;
revoke all on public.romsay_reflections from public, anon, authenticated;
grant select, insert, delete on public.romsay_reflections to authenticated;
create policy own_reflections on public.romsay_reflections
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
