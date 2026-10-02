begin;

-- Fun Libs v5: tags, avatars, follows, blocks, reports, saved stories, per-user plays
-- and a feed view with trending/search support.
-- Additive only: v4 keeps working against the same tables, policies and functions.

-- ---------------------------------------------------------------------------
-- Profiles: v5 avatar ("color:symbol"), alongside the old image URL.
alter table public.profiles add column if not exists avatar text;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, email, avatar_url, avatar)
  values (
    new.id,
    new.raw_user_meta_data->>'username',
    new.raw_user_meta_data->>'email',
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'avatar'
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Libs: tags and a kid-friendly flag chosen when publishing.
alter table public.libs add column if not exists tags text[] not null default '{}';
alter table public.libs add column if not exists kid_friendly boolean not null default false;
create index if not exists libs_author_idx on public.libs (author);
create index if not exists libs_created_at_idx on public.libs (created_at desc);
create index if not exists libs_tags_idx on public.libs using gin (tags);
create index if not exists likes_lib_id_idx on public.likes (lib_id);
create index if not exists likes_user_id_idx on public.likes (user_id);

-- ---------------------------------------------------------------------------
-- Follows
create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  followee_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followee_id),
  check (follower_id <> followee_id)
);
create index if not exists follows_followee_idx on public.follows (followee_id);
alter table public.follows enable row level security;
create policy "Follows are public" on public.follows for select using (true);
create policy "Users follow as themselves" on public.follows for insert to authenticated
  with check ((select auth.uid()) = follower_id);
create policy "Users unfollow as themselves" on public.follows for delete to authenticated
  using ((select auth.uid()) = follower_id);

-- ---------------------------------------------------------------------------
-- Blocks: private to the person who blocked.
create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.blocks enable row level security;
create policy "Users see their own blocks" on public.blocks for select to authenticated
  using ((select auth.uid()) = blocker_id);
create policy "Users block as themselves" on public.blocks for insert to authenticated
  with check ((select auth.uid()) = blocker_id);
create policy "Users unblock as themselves" on public.blocks for delete to authenticated
  using ((select auth.uid()) = blocker_id);

-- ---------------------------------------------------------------------------
-- Reports: anyone signed in can file one; only admins (dashboard) can read them.
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lib_id bigint references public.libs (id) on delete set null,
  reported_user_id uuid references public.profiles (id) on delete set null,
  reason text not null check (reason in ('hateful', 'sexual_violent', 'harassment', 'spam', 'other')),
  details text check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'actioned', 'dismissed')),
  created_at timestamptz not null default now(),
  check (lib_id is not null or reported_user_id is not null)
);
alter table public.reports enable row level security;
create policy "Users file reports as themselves" on public.reports for insert to authenticated
  with check ((select auth.uid()) = reporter_id);

-- ---------------------------------------------------------------------------
-- Saved stories: a snapshot of a finished story, so later edits don't change it.
create table if not exists public.saved_stories (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  lib_id bigint,
  pack text,
  title text not null,
  parsed_text jsonb not null,
  parsed_prompts jsonb not null,
  user_input jsonb not null,
  players jsonb,
  created_at timestamptz not null default now()
);
create index if not exists saved_stories_user_idx on public.saved_stories (user_id, created_at desc);
alter table public.saved_stories enable row level security;
create policy "Users see their saved stories" on public.saved_stories for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users save stories as themselves" on public.saved_stories for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users delete their saved stories" on public.saved_stories for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Per-user plays, for "Hide stories I've played". Written only through record_play().
create table if not exists public.user_plays (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lib_id bigint not null references public.libs (id) on delete cascade,
  played_at timestamptz not null default now(),
  primary key (user_id, lib_id)
);
alter table public.user_plays enable row level security;
create policy "Users see their own plays" on public.user_plays for select to authenticated
  using ((select auth.uid()) = user_id);

-- Counts a play (like v4's increment_plays) and remembers that this user played it.
create or replace function public.record_play(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.libs set plays = plays + 1 where id = p_id;
  if auth.uid() is not null and exists (select 1 from public.profiles where id = auth.uid()) then
    insert into public.user_plays (user_id, lib_id) values (auth.uid(), p_id)
    on conflict (user_id, lib_id) do update set played_at = now();
  end if;
end;
$$;
grant execute on function public.record_play(bigint) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Feed view: libs with author, like count, word count and a trending score.
-- security_invoker so row-level security and auth.uid() apply to the caller.
-- Trending = (3 × likes + plays + 1) / (hours since published + 2)^1.5
create or replace view public.libs_feed
with (security_invoker = true)
as
select
  l.id,
  l.author,
  l.title,
  l.parsed_text,
  l.parsed_prompts,
  l.created_at,
  l.plays,
  l.tags,
  l.kid_friendly,
  coalesce(lk.like_count, 0)::int as like_count,
  coalesce(jsonb_array_length(l.parsed_prompts), 0) as word_count,
  p.username as author_username,
  p.avatar as author_avatar,
  p.avatar_url as author_avatar_url,
  (3 * coalesce(lk.like_count, 0) + l.plays + 1)::float8
    / power(extract(epoch from (now() - l.created_at)) / 3600.0 + 2, 1.5) as trending_score
from public.libs l
left join public.profiles p on p.id = l.author
left join lateral (select count(*) as like_count from public.likes where lib_id = l.id) lk on true
where coalesce(l.deleted, false) = false
  and not exists (
    select 1 from public.blocks b
    where b.blocker_id = (select auth.uid()) and b.blocked_id = l.author
  );
grant select on public.libs_feed to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Profile stats in one round trip.
create or replace function public.profile_stats(p_user uuid)
returns table (libs int, plays bigint, likes bigint, followers bigint, following bigint)
language sql
stable
security invoker
set search_path = public
as $$
  select
    (select count(*)::int from libs where author = p_user),
    (select coalesce(sum(plays), 0) from libs where author = p_user),
    (select count(*) from likes k join libs l on l.id = k.lib_id where l.author = p_user),
    (select count(*) from follows where followee_id = p_user),
    (select count(*) from follows where follower_id = p_user);
$$;
grant execute on function public.profile_stats(uuid) to anon, authenticated;

-- Whether an email already has an account, without exposing anyone's email.
create or replace function public.email_in_use(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from profiles where lower(email) = lower(trim(p_email)));
$$;
grant execute on function public.email_in_use(text) to anon, authenticated;

commit;
