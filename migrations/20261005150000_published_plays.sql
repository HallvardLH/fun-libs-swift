-- Published plays: a finished story someone chose to share, so others can laugh at their words.
-- Only the words are stored; the story text comes from the lib, so a play shows the story as it is now.
-- Pack stories live in libs_packs, not libs, so they can't be published (that would give paid stories away).

create table if not exists public.published_plays (
  id bigint generated always as identity primary key,
  lib_id bigint not null references public.libs (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  inputs text[] not null check (cardinality(inputs) between 1 and 100),
  -- Set by a moderator (dashboard) to take a play down.
  hidden_reason text check (hidden_reason in ('moderator')),
  created_at timestamptz not null default now()
);
create index if not exists published_plays_created_idx on public.published_plays (created_at desc);
create index if not exists published_plays_lib_idx on public.published_plays (lib_id);
create index if not exists published_plays_user_idx on public.published_plays (user_id);

-- One word per blank, each a single short line.
create or replace function public.published_plays_check()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  blanks int;
begin
  select coalesce(jsonb_array_length(parsed_prompts), 0) into blanks from public.libs where id = new.lib_id;
  if blanks is null or cardinality(new.inputs) <> blanks then
    raise exception 'A play needs one word for each blank';
  end if;
  if exists (select 1 from unnest(new.inputs) w where char_length(w) > 60 or w ~ '[\r\n]') then
    raise exception 'Words must be under 60 characters';
  end if;
  return new;
end;
$$;

drop trigger if exists published_plays_check on public.published_plays;
create trigger published_plays_check
  before insert or update of inputs, lib_id on public.published_plays
  for each row execute function public.published_plays_check();

alter table public.published_plays enable row level security;
create policy "Published plays are public unless taken down" on public.published_plays for select
  using (hidden_reason is null or (select auth.uid()) = user_id);
create policy "Users publish plays as themselves" on public.published_plays for insert to authenticated
  with check ((select auth.uid()) = user_id and hidden_reason is null);
create policy "Users delete their own plays" on public.published_plays for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Hearts on plays.
create table if not exists public.play_likes (
  play_id bigint not null references public.published_plays (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (play_id, user_id)
);
create index if not exists play_likes_user_idx on public.play_likes (user_id);
alter table public.play_likes enable row level security;
create policy "Play likes are public" on public.play_likes for select using (true);
create policy "Users like plays as themselves" on public.play_likes for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users unlike plays as themselves" on public.play_likes for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Reports can point at a play.
alter table public.reports add column if not exists play_id bigint references public.published_plays (id) on delete set null;
do $$
declare
  c text;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.reports'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%reported_user_id IS NOT NULL%'
  loop
    execute format('alter table public.reports drop constraint %I', c);
  end loop;
end;
$$;
alter table public.reports add constraint reports_target_check
  check (lib_id is not null or reported_user_id is not null or play_id is not null);

-- ---------------------------------------------------------------------------
-- Feed of plays with the story, the player and the like count.
-- security_invoker, so the libs read policy hides plays of hidden stories, and blocks apply to the caller.
create or replace view public.plays_feed
with (security_invoker = true)
as
select
  pp.id,
  pp.lib_id,
  pp.user_id,
  pp.inputs,
  pp.created_at,
  l.title,
  l.parsed_text,
  l.parsed_prompts,
  l.author as lib_author,
  p.username as player_username,
  p.avatar as player_avatar,
  p.avatar_url as player_avatar_url,
  coalesce(lk.like_count, 0)::int as like_count
from public.published_plays pp
join public.libs l on l.id = pp.lib_id
left join public.profiles p on p.id = pp.user_id
left join lateral (select count(*) as like_count from public.play_likes where play_id = pp.id) lk on true
where pp.hidden_reason is null
  and coalesce(l.deleted, false) = false
  and l.hidden_reason is null
  -- A story edited to a different number of blanks no longer fits the words, so drop those plays.
  and cardinality(pp.inputs) = coalesce(jsonb_array_length(l.parsed_prompts), 0)
  and not exists (
    select 1 from public.blocks b
    where b.blocker_id = (select auth.uid()) and b.blocked_id in (pp.user_id, l.author)
  );
grant select on public.plays_feed to anon, authenticated;
