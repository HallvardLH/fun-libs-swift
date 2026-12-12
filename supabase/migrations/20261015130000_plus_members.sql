-- Fun Libs Plus members get gold story cards and a gold profile, so other people's apps need to know who
-- they are. The flag is kept in step with RevenueCat by the revenuecat-webhook edge function (service role).
alter table public.profiles add column if not exists is_plus boolean not null default false;

-- Only the service role may change it; a user can't give themselves the gold.
create or replace function public.keep_is_plus()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_plus is distinct from old.is_plus and coalesce(auth.role(), 'service_role') <> 'service_role' then
    new.is_plus := old.is_plus;
  end if;
  return new;
end;
$$;

drop trigger if exists keep_is_plus on public.profiles;
create trigger keep_is_plus before update on public.profiles
  for each row execute function public.keep_is_plus();

-- Expose it in the v5 feed view (added as the last column).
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
  l.language_code,
  coalesce(p.is_plus, false) as author_plus
from public.libs l
left join public.profiles p on p.id = l.author
left join lateral (select count(*) as like_count from public.likes where lib_id = l.id) lk on true
where coalesce(l.deleted, false) = false
  and not exists (
    select 1 from public.blocks b
    where b.blocker_id = (select auth.uid()) and b.blocked_id = l.author
  );
