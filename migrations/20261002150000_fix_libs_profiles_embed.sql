begin;

-- Hotfix: user_plays had foreign keys to both libs and profiles, which PostgREST treats as
-- a many-to-many link between them. That made v4's `libs?select=*,profiles(*)` ambiguous
-- (PGRST201) and broke every feed in the live app. Point user_id at auth.users instead so
-- the only libs↔profiles relationship is libs.author again.
alter table public.user_plays drop constraint if exists user_plays_user_id_fkey;
alter table public.user_plays
  add constraint user_plays_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade;

notify pgrst, 'reload schema';

commit;
