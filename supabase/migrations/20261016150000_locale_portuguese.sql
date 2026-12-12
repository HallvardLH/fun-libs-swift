-- Portuguese stories (neutral, for Brazil and Portugal): adds 'pt' to the `locale` enum used by libs.language_code.
alter type public.locale add value if not exists 'pt';
