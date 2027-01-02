create table if not exists public.romsay_moods (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  mood smallint not null check (mood between 1 and 5),
  created_at timestamptz not null default now()
);
alter table public.romsay_moods add column legacy_id text;
create unique index moods_import on public.romsay_moods(user_id, legacy_id);
create index moods_history on public.romsay_moods(user_id, created_at desc, id desc);
alter table public.romsay_moods enable row level security;
drop policy if exists "own moods only" on public.romsay_moods;
create policy own_moods on public.romsay_moods for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.romsay_journal (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  chat_id text not null,
  content text not null check (content ~ '[^[:space:]]'),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index journal_history on public.romsay_journal(user_id, created_at desc, id desc);
alter table public.romsay_journal enable row level security;
create policy own_journal on public.romsay_journal for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.romsay_moods, public.romsay_journal from public, anon, authenticated;
grant select, insert, delete on public.romsay_moods, public.romsay_journal to authenticated;
grant update(content) on public.romsay_journal to authenticated;

create function public.clear_mood_journal(owner_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is distinct from owner_id or owner_id is null then
    raise exception 'Account mismatch';
  end if;
  delete from public.romsay_journal where user_id = owner_id;
  delete from public.romsay_moods where user_id = owner_id;
end;
$$;
revoke all on function public.clear_mood_journal(uuid) from public, anon;
grant execute on function public.clear_mood_journal(uuid) to authenticated;
