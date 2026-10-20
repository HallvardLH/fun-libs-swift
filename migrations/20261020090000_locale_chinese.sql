-- Chinese (Simplified) stories: adds 'zh' to the `locale` enum used by libs.language_code and libs_packs.language_code.
alter type public.locale add value if not exists 'zh';
