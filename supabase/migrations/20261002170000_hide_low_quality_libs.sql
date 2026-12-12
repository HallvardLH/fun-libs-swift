begin;

-- Shadow-hide low-quality stories: only their author can see them.
-- A story is low quality when it has fewer than 40 letters of its own text, or fewer than
-- 4 letters per blank (mostly blanks). Keep in sync with src/game/quality.ts.
-- Applies to v4 as well, because it's enforced by the libs read policy.

alter table public.libs add column if not exists hidden_reason text
  check (hidden_reason in ('low_quality', 'moderator'));
-- Set by a moderator (dashboard) to keep a story visible even if the rule flags it.
alter table public.libs add column if not exists quality_approved boolean not null default false;

create or replace function public.lib_is_low_quality(p_text jsonb, p_prompts jsonb)
returns boolean
language sql
immutable
as $$
  with s as (
    select
      length(regexp_replace(coalesce((select string_agg(e, '') from jsonb_array_elements_text(coalesce(p_text, '[]'::jsonb)) e), ''), '[^[:alpha:]]', '', 'g')) as letters,
      coalesce(jsonb_array_length(p_prompts), 0) as blanks
  )
  select letters < 40 or letters < 4 * blanks from s;
$$;

-- Re-evaluate on every insert and on edits to the text. A moderator's hide or approval sticks.
create or replace function public.libs_set_quality()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.hidden_reason = 'moderator' or new.quality_approved then
    if new.quality_approved and new.hidden_reason = 'low_quality' then
      new.hidden_reason := null;
    end if;
    return new;
  end if;
  new.hidden_reason := case when public.lib_is_low_quality(new.parsed_text, new.parsed_prompts) then 'low_quality' end;
  return new;
end;
$$;

drop trigger if exists libs_set_quality on public.libs;
create trigger libs_set_quality
  before insert or update of parsed_text, parsed_prompts, quality_approved, hidden_reason on public.libs
  for each row execute function public.libs_set_quality();

-- Flag existing stories.
update public.libs
set hidden_reason = 'low_quality'
where hidden_reason is null and not quality_approved and public.lib_is_low_quality(parsed_text, parsed_prompts);

-- Hidden stories are readable only by their author.
drop policy if exists "Enable read access for all users" on public.libs;
create policy "Enable read access for all users" on public.libs for select
  using (hidden_reason is null or (select auth.uid()) = author);

-- Expose the flag in the v5 feed view (added as the last column).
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
  l.hidden_reason
from public.libs l
left join public.profiles p on p.id = l.author
left join lateral (select count(*) as like_count from public.likes where lib_id = l.id) lk on true
where coalesce(l.deleted, false) = false
  and not exists (
    select 1 from public.blocks b
    where b.blocker_id = (select auth.uid()) and b.blocked_id = l.author
  );

notify pgrst, 'reload schema';

commit;
