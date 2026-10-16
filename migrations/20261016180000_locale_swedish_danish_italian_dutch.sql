-- Swedish, Danish, Italian and Dutch stories: adds 'sv', 'da', 'it' and 'nl' to the `locale` enum used by libs.language_code.
alter type public.locale add value if not exists 'sv';
alter type public.locale add value if not exists 'da';
alter type public.locale add value if not exists 'it';
alter type public.locale add value if not exists 'nl';
