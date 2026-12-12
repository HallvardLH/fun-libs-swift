// Bengali word forms: case endings glued to a blank follow how the answer ends — genitive -এর/-র/-য়ের ("বাঘের", "মামার", "বইয়ের"),
// locative -এ/-য়/-তে ("বাজারে", "ঢাকায়", "বাড়িতে"), plural -েরা/-রা and -েদের/-দের. Endings that never change (-কে, -টা, -গুলো) are left as written.

type End = 'consonant' | 'aa' | 'i' | 'other-vowel' | 'independent' | 'foreign';

/** How a word ends, for picking an ending. */
function endOf(word: string): End {
	const w = word.trim().replace(/[ঁ]$/, ''); // a final chandrabindu sits on the vowel before it
	const c = w.at(-1) ?? '';
	if (!/[ঀ-৿]/.test(c)) return 'foreign';
	if (/[০-৯]/.test(c)) return 'foreign'; // Bengali digits: written "৭-এর"
	if (c === 'া') return 'aa';
	if (c === 'ি' || c === 'ী') return 'i';
	if (/[ু-ৌৗ]/.test(c)) return 'other-vowel';
	if (/[অ-ঔ]/.test(c)) return 'independent';
	return 'consonant';
}

/** Short words that end in a vowel take -য়ের: "মা" → "মায়ের", "বই" → "বইয়ের", "ভাই" → "ভাইয়ের". */
const short = (word: string) => [...word.trim()].length <= 3;

type Family = 'gen' | 'loc' | 'pl' | 'plgen';

/** The ending glued to the blank, longest first: what it is and how long it is. */
const ENDINGS: [RegExp, Family][] = [
	[/^(?:ে|এ)?দের/, 'plgen'],
	[/^(?:ে|এ)?রা/, 'pl'],
	[/^(?:য়ের|ের|এর|র)/, 'gen'],
	[/^(?:েতে|তে|য়|ে|এ)/, 'loc'],
];

/** The ending for an answer: "বাঘ" + gen → "ের", "মামা" + gen → "র", "বই" + gen → "য়ের". */
function endingFor(word: string, family: Family): string {
	const end = endOf(word);
	if (end === 'foreign') return { gen: '-এর', loc: '-এ', pl: '-রা', plgen: '-দের' }[family];
	const vowel = end !== 'consonant';
	switch (family) {
		case 'gen':
			if (!vowel) return 'ের';
			return (end === 'independent' || end === 'aa') && short(word) ? 'য়ের' : 'র';
		case 'loc':
			if (!vowel) return 'ে';
			return end === 'aa' ? 'য়' : 'তে';
		case 'pl':
			return vowel ? 'রা' : 'েরা';
		case 'plgen':
			return vowel ? 'দের' : 'েদের';
	}
}

/**
 * The text after a blank with its glued ending made to fit the answer: "(প্রাণী)র লেজ" with "বাঘ" → "ের লেজ", "(জায়গা)তে" with
 * "বাজার" → "ে". Returns the text as it is when it doesn't start with a changing ending.
 */
export function fitEnding(answer: string, written: string): string {
	const after = written.normalize('NFC');
	// A following letter would make it part of another word ("(প্রাণী)রাজা" is not a plural); endings stand before a space or punctuation,
	// except the ones that a postposition or particle can follow ("ের মতো", "েরাও").
	for (const [re, family] of ENDINGS) {
		const m = after.match(re);
		if (!m) continue;
		const rest = after.slice(m[0].length);
		if (/^[ঀ-৿]/.test(rest) && !/^(ও|ই|ই।)/.test(rest)) return after;
		return endingFor(answer, family).normalize('NFC') + rest;
	}
	return written;
}
