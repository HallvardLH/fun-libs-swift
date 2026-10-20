// Telugu word forms: case endings glued to a blank go on the answer's oblique stem, which depends on how the answer ends.
// -ం nouns: పుస్తకం → పుస్తకాన్ని, పుస్తకానికి, పుస్తకంలో, పుస్తకాలు. Masculine -డు: రాముడు → రాముడిని, రాముడికి, రాముడితో.
// Vowel-final nouns keep the word: పిల్లి → పిల్లిని, పిల్లికి; ఆవు → ఆవును, ఆవుకు (ని/కి after an i-stem, ను/కు after the others).
// A short list holds the irregular obliques (ఇల్లు → ఇంటికి, ఇంట్లో; ఊరు → ఊరికి, ఊళ్ళో) and plurals (కాలు → కాళ్ళు, చెట్టు → చెట్లు).
// Words ending in a consonant (హైదరాబాద్) take the ending after a zero-width non-joiner (హైదరాబాద్ + లో); Latin words, digits and
// titles in quotes take the plain ending (Pizzaని, 7కి, “ఈగ”లో).

const TELUGU = /[\u0C00-\u0C7F]/;
const VIRAMA = '\u0C4D';
const ZWNJ = '\u200C';
const isConsonant = (c: string | undefined) => !!c && c >= '\u0C15' && c <= '\u0C39';
const isVowelSign = (c: string | undefined) => !!c && ((c >= '\u0C3E' && c <= '\u0C4C') || c === '\u0C55' || c === '\u0C56');

/** Irregular nouns: the oblique stem and the forms that don't follow from it. */
interface Irregular {
	obl?: string;
	loc?: string;
	acc?: string;
	dat?: string;
	plural?: string;
}
const IRREGULAR: Record<string, Irregular> = {
	ఇల్లు: { obl: 'ఇంటి', loc: 'ఇంట్లో', plural: 'ఇళ్ళు' },
	ఊరు: { obl: 'ఊరి', loc: 'ఊళ్ళో', plural: 'ఊళ్ళు' },
	పల్లెటూరు: { obl: 'పల్లెటూరి', loc: 'పల్లెటూళ్ళో', plural: 'పల్లెటూళ్ళు' },
	కాలు: { obl: 'కాలి', plural: 'కాళ్ళు' },
	మోకాలు: { obl: 'మోకాలి', plural: 'మోకాళ్ళు' },
	వేలు: { obl: 'వేలి', plural: 'వేళ్ళు' },
	చేయి: { obl: 'చేతి', plural: 'చేతులు' },
	చెయ్యి: { obl: 'చేతి', plural: 'చేతులు' },
	మోచేయి: { obl: 'మోచేతి', plural: 'మోచేతులు' },
	కన్ను: { obl: 'కంటి', loc: 'కంట్లో', plural: 'కళ్ళు' },
	పన్ను: { obl: 'పంటి', plural: 'పళ్ళు' },
	నోరు: { obl: 'నోటి', loc: 'నోట్లో', plural: 'నోళ్ళు' },
	నీరు: { obl: 'నీటి', plural: 'నీళ్ళు' },
	ఏరు: { obl: 'ఏటి', loc: 'ఏట్లో', plural: 'ఏళ్ళు' },
	గూడు: { obl: 'గూటి', loc: 'గూట్లో', plural: 'గూళ్ళు' },
	పెరడు: { obl: 'పెరటి', loc: 'పెరట్లో', plural: 'పెరళ్ళు' },
	రాయి: { obl: 'రాతి', plural: 'రాళ్ళు' },
	నెయ్యి: { obl: 'నేతి' },
	చెట్టు: { acc: 'చెట్టుని', dat: 'చెట్టుకి', plural: 'చెట్లు' },
	కోడి: { plural: 'కోళ్ళు' },
	తాడు: { plural: 'తాళ్ళు' },
	చెల్లెలు: { obl: 'చెల్లెలి', plural: 'చెల్లెళ్ళు' },
	కోడలు: { obl: 'కోడలి', plural: 'కోడళ్ళు' },
	మనిషి: { plural: 'మనుషులు' },
	వంటమనిషి: { plural: 'వంటమనుషులు' },
	పువ్వు: { plural: 'పూలు' },
	మనవడు: { obl: 'మనవడి', plural: 'మనవళ్ళు' },
	తమ్ముడు: { plural: 'తమ్ముళ్ళు' },
	అల్లుడు: { plural: 'అల్లుళ్ళు' },
	బాలుడు: { plural: 'బాలురు' },
};
/** Nouns that are plural in form: పాలు → పాలను, పాలకు. */
const PLURAL_ONLY = new Set(['పాలు', 'పూలు', 'నీళ్ళు', 'వార్తలు', 'లెక్కలు']);
/** Singular nouns that look like plurals. */
const FALSE_PLURALS = new Set(['కర్నూలు', 'స్టూలు', 'నూలు']);
/** Women's nouns in -రాలు, which take the -రాలి- stem like -డు men (but పావురాలు is a plural). */
const FEMININE = new Set(['ఉపాధ్యాయురాలు', 'స్నేహితురాలు', 'అధ్యాపకురాలు', 'సేవకురాలు', 'గాయకురాలు', 'మనవరాలు']);

/** Aksharas (syllable blocks) in a word: "కుక్కలు" → 3. */
function aksharas(word: string): number {
	let n = 0;
	for (let i = 0; i < word.length; i++) {
		const c = word[i];
		if ((c >= '\u0C05' && c <= '\u0C14') || (isConsonant(c) && word[i - 1] !== VIRAMA)) n++;
	}
	return n;
}

/** Splits off the last word, which is the one that takes the ending: "అమ్మమ్మ ఇల్లు" → ["అమ్మమ్మ ", "ఇల్లు"]. */
function lastWord(answer: string): [string, string] {
	const t = answer.trim().normalize('NFC').replace(/\u200C+$/, '');
	const i = t.lastIndexOf(' ');
	return [t.slice(0, i + 1), t.slice(i + 1)];
}

/** -ం (or bookish -ము) after a consonant: పుస్తకం, గుర్రము, ఎగరడం. Not పాము (ా before ము) or ఇనుము. */
const amStem = (w: string): string | null => {
	if (w.endsWith('ం') && isConsonant(w.at(-2))) return w.slice(0, -1);
	if (w.endsWith('ము') && isConsonant(w.at(-3)) && aksharas(w) >= 3) return w.slice(0, -2);
	return null;
};
/** Masculine -డు: రాముడు, కుర్రాడు (but not తాడు, "rope"). */
const isMasculine = (w: string) => /(ుడు|ాడు)$/.test(w) && aksharas(w) >= 3;
/** Not Telugu at the end (Latin, digits, quotes, "!"): endings go on as they are. */
const isForeign = (w: string) => !TELUGU.test(w.at(-1) ?? '') || /[\u0C66-\u0C6F]$/.test(w);

/** Whether a Telugu answer already is a plural: "పిల్లులు", "పుస్తకాలు", "కాళ్ళు", "చెట్లు" (but not "తాబేలు", "కాలు", "ఇల్లు"). */
export function looksPlural(answer: string): boolean {
	const w = lastWord(answer)[1];
	if (PLURAL_ONLY.has(w)) return true;
	if (IRREGULAR[w] || FALSE_PLURALS.has(w) || FEMININE.has(w)) return false;
	if (/ళ్ళు$/.test(w)) return true;
	if (/ల్లు$/.test(w)) return false;
	if (/(ం|యి)లు$/.test(w)) return true;
	if (/(\u0C4D|\u200C|[^\u0C00-\u0C7F])లు$/.test(w)) return true;
	return aksharas(w) >= 3 && /([ాీెొోైుూ]|[\u0C15-\u0C39])లు$/.test(w);
}

/** The plural of one word: "పుస్తకం" → "పుస్తకాలు", "పిల్లి" → "పిల్లులు", "కుక్క" → "కుక్కలు", "కాలు" → "కాళ్ళు", "రాముడు" → "రాములు". */
function pluralWord(w: string): string {
	if (IRREGULAR[w]?.plural) return IRREGULAR[w].plural!;
	if (PLURAL_ONLY.has(w)) return w;
	if (isForeign(w)) return `${w}లు`;
	const am = amStem(w);
	if (am) return `${am}ాలు`;
	if (isMasculine(w)) return /ుడు$/.test(w) ? `${w.slice(0, -3)}ులు` : `${w.slice(0, -2)}ళ్ళు`;
	if (w.endsWith(VIRAMA)) return `${w}${ZWNJ}లు`;
	const rules: [RegExp, string][] = [
		[/([\u0C3E-\u0C4C])లు$/, '$1ళ్ళు'],
		[/([\u0C15-\u0C39\u0C3E-\u0C4C])రు$/, '$1ర్లు'],
		[/([\u0C3E-\u0C4C])ను$/, '$1న్లు'],
		[/ట్టు$/, 'ట్లు'],
		[/డ్డు$/, 'డ్లు'],
		[/ండు$/, 'ండ్లు'],
		[/యి$/, 'యిలు'],
		[/ంటి$/, 'ంట్లు'],
		[/ండి$/, 'ండ్లు'],
		[/([\u0C15-\u0C39])టి$/, '$1ట్లు'],
		[/([\u0C15-\u0C39])లి$/, '$1ళ్ళు'],
		[/ి$/, 'ులు'],
	];
	for (const [re, to] of rules) if (re.test(w)) return w.replace(re, to);
	return `${w}లు`;
}

/** The plural of an answer; only the last word changes: "బొమ్మ కారు" → "బొమ్మ కార్లు". Plurals and odd answers stay as they are. */
export function pluralOf(answer: string): string {
	if (looksPlural(answer)) return answer.trim();
	const [head, w] = lastWord(answer);
	return w ? head + pluralWord(w) : answer;
}

export type Case = 'nom' | 'acc' | 'dat' | 'loc' | 'with' | 'gen' | 'poss' | 'pp';

/** Glues an ending on, with a zero-width non-joiner after a final consonant so it doesn't join it ("హైదరాబాద్" + "లో"). */
const join = (stem: string, ending: string) => (stem.endsWith(VIRAMA) && TELUGU.test(ending[0] ?? '') ? stem + ZWNJ + ending : stem + ending);
const front = (stem: string) => /[ిీైఇఈఐ]$/.test(stem);

/** One word in a case: "పుస్తకం" + dat → "పుస్తకానికి", "ఇల్లు" + loc → "ఇంట్లో"; pp is the stem a postposition follows ("రాముడి", "పుస్తకం"). */
function caseWord(w: string, c: Exclude<Case, 'nom'>, plural: boolean): string {
	if (plural) {
		const po = /లు$|ళ్ళు$|రు$/.test(w) ? w.slice(0, -1) : w;
		if (isForeign(po)) return { acc: join(po, 'ని'), dat: join(po, 'కి'), loc: join(po, 'లో'), with: join(po, 'తో'), gen: po, poss: join(po, 'ది'), pp: po }[c];
		return { acc: `${po}ను`, dat: `${po}కు`, loc: `${po}లో`, with: `${po}తో`, gen: po, poss: `${po}ది`, pp: po }[c];
	}
	if (isForeign(w)) return { acc: `${w}ని`, dat: `${w}కి`, loc: `${w}లో`, with: `${w}తో`, gen: w, poss: `${w}ది`, pp: w }[c];
	const am = amStem(w);
	if (am) {
		const base = `${am}ం`;
		return { acc: `${am}ాన్ని`, dat: `${am}ానికి`, loc: `${base}లో`, with: `${base}తో`, gen: base, poss: `${am}ానిది`, pp: base }[c];
	}
	const irr = IRREGULAR[w] ?? {};
	// -డు men and -రాలు women: రాముడు → రాముడి-, ఉపాధ్యాయురాలు → ఉపాధ్యాయురాలి-.
	const obl = irr.obl ?? (isMasculine(w) || FEMININE.has(w) ? `${w.slice(0, -1)}ి` : w);
	const forms: Record<Exclude<Case, 'nom'>, string> = {
		acc: irr.acc ?? join(obl, front(obl) ? 'ని' : 'ను'),
		dat: irr.dat ?? join(obl, front(obl) ? 'కి' : 'కు'),
		loc: irr.loc ?? join(obl, 'లో'),
		with: join(obl, 'తో'),
		gen: obl,
		poss: join(obl, 'ది'),
		pp: obl,
	};
	return forms[c];
}

/** Postpositions that follow the oblique stem, glued or after a space: "రాముడి కోసం", "ఇంటి దగ్గర", "పులిలా". */
const POSTPOSITIONS = 'లోపల|నుండి|నుంచి|కోసం|దగ్గర|గురించి|మీద|వల్ల|కంటే|లాగా|లాంటి|వంటి|చుట్టూ|వైపు|ద్వారా|వెంట|లా|గా';
const GLUED_PP = new RegExp(`^(?:${POSTPOSITIONS})`);
const SPACED_PP = new RegExp(`^ (?:యొక్క|${POSTPOSITIONS.replace('|లా|గా', '')})(?![\\u0C00-\\u0C7F])`);

/** Singular endings, in the order they're tried (postpositions first: "నుండి" is not "ను"). */
const SINGULAR: [RegExp, Case][] = [
	[/^ ?యొక్క/, 'gen'],
	[GLUED_PP, 'pp'],
	[/^(?:ా?న్ని|ి?ని|ు?ను)/, 'acc'],
	[/^(?:ా?నికి|ి?కి|ు?కు)/, 'dat'],
	[/^ం?లో/, 'loc'],
	[/^ం?తో/, 'with'],
	[/^ది/, 'poss'],
];
/** Endings after a glued plural "ల": "లు", "లను", "లకు", "లలో", "లతో", "ల ". */
const PLURAL: [RegExp, Case][] = [
	[/^ు/, 'nom'],
	[/^ ?యొక్క/, 'gen'],
	[/^(?:ను|ని|్ని)/, 'acc'],
	[/^(?:కు|కి)/, 'dat'],
	[/^(?:లో|్లో)/, 'loc'],
	[/^తో/, 'with'],
	[/^ది/, 'poss'],
	[GLUED_PP, 'pp'],
	[/^(?=$|[^\u0C00-\u0C7F])/, 'gen'],
];
/** What may follow a locative inside the same word: ఇంట్లోకి, ఊళ్ళోని, బడిలోనే, ఇంట్లోంచి. */
const AFTER_LOC = /^(?:కి|ని|నే|ంచి|నూ|నుండి|నుంచి)(?![\u0C00-\u0C7F])/;

const ends = (rest: string, c: Case) => !rest || !TELUGU.test(rest[0]) || (c === 'loc' && AFTER_LOC.test(rest));

/** Reads the ending glued to a blank: its case, whether it is plural, and how long it is. */
function readEnding(after: string): { case: Case; plural: boolean; length: number; pp?: string } | null {
	const plural = after.match(/^(?:ాల|ళ్ళ|ల)/);
	if (plural) {
		const tail = after.slice(plural[0].length);
		for (const [re, c] of PLURAL) {
			const m = tail.match(re);
			if (!m) continue;
			const rest = tail.slice(m[0].length);
			if (ends(rest, c)) return { case: c, plural: true, length: plural[0].length + m[0].length, pp: c === 'pp' ? m[0] : undefined };
			break;
		}
	}
	for (const [re, c] of SINGULAR) {
		const m = after.match(re);
		if (!m) continue;
		const rest = after.slice(m[0].length);
		return ends(rest, c) ? { case: c, plural: false, length: m[0].length, pp: c === 'pp' ? m[0] : undefined } : null;
	}
	return null;
}

/**
 * The answer with the ending the story glued to it, made to fit: "పుస్తకం" + "కి" → "పుస్తకానికి", "రాముడు" + "ని" → "రాముడిని",
 * "ఇల్లు" + "లో" → "ఇంట్లో", "పిల్లి" + "లు" → "పిల్లులు", "రాముడు" + " కోసం" → "రాముడి" (the postposition stays in the text).
 * `plural` says the answer itself is a plural ("పిల్లులు" + "ని" → "పిల్లులను"). Returns null when the text after the blank has no ending.
 */
export function attach(answer: string, after: string, plural = false): { answer: string; after: string } | null {
	const [head, w] = lastWord(answer);
	if (!w) return null;
	const text = after.normalize('NFC');
	if (SPACED_PP.test(text)) return { answer: head + caseWord(w, 'pp', plural || looksPlural(w)), after: text };
	const ending = readEnding(text);
	if (!ending) return null;
	const rest = text.slice(ending.length);
	const isPlural = plural || looksPlural(w) || ending.plural;
	// A plural ending on an answer that already is plural keeps the answer: "పిల్లులు" + "లు" → "పిల్లులు".
	const word = ending.plural && !plural && !looksPlural(w) ? pluralWord(w) : w;
	if (ending.case === 'nom') return { answer: head + word, after: rest };
	const inflected = caseWord(word, ending.case, isPlural);
	if (ending.case === 'gen') return { answer: head + inflected, after: (/యొక్క/.test(text.slice(0, ending.length)) ? ' యొక్క' : '') + rest };
	if (ending.case === 'pp') return { answer: head + join(inflected, ending.pp!), after: rest };
	return { answer: head + inflected, after: rest };
}
