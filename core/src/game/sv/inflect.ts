// Swedish word forms: noun gender and plural, and adjective agreement (en/ett, neuter -t, weak and plural -a).
import { NOUNS, PLURALS } from './words';

export type Gender = 'e' | 't';

const syllables = (w: string) => w.match(/[aeiouyåäö]+/g)?.length ?? 0;

// ----- Nouns -----

/** The longest known noun at the end of a compound: "chokladkaka" → "kaka". */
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
	if (!/^[a-zåäöé-]+$/.test(word)) return null;
	if (NOUNS[word]) return NOUNS[word];
	const tail = compoundTail(word);
	if (tail) return NOUNS[tail];
	if (/(ing|het|else|tion|ion|skapen?|are|ska|lek|ism)$/.test(word) && !/skap$/.test(word)) return 'e';
	if (/(skap|ande|ende|um|eri|ment|tecken)$/.test(word)) return 't';
	if (/a$/.test(word)) return 'e';
	return null;
}

/** Indefinite plural: "hund" → "hundar", "flicka" → "flickor", "hus" → "hus". */
export function pluralOf(noun: string): string {
	const w = noun.toLowerCase();
	if (PLURALS[w]) return PLURALS[w];
	const tail = compoundTail(w);
	if (tail && PLURALS[tail]) return w.slice(0, -tail.length) + PLURALS[tail];
	const gender = genderOf(w);
	if (/a$/.test(w)) return `${w.slice(0, -1)}or`;
	if (/are$/.test(w)) return w;
	if (/e$/.test(w)) return `${w.slice(0, -1)}ar`;
	if (gender === 't') return /[aeiouyåäö]$/.test(w) ? `${w}n` : w;
	if (/(ion|er)$/.test(w) && !/ar$/.test(w)) return `${w}er`;
	return `${w}ar`;
}

// ----- Adjectives -----

const NEUTER: Record<string, string> = {
	liten: 'litet',
	gammal: 'gammalt',
	blå: 'blått',
	grå: 'grått',
	ny: 'nytt',
	fri: 'fritt',
	glad: 'glatt',
	vit: 'vitt',
	god: 'gott',
	bred: 'brett',
	sen: 'sent',
	bra: 'bra',
	rosa: 'rosa',
	lila: 'lila',
	orange: 'orange',
	extra: 'extra',
	turkos: 'turkost',
	trött: 'trött',
	söt: 'sött',
	rädd: 'rädd',
	arg: 'argt',
	rund: 'runt',
	blind: 'blint',
};
/** Invariable adjectives, also in the plural. */
const INVARIABLE = new Set(['bra', 'rosa', 'lila', 'orange', 'extra', 'blå', 'grå']);

/** The form after "ett": "stor" → "stort", "röd" → "rött", "ny" → "nytt", "förvirrad" → "förvirrat". */
export function neuterOf(adjective: string): string {
	const w = adjective.toLowerCase();
	if (NEUTER[w]) return NEUTER[w];
	if (/a$/.test(w)) return w;
	if (/(tt|t)$/.test(w) && w.length > 2) return w;
	if (/dd$/.test(w)) return w;
	if (/ad$/.test(w)) return `${w.slice(0, -1)}t`;
	if (/rd$/.test(w)) return `${w.slice(0, -1)}t`;
	if (/[yåäö]$/.test(w) && syllables(w) === 1) return `${w}tt`;
	if (/[aeiouyåäö]d$/.test(w) && syllables(w) === 1) return `${w.slice(0, -1)}tt`;
	if (/en$/.test(w) && syllables(w) > 1) return `${w.slice(0, -2)}et`;
	return `${w}t`;
}

/** The form after "den", "de", "min" and before plurals: "stor" → "stora", "gammal" → "gamla", "vacker" → "vackra", "liten" → "lilla"/"små". */
export function weakOf(adjective: string, plural = false): string {
	const w = adjective.toLowerCase();
	if (w === 'liten') return plural ? 'små' : 'lilla';
	if (w === 'gammal') return 'gamla';
	if (INVARIABLE.has(w) || /a$/.test(w)) return w;
	if (/(el|en|er)$/.test(w) && syllables(w) > 1) {
		return `${w.slice(0, -2)}${w.slice(-1)}a`;
	}
	return `${w}a`;
}
