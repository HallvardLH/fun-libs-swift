-- Moderation audit log: every action a moderator or admin takes is recorded, with what it was before, and
-- can be undone from the apps' Log screen. Undoing is itself an action, so it's logged too.
--
-- Replaces the functions from 20261212180000_moderation.sql with versions that write to the log. They keep
-- their names and arguments, so the apps don't change how they call them.
begin;

create table if not exists public.moderation_log (
  id bigserial primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in (
    'hide_lib', 'restore_lib', 'hide_play', 'restore_play', 'ban', 'unban', 'resolve', 'reopen', 'set_role'
  )),
  report_id bigint references public.reports (id) on delete set null,
  -- No foreign keys: the story, play or person may be deleted later, and the entry should stay.
  lib_id bigint,
  play_id bigint,
  target_user_id uuid,
  -- The state before and after, enough to put it back: hidden_reason, banned, status/resolved_by/resolved_at, role.
  before jsonb not null default '{}',
  after jsonb not null default '{}',
  -- The entry this one undid, and on an undone entry, the entry that undid it.
  reverts bigint references public.moderation_log (id) on delete set null,
  reverted_by bigint references public.moderation_log (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists moderation_log_created on public.moderation_log (created_at desc);
alter table public.moderation_log enable row level security;
-- No policies: only the functions below read or write the log.

-- ---------------------------------------------------------------------------
-- The changes themselves, each returning the new log entry's id. The public functions check roles and
-- call these; moderation_revert calls them with the state an entry recorded as `before`.

create or replace function public._mod_set_lib_hidden(p_lib bigint, p_reason text, p_report bigint, p_reverts bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before text;
  v_after text;
  v_author uuid;
  v_id bigint;
begin
  select hidden_reason, author into v_before, v_author from public.libs where id = p_lib;
  if not found then
    raise exception 'The story has been deleted' using errcode = 'P0002';
  end if;
  -- Anything but 'moderator' is worked out again by libs_set_quality.
  update public.libs set hidden_reason = p_reason where id = p_lib returning hidden_reason into v_after;
  insert into public.moderation_log (actor_id, action, report_id, lib_id, target_user_id, before, after, reverts)
  values (
    auth.uid(), case when p_reason = 'moderator' then 'hide_lib' else 'restore_lib' end, p_report, p_lib, v_author,
    jsonb_build_object('hidden_reason', v_before), jsonb_build_object('hidden_reason', v_after), p_reverts
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public._mod_set_play_hidden(p_play bigint, p_reason text, p_report bigint, p_reverts bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before text;
  v_player uuid;
  v_lib bigint;
  v_id bigint;
begin
  select hidden_reason, user_id, lib_id into v_before, v_player, v_lib from public.published_plays where id = p_play;
  if not found then
    raise exception 'The play has been deleted' using errcode = 'P0002';
  end if;
  update public.published_plays set hidden_reason = p_reason where id = p_play;
  insert into public.moderation_log (actor_id, action, report_id, lib_id, play_id, target_user_id, before, after, reverts)
  values (
    auth.uid(), case when p_reason is null then 'restore_play' else 'hide_play' end, p_report, v_lib, p_play, v_player,
    jsonb_build_object('hidden_reason', v_before), jsonb_build_object('hidden_reason', p_reason), p_reverts
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public._mod_set_banned(p_user uuid, p_banned boolean, p_report bigint, p_reverts bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_before boolean;
  v_id bigint;
begin
  v_before := exists (select 1 from public.user_bans where user_id = p_user);
  if p_banned then
    if exists (select 1 from public.user_roles where user_id = p_user) then
      raise exception 'Moderators and admins can''t be banned' using errcode = '42501';
    end if;
    insert into public.user_bans (user_id, banned_by) values (p_user, auth.uid()) on conflict (user_id) do nothing;
  else
    delete from public.user_bans where user_id = p_user;
  end if;
  insert into public.moderation_log (actor_id, action, report_id, target_user_id, before, after, reverts)
  values (
    auth.uid(), case when p_banned then 'ban' else 'unban' end, p_report, p_user,
    jsonb_build_object('banned', v_before), jsonb_build_object('banned', p_banned), p_reverts
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public._mod_set_report(p_report bigint, p_status text, p_resolved_by uuid, p_resolved_at timestamptz, p_reverts bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.reports;
  v_id bigint;
begin
  select * into r from public.reports where id = p_report;
  if not found then
    raise exception 'The report has been deleted' using errcode = 'P0002';
  end if;
  update public.reports set status = p_status, resolved_by = p_resolved_by, resolved_at = p_resolved_at where id = p_report;
  insert into public.moderation_log (actor_id, action, report_id, lib_id, play_id, target_user_id, before, after, reverts)
  values (
    auth.uid(), case when p_status = 'open' then 'reopen' else 'resolve' end, p_report, r.lib_id, r.play_id, r.reported_user_id,
    jsonb_build_object('status', r.status, 'resolved_by', r.resolved_by, 'resolved_at', r.resolved_at),
    jsonb_build_object('status', p_status, 'resolved_by', p_resolved_by, 'resolved_at', p_resolved_at),
    p_reverts
  )
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public._mod_set_role(p_user uuid, p_role text, p_banned boolean, p_reverts bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_banned boolean;
  v_id bigint;
begin
  select role into v_role from public.user_roles where user_id = p_user;
  v_banned := exists (select 1 from public.user_bans where user_id = p_user);
  if p_role is null then
    delete from public.user_roles where user_id = p_user;
  else
    if p_role not in ('moderator', 'admin') then
      raise exception 'Unknown role %', p_role using errcode = '22023';
    end if;
    insert into public.user_roles (user_id, role, granted_by) values (p_user, p_role, auth.uid())
    on conflict (user_id) do update set role = excluded.role, granted_by = excluded.granted_by, granted_at = now();
  end if;
  -- Staff can't be banned; undoing a promotion puts back a ban the promotion lifted.
  if p_role is not null or not coalesce(p_banned, false) then
    delete from public.user_bans where user_id = p_user;
  else
    insert into public.user_bans (user_id, banned_by) values (p_user, auth.uid()) on conflict (user_id) do nothing;
  end if;
  insert into public.moderation_log (actor_id, action, target_user_id, before, after, reverts)
  values (
    auth.uid(), 'set_role', p_user,
    jsonb_build_object('role', v_role, 'banned', v_banned),
    jsonb_build_object('role', p_role, 'banned', p_role is null and coalesce(p_banned, false)),
    p_reverts
  )
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public._mod_set_lib_hidden(bigint, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public._mod_set_play_hidden(bigint, text, bigint, bigint) from public, anon, authenticated;
revoke all on function public._mod_set_banned(uuid, boolean, bigint, bigint) from public, anon, authenticated;
revoke all on function public._mod_set_report(bigint, text, uuid, timestamptz, bigint) from public, anon, authenticated;
revoke all on function public._mod_set_role(uuid, text, boolean, bigint) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- The functions the apps call. Same names and arguments as before, now logged. The optional p_report says
-- which report the action was taken from.

drop function if exists public.moderation_set_lib_hidden(bigint, boolean);
create or replace function public.moderation_set_lib_hidden(p_lib bigint, p_hidden boolean, p_report bigint default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  perform public._mod_set_lib_hidden(p_lib, case when p_hidden then 'moderator' end, p_report, null);
end;
$$;

drop function if exists public.moderation_set_play_hidden(bigint, boolean);
create or replace function public.moderation_set_play_hidden(p_play bigint, p_hidden boolean, p_report bigint default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  perform public._mod_set_play_hidden(p_play, case when p_hidden then 'moderator' end, p_report, null);
end;
$$;

drop function if exists public.moderation_set_banned(uuid, boolean);
create or replace function public.moderation_set_banned(p_user uuid, p_banned boolean, p_report bigint default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  perform public._mod_set_banned(p_user, p_banned, p_report, null);
end;
$$;

create or replace function public.moderation_set_resolved(p_report bigint, p_resolved boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  if p_resolved then
    perform public._mod_set_report(p_report, 'reviewed', auth.uid(), now(), null);
  else
    perform public._mod_set_report(p_report, 'open', null, null, null);
  end if;
end;
$$;

create or replace function public.admin_set_role(p_user uuid, p_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not an admin' using errcode = '42501';
  end if;
  if p_user = auth.uid() then
    raise exception 'Admins can''t change their own role' using errcode = '42501';
  end if;
  perform public._mod_set_role(p_user, p_role, false, null);
end;
$$;

-- Undoes a log entry: puts back the state it recorded as `before`, logs that as a new entry, and marks the
-- old one undone. Moderators can undo anything but role changes, which only admins can.
create or replace function public.moderation_revert(p_entry bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.moderation_log;
  v_new bigint;
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  select * into e from public.moderation_log where id = p_entry for update;
  if not found then
    raise exception 'No such log entry' using errcode = 'P0002';
  end if;
  if e.reverted_by is not null then
    raise exception 'This has already been undone' using errcode = '22023';
  end if;
  case e.action
    when 'hide_lib', 'restore_lib' then
      v_new := public._mod_set_lib_hidden(e.lib_id, e.before ->> 'hidden_reason', e.report_id, e.id);
    when 'hide_play', 'restore_play' then
      v_new := public._mod_set_play_hidden(e.play_id, e.before ->> 'hidden_reason', e.report_id, e.id);
    when 'ban', 'unban' then
      v_new := public._mod_set_banned(e.target_user_id, coalesce((e.before ->> 'banned')::boolean, false), e.report_id, e.id);
    when 'resolve', 'reopen' then
      v_new := public._mod_set_report(
        e.report_id, coalesce(e.before ->> 'status', 'open'),
        (e.before ->> 'resolved_by')::uuid, (e.before ->> 'resolved_at')::timestamptz, e.id
      );
    when 'set_role' then
      if not public.is_admin() then
        raise exception 'Not an admin' using errcode = '42501';
      end if;
      if e.target_user_id = auth.uid() then
        raise exception 'Admins can''t change their own role' using errcode = '42501';
      end if;
      v_new := public._mod_set_role(e.target_user_id, e.before ->> 'role', coalesce((e.before ->> 'banned')::boolean, false), e.id);
  end case;
  update public.moderation_log set reverted_by = v_new where id = e.id;
end;
$$;

-- The log, newest first, with names and titles for the Log screen. `can_revert` is false for entries
-- already undone, and for role changes when the caller isn't an admin.
create or replace function public.moderation_log_entries(p_limit int default 50, p_offset int default 0)
returns table (
  id bigint,
  action text,
  created_at timestamptz,
  actor_id uuid,
  actor_username text,
  actor_avatar text,
  actor_avatar_url text,
  report_id bigint,
  lib_id bigint,
  lib_title text,
  play_id bigint,
  target_user_id uuid,
  target_username text,
  before jsonb,
  after jsonb,
  reverts bigint,
  reverted_by_username text,
  reverted_at timestamptz,
  can_revert boolean
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_admin boolean := public.is_admin();
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  return query
  select
    l.id, l.action, l.created_at,
    l.actor_id, a.username, a.avatar, a.avatar_url,
    l.report_id, l.lib_id, lb.title, l.play_id,
    l.target_user_id, t.username,
    l.before, l.after, l.reverts,
    ra.username, r.created_at,
    l.reverted_by is null and (l.action <> 'set_role' or (v_admin and l.target_user_id is distinct from auth.uid()))
  from public.moderation_log l
  left join public.profiles a on a.id = l.actor_id
  left join public.profiles t on t.id = l.target_user_id
  left join public.libs lb on lb.id = l.lib_id
  left join public.moderation_log r on r.id = l.reverted_by
  left join public.profiles ra on ra.id = r.actor_id
  order by l.created_at desc, l.id desc
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0);
end;
$$;

revoke all on function public.moderation_set_lib_hidden(bigint, boolean, bigint) from public, anon;
revoke all on function public.moderation_set_play_hidden(bigint, boolean, bigint) from public, anon;
revoke all on function public.moderation_set_banned(uuid, boolean, bigint) from public, anon;
revoke all on function public.moderation_set_resolved(bigint, boolean) from public, anon;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
revoke all on function public.moderation_revert(bigint) from public, anon;
revoke all on function public.moderation_log_entries(int, int) from public, anon;
grant execute on function public.moderation_set_lib_hidden(bigint, boolean, bigint) to authenticated;
grant execute on function public.moderation_set_play_hidden(bigint, boolean, bigint) to authenticated;
grant execute on function public.moderation_set_banned(uuid, boolean, bigint) to authenticated;
grant execute on function public.moderation_set_resolved(bigint, boolean) to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
grant execute on function public.moderation_revert(bigint) to authenticated;
grant execute on function public.moderation_log_entries(int, int) to authenticated;

-- The first admin was made by hand before there was a log; record it so the history starts complete.
insert into public.moderation_log (actor_id, action, target_user_id, before, after, created_at)
select null, 'set_role', ur.user_id, jsonb_build_object('role', null, 'banned', false), jsonb_build_object('role', ur.role, 'banned', false), ur.granted_at
from public.user_roles ur
where not exists (select 1 from public.moderation_log l where l.action = 'set_role' and l.target_user_id = ur.user_id);

notify pgrst, 'reload schema';
commit;
