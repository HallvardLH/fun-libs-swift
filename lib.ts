// Core Fun Libs game logic, ported from v4 with the same behaviour.
// Pure functions only: no React, no network.
import nlp from 'compromise';
import { articleFor } from './articles';
import { PROMPT_EXPLANATIONS, PROMPT_FILLS } from './dictionaries';
import { levenshtein } from './levenshtein';

/** One prompt and the indices in `parsed_text` where its answer is inserted. */
export type PromptEntry = Record<string, number[]>;

export interface ParsedLib {
	/** Alternates text, blank, text, blank… Odd indices are blank placeholders. */
	parsed_text: string[];
	/** One entry per word the player fills in, in play order. */
	parsed_prompts: PromptEntry[];
}

/** Turns "In an (Adjective) forest…" into the stored lib shape. */
export function parseTextToLib(text: string): ParsedLib {
	const parsed_text: string[] = [];
	const parsed_prompts: PromptEntry[] = [];
	const regex = /\(([^)]+)\)/g;
	let lastIndex = 0;
	let match: RegExpExecArray | null;

	while ((match = regex.exec(text)) !== null) {
		const suggestion = match[1];
		parsed_text.push(text.slice(lastIndex, match.index));
		lastIndex = regex.lastIndex;
		let promptFound = false;

		// Prompts ending in a number, like (Name 1), reuse the same answer every time they appear.
		if (/\d$/.test(suggestion)) {
			for (const prompt of parsed_prompts) {
				if (Object.keys(prompt)[0] === suggestion) {
					prompt[suggestion].push(parsed_text.length);
					promptFound = true;
					break;
				}
			}
		}

		if (!promptFound) parsed_prompts.push({ [suggestion]: [parsed_text.length] });
		parsed_text.push('');
	}

	parsed_text.push(text.slice(lastIndex));
	return { parsed_text, parsed_prompts };
}

/** Rebuilds the editable "(Prompt)" text from a stored lib, for editing. */
export function reconstructLibText({ parsed_text, parsed_prompts }: ParsedLib): string {
	const textCopy = [...parsed_text];
	for (const promptObj of parsed_prompts) {
		const prompt = Object.keys(promptObj)[0];
		for (const index of promptObj[prompt]) {
			if (textCopy[index] === '') textCopy[index] = `(${prompt})`;
			else textCopy.splice(index, 0, `(${prompt})`);
		}
	}
	return textCopy.join('');
}

/** The prompt label at a play position, e.g. "Name 1". */
export function getPrompt(lib: ParsedLib, pointer: number): string {
	try {
		return Object.keys(lib.parsed_prompts[pointer])[0];
	} catch {
		return '';
	}
}

/** The prompt label without the trailing number used for repeats: "Name 1" → "Name". */
export function displayPrompt(prompt: string): string {
	return prompt.replace(/\s*\d+$/, '');
}

/** Number of words a player fills in. */
export function wordCount(lib: ParsedLib): number {
	return lib.parsed_prompts.length;
}

export type StorySegment = { kind: 'text'; text: string } | { kind: 'word'; text: string; promptIndex: number };

/**
 * Splits a lib into text and filled-word segments, for rendering with highlights.
 * Unfilled blanks fall back to the prompt label.
 */
export function storySegments(lib: ParsedLib, userInput?: string[]): StorySegment[] {
	const segments: StorySegment[] = lib.parsed_text.map((text, index) => {
		if (index % 2 === 0) return { kind: 'text', text };
		for (let i = 0; i < lib.parsed_prompts.length; i++) {
			const key = Object.keys(lib.parsed_prompts[i])[0];
			if (lib.parsed_prompts[i][key].includes(index)) {
				return { kind: 'word', text: userInput?.[i] || displayPrompt(key), promptIndex: i };
			}
		}
		return { kind: 'word', text, promptIndex: -1 };
	});
	// "a (Adjective)" becomes "an awful": the article before a blank follows the word that fills it.
	for (let i = 1; i < segments.length; i++) {
		const prev = segments[i - 1];
		if (segments[i].kind !== 'word' || prev.kind !== 'text') continue;
		prev.text = prev.text.replace(/(^|[^\p{L}])(an?)(\s+)$/iu, (_, before: string, article: string, space: string) => {
			const fixed = articleFor(segments[i].text);
			return before + (article[0] === 'A' ? fixed[0].toUpperCase() + fixed.slice(1) : fixed) + space;
		});
	}
	return segments;
}

/** The finished story as plain text. */
export function storyText(lib: ParsedLib, userInput?: string[]): string {
	return storySegments(lib, userInput).map((s) => s.text).join('');
}

/** The opening of a lib with blanks marked, for card previews: ["One ", null, " afternoon"…]. */
export function previewSegments(lib: ParsedLib, maxSegments = 9): (string | null)[] {
	return lib.parsed_text.slice(0, maxSegments).map((t, i) => (i % 2 === 1 ? null : t));
}

function closestKey(baseForm: string, keys: string[]): string {
	let best = '';
	let min = Infinity;
	for (const key of keys) {
		const lower = key.toLowerCase();
		if (lower.includes(baseForm)) {
			const d = levenshtein(baseForm, lower);
			if (d < min) {
				min = d;
				best = key;
			}
		}
	}
	return best;
}

function rootForm(prompt: string): string {
	const cleaned = prompt.replace(/[0-9]/g, '').toLowerCase().trim();
	return (nlp(cleaned).out('root' as never) as unknown as string).toLowerCase();
}

/** Help text for a prompt, e.g. "A word that describes something." */
export function getPromptDescription(prompt: string): string {
	if (!prompt) return '';
	const key = closestKey(rootForm(prompt), Object.keys(PROMPT_EXPLANATIONS));
	return PROMPT_EXPLANATIONS[key.toLowerCase()] ?? '';
}

/** A random suggestion for the wand button, or '' when there is none. */
export function getPromptFill(prompt: string): string {
	if (!prompt || prompt === 'NaN') return '';
	const key = closestKey(rootForm(prompt), Object.keys(PROMPT_FILLS));
	const list = PROMPT_FILLS[key];
	if (!list?.length) return '';
	return list[Math.floor(Math.random() * list.length)] ?? '';
}

export function hasAvailableFill(prompt: string): boolean {
	return getPromptFill(prompt).trim() !== '';
}

/** Throws a user-facing error if a story can't be published yet. */
export function validateLib(title: string, lib: ParsedLib): void {
	if (!title.trim()) throw new Error('Add a title.');
	if (!lib.parsed_text.join('').trim()) throw new Error('Add a text.');
	if (!lib.parsed_prompts.length) throw new Error('Add a blank, like (Adjective).');
}
