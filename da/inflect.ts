// Danish word forms: noun gender and plural, and adjective agreement (en/et, neuter -t, weak and plural -e).
import { NOUNS, PLURALS } from './words';

export type Gender = 'e' | 't';

const syllables = (w: string) => w.match(/[aeiouyæøå]+/g)?.length ?? 0;

// ----- Nouns -----

/** The longest known noun at the end of a compound: "chokoladekage" → "kage". */
function compoundTail(word: string): string | null {
	for (let i = 2; i <= word.length - 3; i++) {
		const tail = word.slice(i);
		if (NOUNS[tail]) return tail;
	}
	return null;
}

/** Gender of a noun as typed, from the word list, the last part of a compound, or a telling ending. Null when unknown. */
export function genderOf(answer: string): Gender | null {
	const word = answer.trim().toLowerCase().split(/\s+/).at(-1) ?? '';
	if (!/^[a-zæøåé-]+$/.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	const tail = compoundTail(word);
	if (tail) return NOUNS[tail];
	if (/(ing|hed|else|tion|ion|er|ist|ør|ning)$/.test(word)) return 'e';
	if (/(skab|ende|um|eri|ment|tegn)$/.test(word)) return 't';
	return null;
}

/** Indefinite plural: "hund" → "hunde", "pige" → "piger", "hus" → "huse". */
export function pluralOf(noun: string): string {
	const w = noun.toLowerCase();
	if (PLURALS[w]) return PLURALS[w];
	const tail = compoundTail(w);
	if (tail && PLURALS[tail]) return w.slice(0, -tail.length) + PLURALS[tail];
	if (/e$/.test(w)) return `${w}r`;
	if (/er$/.test(w)) return `${w}e`;
	if (genderOf(w) === 't') return w;
	return `${w}er`;
}

// ----- Adjectives -----

const NEUTER: Record<string, string> = {
	lille: 'lille',
	gammel: 'gammelt',
	blå: 'blåt',
	grå: 'gråt',
	ny: 'nyt',
	fri: 'frit',
	glad: 'glad',
	god: 'godt',
	lilla: 'lilla',
	orange: 'orange',
	turkis: 'turkis',
	bra: 'bra',
	trist: 'trist',
	sulten: 'sultent',
	doven: 'dovent',
};
const INVARIABLE = new Set(['lilla', 'orange', 'turkis', 'blå', 'grå', 'bra']);

/** The form after "et": "stor" → "stort", "rød" → "rødt", "ny" → "nyt", "dansk" → "dansk". */
export function neuterOf(adjective: string): string {
	const w = adjective.toLowerCase();
	if (NEUTER[w]) return NEUTER[w];
	if (/e$/.test(w)) return w;
	if (/(t|sk)$/.test(w) || /ende$/.test(w)) return w;
	return `${w}t`;
}

/** The form after "den", "de", "min" and before plurals: "stor" → "store", "gammel" → "gamle", "doven" → "dovne", "lille" → "små" (plural). */
export function weakOf(adjective: string, plural = false): string {
	const w = adjective.toLowerCase();
	if (w === 'lille') return plural ? 'små' : 'lille';
	if (w === 'gammel') return 'gamle';
	if (INVARIABLE.has(w) || /e$/.test(w) || /ende$/.test(w)) return w;
	if (/(el|en|er)$/.test(w) && syllables(w) > 1) return `${w.slice(0, -2)}${w.slice(-1)}e`;
	return `${w}e`;
}
