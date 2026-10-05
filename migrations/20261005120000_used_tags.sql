-- Tags that at least one visible story has, so the apps and the website only offer tag filters that find something.
-- Security invoker: row-level security on libs decides which stories count, so hidden stories don't.
create or replace function public.used_tags()
returns text[]
language sql
stable
security invoker
set search_path = ''
as $$
  select coalesce(array_agg(distinct t order by t), '{}')
  from public.libs l, unnest(l.tags) as t
  where l.hidden_reason is null;
$$;

grant execute on function public.used_tags() to anon, authenticated;
