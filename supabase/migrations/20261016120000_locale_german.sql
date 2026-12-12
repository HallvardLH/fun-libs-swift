-- German stories: the `locale` enum (used by libs.language_code) already has nb, nn, es, fr and en.
alter type public.locale add value if not exists 'de';
