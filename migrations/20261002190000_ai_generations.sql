begin;

-- AI story generation: one row per story the `generate-lib` edge function writes.
-- Signed-in users get a few free generations per calendar month (UTC).
-- Only the edge function (service role) writes here; users can read their own rows.

create table if not exists public.ai_generations (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt text not null,
  created_at timestamptz not null default now()
);

create index if not exists ai_generations_user_created on public.ai_generations (user_id, created_at desc);

alter table public.ai_generations enable row level security;

drop policy if exists "Users read their own generations" on public.ai_generations;
create policy "Users read their own generations" on public.ai_generations for select
  using ((select auth.uid()) = user_id);

-- Free generations per month. Change it here; the edge function and both clients read it from the database.
create or replace function public.ai_generation_limit()
returns integer
language sql
immutable
as $$
  select 3;
$$;

create or replace function public.ai_generations_used(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from public.ai_generations
  where user_id = p_user and created_at >= date_trunc('month', now());
$$;

revoke execute on function public.ai_generations_used(uuid) from public, anon, authenticated;

create or replace function public.ai_generations_left_for(p_user uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select greatest(0, public.ai_generation_limit() - public.ai_generations_used(p_user));
$$;

revoke execute on function public.ai_generations_left_for(uuid) from public, anon, authenticated;
grant execute on function public.ai_generations_left_for(uuid) to service_role;

-- How many generations the signed-in user has left this month.
create or replace function public.ai_generations_left()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select public.ai_generations_left_for((select auth.uid()));
$$;

revoke execute on function public.ai_generations_left() from public, anon;
grant execute on function public.ai_generations_left() to authenticated;

-- Reserves one generation for a user, or returns null when this month's are used up.
-- The lock makes concurrent requests from the same user count one at a time.
create or replace function public.claim_ai_generation(p_user uuid, p_prompt text)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtext('ai_generations:' || p_user::text));
  if public.ai_generations_used(p_user) >= public.ai_generation_limit() then
    return null;
  end if;
  insert into public.ai_generations (user_id, prompt) values (p_user, p_prompt) returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.claim_ai_generation(uuid, text) from public, anon, authenticated;
grant execute on function public.claim_ai_generation(uuid, text) to service_role;

commit;
