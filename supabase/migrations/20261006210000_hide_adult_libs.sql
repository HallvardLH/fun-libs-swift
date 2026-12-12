-- Soft-hide community stories that are adult or about suicide by theme, ahead of Google's AdSense
-- review of funlibs.app. Like low-quality ones, they stay visible to their authors and nothing is deleted.
-- To restore one: update public.libs set hidden_reason = null where id = ...;
update public.libs
set hidden_reason = 'moderator'
where id in (
  -- Joke suicide notes
  4457, 4880, 4096, 4967, 4054, 3145,
  -- Sexual
  4537, 4915, 4179, 4087, 3046, 3913, 2765, 3167, 4037
);
