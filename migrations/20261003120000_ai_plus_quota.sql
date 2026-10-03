begin;

-- AI story limits now depend on the plan: free accounts get 1 AI story ever, Fun Libs Plus
-- subscribers get 30 per calendar month. Plus status lives in RevenueCat, so the generate-lib
-- edge function decides the plan and passes the limit and the start of the counting window.

drop function if exists public.ai_generations_left();
drop function if exists public.ai_generations_left_for(uuid);
drop function if exists public.claim_ai_generation(uuid, text);
drop function if exists public.ai_generations_used(uuid);
drop function if exists public.ai_generation_limit();

create or replace function public.ai_generations_since(p_user uuid, p_since timestamptz)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer from public.ai_generations
  where user_id = p_user and created_at >= p_since;
$$;

revoke execute on function public.ai_generations_since(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.ai_generations_since(uuid, timestamptz) to service_role;

-- Reserves one generation, or returns null when the user has used p_limit since p_since.
-- The lock makes concurrent requests from the same user count one at a time.
create or replace function public.claim_ai_generation(p_user uuid, p_prompt text, p_limit integer, p_since timestamptz)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
begin
  perform pg_advisory_xact_lock(hashtext('ai_generations:' || p_user::text));
  if public.ai_generations_since(p_user, p_since) >= p_limit then
    return null;
  end if;
  insert into public.ai_generations (user_id, prompt) values (p_user, p_prompt) returning id into v_id;
  return v_id;
end;
$$;

revoke execute on function public.claim_ai_generation(uuid, text, integer, timestamptz) from public, anon, authenticated;
grant execute on function public.claim_ai_generation(uuid, text, integer, timestamptz) to service_role;

commit;
