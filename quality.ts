import type { ParsedLib } from './lib';

// Keep in sync with public.lib_is_low_quality() in the hide_low_quality_libs migration.
export const MIN_LETTERS = 40;
export const MIN_LETTERS_PER_BLANK = 4;

/** Letters in the author's own text, ignoring blanks, spaces, digits and symbols. */
export function ownLetters(lib: ParsedLib): number {
	return lib.parsed_text.join('').replace(/[^\p{L}]/gu, '').length;
}

/**
 * Stories that are just blanks or a few letters are hidden from everyone but their author.
 * Returns how many more letters would make it visible, or 0 when it's fine.
 */
export function lettersNeeded(lib: ParsedLib): number {
	const letters = ownLetters(lib);
	const needed = Math.max(MIN_LETTERS, MIN_LETTERS_PER_BLANK * lib.parsed_prompts.length);
	return Math.max(0, needed - letters);
}

export const isLowQuality = (lib: ParsedLib) => lettersNeeded(lib) > 0;
