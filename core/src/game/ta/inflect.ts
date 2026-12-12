// Tamil word forms: a case ending glued to a blank is joined to the answer with the sandhi Tamil writing uses. Authors write the ending
// in one canonical spelling, starting with its vowel ("(விலங்கு)ஐ", "(இடம்)இல்", "(விலங்கு)உடன்", "(விலங்கு)இன்", "(விலங்கு)ஆல்",
// "(இடம்)இலிருந்து"), plus "(விலங்கு)க்கு" for the dative and "(விலங்கு)கள்" for the plural; the game picks the stem and glide:
// - final -அம் takes -த்த்- before a case: மரம் → மரத்தை, மரத்தில், மரத்துக்கு (but மரமும், மரமாக; plural மரங்கள்);
// - -டு/-று after a vowel doubles: வீடு → வீட்டை, வீட்டுக்கு; ஆறு → ஆற்றில்; வயிறு → வயிற்றில்;
// - a short final -உ after க ச ட த ப ற or வ drops: பாட்டு → பாட்டை, கதவு → கதவை, but stays with -வ்- in short words and after other
//   letters: பசு → பசுவை, தெரு → தெருவில், கங்காரு → கங்காருவை;
// - other vowels take a glide: -வ்- after அ ஆ உ ஊ ஓ ஔ (அம்மாவை, பூவுக்கு), -ய்- after இ ஈ எ ஏ ஐ (பூனையை, பூனைக்கு);
// - consonants join straight on (பாலை, அவனுக்கு, நாய்க்கு), doubling after a short single syllable (கண் → கண்ணை, பஸ் → பஸ்ஸில்) and after
//   a final stop in loanwords (கேக் → கேக்கை, கேக்குக்கு).
// People's names keep their ending as said (ராஜுவை, ராமுக்கு, அருணுக்கு, ஆறுமுகத்தை). Answers that don't end in a Tamil letter (Latin
// words, digits, titles in quotes) get the ending after a hyphen: "iPhone-ஐ", "7-க்கு".

/** What kind of word the answer is, for the few rules that differ. */
export interface WordClass {
	/** A person's name: keeps a final -உ (ராஜுவை), -அம் only takes -த்த்- in Tamil-style names, no -டு/-று doubling. */
	name?: boolean;
	/** A number word: no -டு/-று doubling (ஆறுக்கு, ஆறில்). */
	number?: boolean;
	/** A person: -இல் ("in") becomes -இடம் ("with, at someone"): மனிதனிடம், அம்மாவிடம். */
	human?: boolean;
}

const CONSONANT = /[க-ஹ]/;
const SIGN_VOWEL: Record<string, string> = { 'ா': 'ஆ', 'ி': 'இ', 'ீ': 'ஈ', 'ு': 'உ', 'ூ': 'ஊ', 'ெ': 'எ', 'ே': 'ஏ', 'ை': 'ஐ', 'ொ': 'ஒ', 'ோ': 'ஓ', 'ௌ': 'ஔ' };
const VOWEL_SIGN: Record<string, string> = { அ: '', ...Object.fromEntries(Object.entries(SIGN_VOWEL).map(([s, v]) => [v, s])) };
const VIRAMA = '்';
const SHORT = new Set(['அ', 'இ', 'உ', 'எ', 'ஒ']);
const Y_GLIDE = new Set(['இ', 'ஈ', 'எ', 'ஏ', 'ஐ']);
/** The hard consonants (வல்லினம்): a final -உ after them is the short -உ that drops, and a final stop after them doubles. */
const HARD = new Set(['க', 'ச', 'ட', 'த', 'ப', 'ற']);
const GRANTHA = /[ஜஷஸஹஶ]/;

/** One written letter: a consonant (or none, for a vowel letter) and its vowel, '' for a consonant with a virama. */
interface Letter {
	c: string;
	v: string;
}

/** The letters of a word: "மரம்" → ம+அ, ர+அ, ம். Null when it holds anything but Tamil letters. */
function lettersOf(word: string): Letter[] | null {
	const out: Letter[] = [];
	for (let i = 0; i < word.length; i++) {
		const ch = word[i];
		if (CONSONANT.test(ch)) {
			const next = word[i + 1];
			if (next === VIRAMA) out.push({ c: ch, v: '' });
			else if (next && SIGN_VOWEL[next]) out.push({ c: ch, v: SIGN_VOWEL[next] });
			else {
				out.push({ c: ch, v: 'அ' });
				continue;
			}
			i++;
		} else if (VOWEL_SIGN[ch] !== undefined) out.push({ c: '', v: ch });
		else if (ch === 'ஃ' || ch === 'ௗ') continue;
		else return null;
	}
	return out.length ? out : null;
}

/** A stem a vowel is joined to: ending in a virama ("மரத்த்", "பால்"), or a vowel that takes the -ய்- or -வ்- glide ("பூனை", "அம்மா"). */
export interface Stem {
	base: string;
	glide: '' | 'ய' | 'வ';
}

interface Stems {
	/** Before a case ending: ஐ, இல், இன், இடம், உடன், ஆல், ஓடு, and the dative. */
	oblique: Stem;
	/** Before the particles உம், ஏ, ஆ, ஓ and ஆக/ஆன, which don't take the oblique: மரமும், வீடே, மரமாக. */
	plain: Stem;
	plural: string;
}

/** Plurals that don't follow the rules: ல் → ற், ள் → ட் before கள் in these short words. */
const PLURALS: Record<string, string> = { கல்: 'கற்கள்', பல்: 'பற்கள்', புல்: 'புற்கள்', சொல்: 'சொற்கள்', முள்: 'முட்கள்', நாள்: 'நாட்கள்', ஆள்: 'ஆட்கள்', வாள்: 'வாட்கள்' };
/** Names in -அம் that are said as written (கௌதமை, not கௌதத்தை). Tamil names in -அம் take -த்த்-: ஆறுமுகத்தை. */
const PLAIN_AM_NAMES = new Set(['கௌதம்', 'ஆதம்', 'ஷிவம்', 'சிவம்', 'பிரீதம்', 'ப்ரீதம்', 'சதம்']);

const ends = (word: string) => /[ஂ-்]$/.test(word);
const lastWord = (word: string) => word.split(/[\s\-‐–]+/).at(-1) ?? word;
const withVirama = (base: string): Stem => ({ base, glide: '' });

/** The stems of an answer, or null when it doesn't end in a Tamil letter. */
function stemsOf(answer: string, cls: WordClass): Stems | null {
	const word = answer.trim();
	if (!ends(word)) return null;
	const letters = lettersOf(lastWord(word));
	if (!letters) return null;
	const end = letters.at(-1)!;
	const prev = letters.at(-2);
	const syllables = letters.filter((l) => l.v).length;
	const cut = (n: number) => word.slice(0, word.length - n);
	const doubled = () => withVirama(word + end.c + VIRAMA);

	if (!end.v) {
		const known = PLURALS[lastWord(word)];
		const plural = known ? cut(lastWord(word).length) + known : `${word}கள்`;
		// -அம்: மரம் → மரத்த்-, plural மரங்கள்.
		const tamilName = cls.name && !GRANTHA.test(word) && !/ௌ/.test(word) && !PLAIN_AM_NAMES.has(lastWord(word));
		if (end.c === 'ம' && prev?.c && prev.v === 'அ' && syllables >= 2 && (!cls.name || tamilName)) {
			return { oblique: withVirama(`${cut(2)}த்த்`), plain: withVirama(word), plural: `${cut(2)}ங்கள்` };
		}
		// A final stop (loanwords) doubles and takes -உ: கேக் → கேக்கை, கேக்குகள்.
		if (HARD.has(end.c)) {
			const stem = doubled();
			return { oblique: stem, plain: stem, plural: `${stem.base.slice(0, -1)}ுகள்` };
		}
		// One short syllable and a consonant: கண் → கண்ணை.
		if (letters.length === 2 && letters[0].v && SHORT.has(letters[0].v)) return { oblique: doubled(), plain: doubled(), plural };
		return { oblique: withVirama(word), plain: withVirama(word), plural };
	}

	if (end.c && end.v === 'உ' && !cls.name && letters.length > 1 && !(letters.length === 2 && SHORT.has(letters[0].v))) {
		// -டு/-று after a vowel: வீடு → வீட்ட்-, ஆறு → ஆற்ற்- (the particles take வீட்-).
		if ((end.c === 'ட' || end.c === 'ற') && prev?.v && !cls.number) {
			return { oblique: withVirama(`${cut(2)}${end.c}${VIRAMA}${end.c}${VIRAMA}`), plain: withVirama(`${cut(1)}${VIRAMA}`), plural: `${word}கள்` };
		}
		// The short -உ drops: பாட்டு → பாட்ட்-, கதவு → கதவ்-.
		if (HARD.has(end.c) || end.c === 'வ') {
			const stem = withVirama(`${cut(1)}${VIRAMA}`);
			return { oblique: stem, plain: stem, plural: `${word}கள்` };
		}
	}

	// Vowels: பூனை → பூனைய்-, அம்மா → அம்மாவ்-, பசு → பசுவ்-.
	const glide = Y_GLIDE.has(end.v) ? 'ய' : 'வ';
	const stem: Stem = { base: word, glide };
	const plural = glide === 'வ' || end.v === 'ஈ' ? `${word}க்கள்` : `${word}கள்`;
	return { oblique: stem, plain: stem, plural };
}

/** A stem with a vowel joined on: "மரத்த்" + ஐ → "மரத்தை", "பூனை" + இ → "பூனையி", "அம்மா" + உ → "அம்மாவு". */
function join(stem: Stem, vowel: string): string {
	const sign = VOWEL_SIGN[vowel] ?? '';
	return stem.glide ? stem.base + stem.glide + sign : stem.base.slice(0, -1) + sign;
}

/** The dative: மரத்துக்கு, பூனைக்கு, அம்மாவுக்கு, நாய்க்கு, அவனுக்கு. */
function dativeOf(stem: Stem): string {
	if (stem.glide === 'ய') return `${stem.base}க்கு`;
	if (stem.glide === 'வ') return `${stem.base}வுக்கு`;
	return stem.base.endsWith(`ய${VIRAMA}`) ? `${stem.base}க்கு` : `${stem.base.slice(0, -1)}ுக்கு`;
}

/** The plural of a noun: பூனை → பூனைகள், மரம் → மரங்கள், பூ → பூக்கள், பசு → பசுக்கள். Answers already in -கள் stay as they are. */
export function pluralOf(noun: string): string {
	const word = noun.trim();
	if (/கள்$/.test(word)) return word;
	return stemsOf(word, {})?.plural ?? word;
}

/** The answer with a case ending joined to it: "மரம்" + "இல்" → "மரத்தில்", "பூனை" + "ஐ" → "பூனையை", "வீடு" + "க்கு" → "வீட்டுக்கு". */
export function inflect(answer: string, ending: string, cls: WordClass = {}): string {
	const fitted = attach(answer, ending, cls);
	return fitted ? fitted.answer + fitted.after : answer + ending;
}

const DATIVE = /^(?:(?:த்த|வ)?(?:உ|ு))?க்க(?=[ுே])|^(?:த்த)?(?:இ|ி)ற்க(?=[ுே])/;
const PLURAL = /^(?:க்|ங்)?கள(?=[ா-்])/;
const VOWEL_LETTER = /^[அஆஇஈஉஊஎஏஐஒஓஔ]/;
// A written glide is allowed before the endings it can begin: "(விலங்கு)யை", "(பெயர்)வுடன்", "(இடம்)த்தில்".
const SIGN_START = /^(?:(?:த்த|ய|வ)(?=ை|ில|ின|ிட|ுட|ால|ோட|ொட|ும|ே|ாக|ான))?([ாிீுூெேைொோௌ])/;

/** Whether a vowel-initial ending is a case (takes the oblique stem) or a particle: ஐ, இல், இன், இடம், உடன், ஆல், ஓடு are cases. */
function isCase(vowel: string, rest: string): boolean {
	if (vowel === 'ஐ' || vowel === 'இ') return true;
	if (vowel === 'உ' || vowel === 'ஓ' || vowel === 'ஒ') return rest.startsWith('ட');
	if (vowel === 'ஆ') return rest.startsWith('ல');
	return false;
}

/**
 * The answer with the ending the story glued to it, made to fit: "மரம்" + "இல் ஏறியது" → { answer: "மரத்தில்", after: " ஏறியது" }.
 * Returns null when the text after the blank doesn't start with an ending.
 */
export function attach(answer: string, after: string, cls: WordClass = {}): { answer: string; after: string } | null {
	const text = after.normalize('NFC');
	const word = answer.trim();
	const stems = stemsOf(word, cls);

	const plural = text.match(PLURAL);
	if (plural) {
		const rest = text.slice(plural[0].length);
		if (!stems) return { answer: `${word}-கள`, after: rest };
		return { answer: (/கள்$/.test(word) ? word : stems.plural).slice(0, -1), after: rest };
	}

	const dative = text.match(DATIVE);
	if (dative) {
		const rest = text.slice(dative[0].length);
		if (!stems) return { answer: `${word}-க்க`, after: rest };
		return { answer: dativeOf(stems.oblique).slice(0, -1), after: rest };
	}

	let vowel: string;
	let rest: string;
	const letter = text.match(VOWEL_LETTER);
	const sign = letter ? null : text.match(SIGN_START);
	if (letter) {
		vowel = letter[0];
		rest = text.slice(1);
	} else if (sign) {
		vowel = SIGN_VOWEL[sign[1]];
		rest = text.slice(sign[0].length);
	} else return null;
	const asCase = isCase(vowel, rest);
	// With a person, "in" is "with, at": அம்மாவிடம், அம்மாவிடமிருந்து.
	if (asCase && cls.human && vowel === 'இ' && rest.startsWith('ல')) rest = `டம${rest.slice(1)}`;
	if (!stems) return { answer: `${word}-${vowel}`, after: rest };
	return { answer: join(asCase ? stems.oblique : stems.plain, vowel), after: rest };
}

/** The combining form of a word in -அம் before another noun: "நீலம்" → "நீல" ("நீல நிற"), others as they are ("சிவப்பு"). */
export function combiningForm(word: string): string {
	const w = word.trim();
	const letters = lettersOf(lastWord(w));
	if (!letters || letters.length < 3) return w;
	const [prev, end] = letters.slice(-2);
	return !end.v && end.c === 'ம' && prev.c && prev.v === 'அ' ? w.slice(0, -2) : w;
}

/** Whether a word starts with a hard consonant (க ச த ப) that doubles after அந்த, இந்த and an infinitive: "அந்தப் பூனை". */
export function hardStart(word: string): string | null {
	const m = word.trim().match(/^([கசதப])(?!்)/);
	return m ? m[1] : null;
}

/** Whether a verb answer is an infinitive in -அ (ஓட, பாட, குறட்டை விட), which takes the doubling before a hard consonant. */
export const isInfinitive = (verb: string) => /[க-ஹ]$/.test(verb.trim());
