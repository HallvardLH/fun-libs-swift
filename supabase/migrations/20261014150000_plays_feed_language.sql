-- Plays carry their story's language, so the finished text follows that language's rules (src/game/nb for Norwegian).
-- Added as the last column; otherwise the same view as in the published_plays migration.
begin;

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
  coalesce(lk.like_count, 0)::int as like_count,
  l.language_code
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

notify pgrst, 'reload schema';

commit;
