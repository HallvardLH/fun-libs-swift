// Game rules shared by Swedish and Danish stories: both have two genders (en and ett/et), articles that change with the noun,
// and adjectives with a base form, a neuter form (+t) and a weak/plural form (+a or +e). Each language supplies its word lists,
// its determiner pairs and its adjective forms; this builds the three functions the game calls (describe, fill, agree).
import type { StorySegment } from './lib';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns are written "word:gender:plural", gender e (en) or t (ett/et). */
	words: string[];
}

export type Gender = 'e' | 't';

export interface Config {
	categories: Record<string, Category>;
	/** Ways of writing a word type, mapped to a category key (folded). */
	aliases: [RegExp, string][];
	/** English word types mapped to a folded category key. */
	english: Record<string, string>;
	/** Leading words that don't change what is asked for. */
	filler: RegExp;
	/** Splits "Dyr i flertall" into its base; null when the label isn't a plural one. */
	parsePlural: (tidied: string) => string | null;
	/** The help text for a plural blank: "Et dyr. I flertall, som elger, kuer og hester." */
	pluralPhrase: (head: string, list: string) => string;
	/** Folds a label for matching: lowercase, accents that don't matter removed. */
	fold: (s: string) => string;
	genderOf: (answer: string) => Gender | null;
	pluralOf: (word: string) => string;
	neuterOf: (adjective: string) => string;
	weakOf: (adjective: string, plural?: boolean) => string;
	/** Determiners as [common, neuter] pairs; the first pair is the indefinite article. */
	pairs: [string, string][];
	/** Words that make what follows plural or definite, so adjectives take the weak form. */
	pluralBefore: RegExp;
	definiteBefore: RegExp;
	/** Between a subject and a predicative adjective: " var ", " er veldig ". */
	predicateLead: RegExp;
	/** "et hus var ": a neuter noun written in the story, then the verb. */
	neuterSubject: RegExp;
	and: string;
}

export function makeRules(cfg: Config) {
	const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(cfg.categories).map(([k, c]) => [cfg.fold(k), c]));
	const bare = (entry: string) => entry.split(':')[0];
	const pluralEntry = (entry: string) => entry.split(':')[2];

	const wordsOfPairs = cfg.pairs.flat();
	const PAIR_OF = new Map<string, [string, string]>();
	for (const pair of cfg.pairs) for (const w of pair) PAIR_OF.set(w.toLowerCase(), pair);
	const DET_END = new RegExp(`(^|[^\\p{L}])(${[...wordsOfPairs].sort((a, b) => b.length - a.length).join('|')})(\\s+)$`, 'iu');
	const OWN_DET = new RegExp(`^(${[...wordsOfPairs].sort((a, b) => b.length - a.length).join('|')})\\s+\\S`, 'i');
	const INDEFINITE = new Set(cfg.pairs[0].map((w) => w.toLowerCase()));

	function tidy(prompt: string): string {
		let t = cfg
			.fold(prompt)
			.replace(/\//g, ' ')
			.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
		for (let prev = ''; prev !== t; ) {
			prev = t;
			t = t.replace(cfg.filler, '');
		}
		return t;
	}

	function keyFor(t: string): string | null {
		if (FOLDED[t]) return t;
		const alias = cfg.aliases.find(([re]) => re.test(t))?.[1];
		if (alias && FOLDED[alias]) return alias;
		if (cfg.english[t] && FOLDED[cfg.english[t]]) return cfg.english[t];
		// Compounds name a kind of something: "favorittdyr", "husdjur" → "dyr"/"djur".
		let best: string | null = null;
		for (const key of Object.keys(FOLDED)) {
			if (key.length >= 3 && !key.includes(' ') && t.endsWith(key) && (!best || key.length > best.length)) best = key;
		}
		return best;
	}

	interface PromptInfo {
		category: Category;
		plural: boolean;
	}

	function promptInfo(prompt: string): PromptInfo | null {
		let t = tidy(prompt.replace(/\s*\d+$/, ''));
		if (!t) return null;
		let plural = false;
		const base = cfg.parsePlural(t);
		if (base) {
			plural = true;
			t = base.trim();
		}
		let key = keyFor(t);
		const words = t.split(' ');
		for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
		for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
		return key ? { category: FOLDED[key], plural } : null;
	}

	function shape(entry: string, { category, plural }: PromptInfo): string {
		const word = bare(entry);
		if (!plural) return word;
		if (category.kind === 'noun') return pluralEntry(entry) ?? cfg.pluralOf(word);
		if (category.kind === 'adjective') return cfg.weakOf(word, true);
		return word;
	}

	const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} ${cfg.and} ${words[words.length - 1]}`);

	function describe(prompt: string): string {
		const info = promptInfo(prompt);
		if (!info) return '';
		const { category, plural } = info;
		if (!plural || category.kind !== 'noun') return category.hint;
		const examples = category.words.slice(0, 3).map((w) => shape(w, info));
		return cfg.pluralPhrase(category.hint.replace(/:.*$/, ''), list(examples));
	}

	function fill(prompt: string): string {
		const info = promptInfo(prompt);
		if (!info?.category.words.length) return '';
		const words = info.category.words;
		return shape(words[Math.floor(Math.random() * words.length)], info);
	}

	const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

	function inflectLastWord(answer: string, form: (word: string) => string): string {
		const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
		if (!m) return answer;
		const [, before, word, after] = m;
		const inflected = form(word);
		return before + (word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected) + after;
	}

	/**
	 * Makes the words around the answers agree with them, in place:
	 * - "en (Substantiv)" with "hus" → "ett hus"; "den (Dyr)" with "barn"-like neuter nouns → "det".
	 * - "ett (Adjektiv) hus" → "ett stort hus"; "den (Adjektiv) katten" → "den gamla katten"; "de (Adjektiv) hundarna" → "stora".
	 * - "(Substantiv) var (Adjektiv)" with a neuter subject → "stort".
	 */
	function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
		const infos = prompts.map((p) => promptInfo(p));
		const wordInfo = (i: number) => {
			const s = segments[i];
			return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
		};
		const isAdjective = (i: number) => wordInfo(i)?.category.kind === 'adjective' && !wordInfo(i)!.plural;
		const leadIn = (i: number): number => {
			let j = i - 1;
			while (j >= 2 && /^\s+$/.test(segments[j].text) && isAdjective(j - 1)) j -= 2;
			return j;
		};

		for (let i = 1; i < segments.length; i += 2) {
			const info = wordInfo(i);
			if (!info || info.category.kind !== 'noun') continue;
			const lead = segments[leadIn(i)];
			const m = lead.text.match(DET_END);
			if (OWN_DET.test(segments[i].text)) {
				// The player typed their own determiner: drop the story's.
				if (m) lead.text = lead.text.replace(DET_END, (_, before: string) => before);
				continue;
			}
			if (!m || info.plural) continue;
			const gender = cfg.genderOf(segments[i].text);
			const pair = PAIR_OF.get(m[2].toLowerCase());
			if (!gender || !pair) continue;
			const fixed = gender === 't' ? pair[1] : pair[0];
			lead.text = lead.text.replace(DET_END, (_, before: string, written: string, space: string) => before + matchCase(fixed, written) + space);
		}

		for (let i = 1; i < segments.length; i += 2) {
			if (!isAdjective(i)) continue;
			const lead = segments[leadIn(i)]?.text ?? '';
			const det = lead.match(DET_END)?.[2].toLowerCase();
			if (det && INDEFINITE.has(det)) {
				if (det === cfg.pairs[0][1].toLowerCase()) segments[i].text = inflectLastWord(segments[i].text, cfg.neuterOf);
				continue;
			}
			if (cfg.pluralBefore.test(lead)) segments[i].text = inflectLastWord(segments[i].text, (w) => cfg.weakOf(w, true));
			else if (cfg.definiteBefore.test(lead) || (det && PAIR_OF.has(det))) segments[i].text = inflectLastWord(segments[i].text, (w) => cfg.weakOf(w));
			else {
				// A predicative adjective follows its subject.
				const subject = i >= 3 && cfg.predicateLead.test(segments[i - 1].text) ? wordInfo(i - 2) : null;
				if (subject?.category.kind === 'noun') {
					if (subject.plural) segments[i].text = inflectLastWord(segments[i].text, (w) => cfg.weakOf(w, true));
					else if (cfg.genderOf(segments[i - 2].text) === 't') segments[i].text = inflectLastWord(segments[i].text, cfg.neuterOf);
				} else if (cfg.neuterSubject.test(lead)) {
					const writtenNoun = lead.match(cfg.neuterSubject)?.[1] ?? '';
					if (cfg.genderOf(writtenNoun) === 't') segments[i].text = inflectLastWord(segments[i].text, cfg.neuterOf);
				}
			}
		}
	}

	return { describe, fill, agree, FOLDED };
}
