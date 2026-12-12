-- Moderation: roles, bans, and what moderators and admins can do from the app's moderation screen.
--
-- Roles: a moderator reads reports (with the story, play or user and who reported it), hides and restores
-- stories and plays (they stay visible to their author, like other hidden content), bans and unbans users,
-- and marks reports resolved. An admin can do all of that and also make users moderators or admins.
--
-- A ban hides the user's stories and published plays from everyone else, like a hidden story; they can
-- keep using the app and aren't told. Nothing is deleted, and unbanning brings it all back.
--
-- Everything goes through the security-definer functions at the end, which check the caller's role, so
-- the tables' row-level security stays as tight as before. The Expo app in the stores is unaffected,
-- except that banned users' content is hidden there too.
begin;

-- ---------------------------------------------------------------------------
-- Roles
create table if not exists public.user_roles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  role text not null check (role in ('moderator', 'admin')),
  granted_by uuid references public.profiles (id) on delete set null,
  granted_at timestamptz not null default now()
);
alter table public.user_roles enable row level security;
-- People can see their own role; everything else goes through the functions below.
create policy "Users see their own role" on public.user_roles for select to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid());
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

-- ---------------------------------------------------------------------------
-- Bans
create table if not exists public.user_bans (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  banned_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.user_bans enable row level security;
-- No policies: only the functions below read or write bans.

create or replace function public.is_banned(p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_bans where user_id = p_user);
$$;

-- Banned users' stories and plays are hidden from everyone but themselves.
drop policy if exists "Enable read access for all users" on public.libs;
create policy "Enable read access for all users" on public.libs for select
  using (
    (select auth.uid()) = author
    or (hidden_reason is null and not public.is_banned(author))
  );

drop policy if exists "Published plays are public unless taken down" on public.published_plays;
create policy "Published plays are public unless taken down" on public.published_plays for select
  using (
    (select auth.uid()) = user_id
    or (hidden_reason is null and not public.is_banned(user_id))
  );

-- ---------------------------------------------------------------------------
-- Only moderators can hide a story or bring it back. Until now an author could clear a moderator's
-- hidden_reason on their own story through the libs update policy.
create or replace function public.libs_guard_moderation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.hidden_reason is distinct from old.hidden_reason
     and (old.hidden_reason = 'moderator' or new.hidden_reason = 'moderator')
     and auth.uid() is not null
     and not public.is_moderator() then
    new.hidden_reason := old.hidden_reason;
  end if;
  return new;
end;
$$;
-- Named to run before libs_set_quality (triggers fire in name order).
drop trigger if exists libs_guard_moderation on public.libs;
create trigger libs_guard_moderation
  before update on public.libs
  for each row execute function public.libs_guard_moderation();

-- ---------------------------------------------------------------------------
-- Who resolved a report, and when. Resolved reports have status 'reviewed'.
alter table public.reports add column if not exists resolved_by uuid references public.profiles (id) on delete set null;
alter table public.reports add column if not exists resolved_at timestamptz;
create index if not exists reports_status_created on public.reports (status, created_at desc);

-- ---------------------------------------------------------------------------
-- The app's functions. Each one checks the caller's role first.

-- The caller's role: 'moderator', 'admin' or null.
create or replace function public.my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.user_roles where user_id = auth.uid();
$$;

-- Reports, newest first, with everything the moderation screen shows: who reported it, the story, play or
-- user it's about, and whether those are hidden or banned. `subject_*` is the person a ban would apply to:
-- the reported user, or the author of the reported story or play.
create or replace function public.moderation_reports(p_resolved boolean, p_limit int default 50, p_offset int default 0)
returns table (
  id bigint,
  reason text,
  details text,
  status text,
  created_at timestamptz,
  resolved_at timestamptz,
  resolved_by_username text,
  reporter_id uuid,
  reporter_username text,
  reporter_avatar text,
  reporter_avatar_url text,
  lib_id bigint,
  lib_title text,
  lib_text jsonb,
  lib_prompts jsonb,
  lib_language text,
  lib_hidden_reason text,
  play_id bigint,
  play_inputs text[],
  play_hidden_reason text,
  subject_id uuid,
  subject_username text,
  subject_avatar text,
  subject_avatar_url text,
  subject_banned boolean,
  subject_role text,
  subject_report_count int
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  return query
  select
    r.id,
    r.reason,
    r.details,
    r.status,
    r.created_at,
    r.resolved_at,
    rb.username,
    r.reporter_id,
    rp.username,
    rp.avatar,
    rp.avatar_url,
    l.id,
    l.title,
    l.parsed_text,
    l.parsed_prompts,
    l.language_code::text,
    l.hidden_reason,
    pp.id,
    pp.inputs,
    pp.hidden_reason,
    s.id,
    s.username,
    s.avatar,
    s.avatar_url,
    exists (select 1 from public.user_bans b where b.user_id = s.id),
    (select ur.role from public.user_roles ur where ur.user_id = s.id),
    (select count(*)::int from public.reports r2
       left join public.libs l2 on l2.id = r2.lib_id
       left join public.published_plays p2 on p2.id = r2.play_id
       where coalesce(r2.reported_user_id, p2.user_id, l2.author) = s.id)
  from public.reports r
  left join public.profiles rp on rp.id = r.reporter_id
  left join public.profiles rb on rb.id = r.resolved_by
  left join public.published_plays pp on pp.id = r.play_id
  left join public.libs l on l.id = coalesce(r.lib_id, pp.lib_id)
  left join public.profiles s on s.id = coalesce(r.reported_user_id, pp.user_id, l.author)
  where (r.status <> 'open') = p_resolved
  order by r.created_at desc
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0);
end;
$$;

create or replace function public.moderation_set_lib_hidden(p_lib bigint, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  -- Bringing a story back clears the moderator's flag; libs_set_quality then re-checks its quality.
  update public.libs set hidden_reason = case when p_hidden then 'moderator' end where id = p_lib;
end;
$$;

create or replace function public.moderation_set_play_hidden(p_play bigint, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  update public.published_plays set hidden_reason = case when p_hidden then 'moderator' end where id = p_play;
end;
$$;

create or replace function public.moderation_set_banned(p_user uuid, p_banned boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_moderator() then
    raise exception 'Not a moderator' using errcode = '42501';
  end if;
  if p_banned then
    if exists (select 1 from public.user_roles where user_id = p_user) then
      raise exception 'Moderators and admins can''t be banned' using errcode = '42501';
    end if;
    insert into public.user_bans (user_id, banned_by) values (p_user, auth.uid())
    on conflict (user_id) do nothing;
  else
    delete from public.user_bans where user_id = p_user;
  end if;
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
  update public.reports
  set status = case when p_resolved then 'reviewed' else 'open' end,
      resolved_by = case when p_resolved then auth.uid() end,
      resolved_at = case when p_resolved then now() end
  where id = p_report;
end;
$$;

-- Moderators and admins, for the admin's team screen.
create or replace function public.moderation_staff()
returns table (user_id uuid, username text, avatar text, avatar_url text, role text, granted_at timestamptz)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Not an admin' using errcode = '42501';
  end if;
  return query
  select ur.user_id, p.username, p.avatar, p.avatar_url, ur.role, ur.granted_at
  from public.user_roles ur
  join public.profiles p on p.id = ur.user_id
  order by ur.role, p.username;
end;
$$;

-- Makes a user a moderator or admin, or takes their role away (p_role null). Admins can't change their own
-- role, so there's always at least one admin.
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
  if p_role is null then
    delete from public.user_roles where user_id = p_user;
  else
    if p_role not in ('moderator', 'admin') then
      raise exception 'Unknown role %', p_role using errcode = '22023';
    end if;
    insert into public.user_roles (user_id, role, granted_by) values (p_user, p_role, auth.uid())
    on conflict (user_id) do update set role = excluded.role, granted_by = excluded.granted_by, granted_at = now();
    -- Staff can't stay banned.
    delete from public.user_bans where user_id = p_user;
  end if;
end;
$$;

revoke all on function public.moderation_reports(boolean, int, int) from public, anon;
revoke all on function public.moderation_set_lib_hidden(bigint, boolean) from public, anon;
revoke all on function public.moderation_set_play_hidden(bigint, boolean) from public, anon;
revoke all on function public.moderation_set_banned(uuid, boolean) from public, anon;
revoke all on function public.moderation_set_resolved(bigint, boolean) from public, anon;
revoke all on function public.moderation_staff() from public, anon;
revoke all on function public.admin_set_role(uuid, text) from public, anon;
grant execute on function public.moderation_reports(boolean, int, int) to authenticated;
grant execute on function public.moderation_set_lib_hidden(bigint, boolean) to authenticated;
grant execute on function public.moderation_set_play_hidden(bigint, boolean) to authenticated;
grant execute on function public.moderation_set_banned(uuid, boolean) to authenticated;
grant execute on function public.moderation_set_resolved(bigint, boolean) to authenticated;
grant execute on function public.moderation_staff() to authenticated;
grant execute on function public.admin_set_role(uuid, text) to authenticated;

notify pgrst, 'reload schema';
commit;
