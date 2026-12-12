-- Data retention (COMPLIANCE.md; GDPR Art 5(1)(e), COPPA 312.10).
-- Review before pushing. This only defines purge_old_data(); it has to be scheduled separately
-- (Dashboard > Database > Cron, or pg_cron: select cron.schedule('purge-old-data', '17 3 * * *', 'select public.purge_old_data()')).

create or replace function public.purge_old_data()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  -- AI ideas are only needed to count a month's generations, so the text goes after 90 days. The row stays for the quota.
  update public.ai_generations set prompt = '' where created_at < now() - interval '90 days' and prompt <> '';

  -- Guest accounts that haven't been used for 180 days. Their rows cascade away with the auth user.
  delete from auth.users
  where is_anonymous
    and coalesce(last_sign_in_at, created_at) < now() - interval '180 days';
end;
$$;

revoke all on function public.purge_old_data() from public, anon, authenticated;
