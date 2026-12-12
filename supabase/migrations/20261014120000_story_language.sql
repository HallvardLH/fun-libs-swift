begin;

-- Stories get a language. Every story so far is English, so existing rows and anything inserted without one
-- (the v4 app) become 'en'. Reuses the `locale` enum that libs_translations already has.
alter table public.libs add column if not exists language_code public.locale not null default 'en';
alter table public.libs_packs add column if not exists language_code public.locale not null default 'en';
create index if not exists libs_language_code_idx on public.libs (language_code);

-- The v4 app is still live, reads these tables directly and can't filter by language, so it must only ever
-- see English. v5 sends `x-fun-libs-client: 5` on every request (src/lib/supabase.ts); anything without it,
-- v4, older v5 builds and the website, sees English only. Restrictive, so it narrows the existing read
-- policies instead of replacing them. libs_feed, plays_feed and used_tags() are security invoker, so they follow it.
create or replace function public.client_reads_all_languages()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(current_setting('request.headers', true)::json ->> 'x-fun-libs-client', '') = '5';
$$;

drop policy if exists "Only v5 reads other languages" on public.libs;
create policy "Only v5 reads other languages" on public.libs as restrictive for select
  using (language_code = 'en' or (select public.client_reads_all_languages()));

drop policy if exists "Only v5 reads other languages" on public.libs_packs;
create policy "Only v5 reads other languages" on public.libs_packs as restrictive for select
  using (language_code = 'en' or (select public.client_reads_all_languages()));

-- Expose the language in the v5 feed view (added as the last column).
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
    / power(extract(epoch from (now() - l.created_at)) / 3600.0 + 2, 1.5) as trending_score,
  l.hidden_reason,
  l.language_code
from public.libs l
left join public.profiles p on p.id = l.author
left join lateral (select count(*) as like_count from public.likes where lib_id = l.id) lk on true
where coalesce(l.deleted, false) = false
  and not exists (
    select 1 from public.blocks b
    where b.blocker_id = (select auth.uid()) and b.blocked_id = l.author
  );

-- Visible stories per language, split into official and community, for the language picker in the filters.
create or replace function public.story_language_counts()
returns table (language_code public.locale, official boolean, stories bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select l.language_code, l.author = 'd27f2d6b-f5ab-454d-9382-e606556dd67d'::uuid, count(*)
  from public.libs l
  where l.hidden_reason is null and coalesce(l.deleted, false) = false
  group by 1, 2;
$$;

grant execute on function public.story_language_counts() to anon, authenticated;

notify pgrst, 'reload schema';

commit;
