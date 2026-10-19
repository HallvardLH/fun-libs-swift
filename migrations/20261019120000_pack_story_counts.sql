-- Pack stories now come in several languages, so counting them by selecting every row (capped at 1000 rows by the API)
-- no longer works. Count them in the database instead, per pack and language. security invoker, so it follows the
-- libs_packs read policies (v4 and the website only see English).
create or replace function public.pack_story_counts()
returns table (pack text, language_code public.locale, stories bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select p.pack, p.language_code, count(*)
  from public.libs_packs p
  where coalesce(p.deleted, false) = false
  group by 1, 2;
$$;

grant execute on function public.pack_story_counts() to anon, authenticated;

-- Packs are listed by pack and language.
create index if not exists libs_packs_pack_language_idx on public.libs_packs (pack, language_code);

notify pgrst, 'reload schema';
