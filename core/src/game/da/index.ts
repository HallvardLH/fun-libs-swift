// Game rules for Danish stories: what a blank asks for, its hint and wand words, and making the finished story agree with the
// answers ("en (Navneord)" with "hus" → "et hus", "et (Tillægsord) hus" → "et stort hus", "den (Tillægsord) kat" → "den gamle kat").
import type { StorySegment } from '../lib';
import { makeRules, type Config } from '../scandinavian';
import { genderOf, neuterOf, pluralOf, weakOf } from './inflect';
import { CATEGORIES } from './words';

const fold = (s: string) => s.toLowerCase().replace(/[,.]/g, ' ');

const config: Config = {
	categories: CATEGORIES,
	fold,
	aliases: [
		[/^(udsagnsord|verbum|handling)\b.*(tillægsform|participium|\bhar\b|perfektum)/, 'udsagnsord i tillægsform'],
		[/^(udsagnsord|verbum|handling)\b.*(datid|præteritum|imperfektum)/, 'udsagnsord i datid'],
		[/^(udsagnsord|verbum|handling)\b.*(nutid|præsens)/, 'udsagnsord i nutid'],
		[/^(udsagnsord|verbum|handling|infinitiv)\b/, 'udsagnsord'],
		[/komparativ/, 'komparativ'],
		[/superlativ/, 'superlativ'],
		[/^(adjektiv|adj|beskrivende ord|beskrivelse|egenskab)\b/, 'tillægsord'],
		[/^(adverbium|biord|adv)\b/, 'biord'],
		[/^(substantiv|subst|ting|genstand|objekt|sag)$/, 'navneord'],
		[/^(drenge|drengs|mande|mand)(-| )?navn$|^(dreng)$/, 'drengenavn'],
		[/^(pige|piges|kvinde)(-| )?navn$|^(pige)$/, 'pigenavn'],
		[/efternavn|slægtsnavn/, 'efternavn'],
		[/^(fornavn|personnavn|kælenavn|navn på en person)$/, 'navn'],
		[/^(storby|bynavn)$/, 'by'],
		[/^(landenavn|nation)$/, 'land'],
		[/^(kropsdele|del af kroppen)$/, 'kropsdel'],
		[/^(drink|drikke)$/, 'drikkevare'],
		[/^(ret|måltid|aftensmad)$/, 'mad'],
		[/^(humør|stemning|sindsstemning)$/, 'følelse'],
		[/^(arbejde|profession|erhverv)$/, 'job'],
		[/^(lyde|lydeffekt)$/, 'lyd'],
		[/^(beklædning|klædningsstykke)$/, 'tøj'],
		[/^(vejrtype|vejrforhold)$/, 'vejr'],
		[/^(transportmiddel|befordring)$/, 'køretøj'],
		[/^(rum i et hus|rum i huset)$/, 'rum'],
		[/^(familiemedlem|slægtninge)$/, 'slægtning'],
		[/^(slikkerier|søde sager|sødt)$/, 'slik'],
		[/^(interjektion|bandeord|udbrud)$/, 'udråb'],
		[/^(tosseord|sjovt ord|fjollet ord|opfundet ord)$/, 'opfundetord'],
		[/^(helt|superhelte)$/, 'superhelt'],
		[/^(tid|tidsrum|tidsenhed|tidsmængde)$/, 'tidsrum'],
		[/^(tv-program|serie|tv-show)$/, 'tv-serie'],
		[/^(melodi|sangtitel|musikstykke)$/, 'sang'],
		[/^(filmtitel)$/, 'film'],
		[/^(firma|virksomhed|varemærke)$/, 'mærke'],
		[/^(fag|undervisningsfag)$/, 'skolefag'],
		[/^(monster|eventyrfigur|fantasivæsen)$/, 'eventyrvæsen'],
		[/^(farver?)$/, 'farve'],
		[/^(nummer|ciffer)\b/, 'tal'],
	],
	english: {
		adjective: 'tillægsord',
		noun: 'navneord',
		verb: 'udsagnsord',
		adverb: 'biord',
		name: 'navn',
		place: 'sted',
		animal: 'dyr',
		food: 'mad',
		number: 'tal',
		color: 'farve',
		'body part': 'kropsdel',
		city: 'by',
		country: 'land',
		feeling: 'følelse',
		emotion: 'følelse',
		occupation: 'job',
		sound: 'lyd',
		clothing: 'tøj',
		weather: 'vejr',
		superhero: 'superhelt',
		fruit: 'frugt',
		vegetable: 'grøntsag',
		vehicle: 'køretøj',
		exclamation: 'udråb',
		drink: 'drikkevare',
		insect: 'insekt',
		room: 'rum',
		furniture: 'møbel',
		toy: 'legetøj',
		tool: 'værktøj',
		bird: 'fugl',
		fish: 'fisk',
		pet: 'kæledyr',
		sport: 'sport',
		disease: 'sygdom',
		dessert: 'dessert',
		candy: 'slik',
		movie: 'film',
		song: 'sang',
		planet: 'planet',
		month: 'måned',
		letter: 'bogstav',
		word: 'ord',
	},
	filler: /^(samme|en|et|din|dit|dine|min|mit|mine|tilfældigt|tilfældig|anden|andet|andre|nogen|noget|type af|slags|navn på( en| et)?|the|a|an|your|same|random|another)\s+/,
	parsePlural: (t) => {
		const m = t.match(/^(.+?) (i )?(flertal)$/) ?? t.match(/^(flertal) (af )?(.+)$/);
		if (!m) return null;
		return m[0].startsWith('flertal') ? m[3] : m[1];
	},
	pluralPhrase: (head, list) => `${head}. I flertal, som ${list}.`,
	genderOf,
	pluralOf,
	neuterOf,
	weakOf,
	pairs: [['en', 'et'], ['den', 'det'], ['denne', 'dette'], ['min', 'mit'], ['din', 'dit'], ['sin', 'sit'], ['ingen', 'intet'], ['nogen', 'noget'], ['hver', 'hvert']],
	pluralBefore: /(^|[^\p{L}])(de|disse|mine|dine|sine|alle|mange|flere|nogle|begge|to|tre|fire|fem|seks|syv|otte|ni|ti)(\s+mest)?\s+$/iu,
	// "den mest (Tillægsord) person" takes the weak form too.
	definiteBefore: /(^|[^\p{L}])(den|det|denne|dette|min|mit|din|dit|sin|sit|vores|jeres|hans|hendes|dens|dets|deres)(\s+mest)?\s+$/iu,
	predicateLead: /^\s+(?:var|er|blev|bliver|virkede|virker|føltes|føles|så|ser)\s+(?:(?:meget|så|ret|lidt|rigtig|ekstra)\s+)?$/i,
	neuterSubject: /(?:^|[^\p{L}])(?:et|det|dette|mit|dit|sit)\s+(\p{L}+)\s+(?:var|er|blev|bliver|virkede|virker|føltes|føles)\s+(?:(?:meget|så|ret|lidt|rigtig|ekstra)\s+)?$/iu,
	and: 'og',
};

const rules = makeRules(config);
export const { describe, fill } = rules;

/** Hints of the adjective word types, to tell which blanks ask for an adjective. */
const ADJECTIVE_HINTS = new Set(Object.values(CATEGORIES).filter((c) => c.kind === 'adjective').map((c) => c.hint));
const isAdjective = (prompt: string) => ADJECTIVE_HINTS.has(describe(prompt)) && !/flertal/i.test(prompt);

/** An indefinite determiner (with "meget", "lidt"… after it) right before an adjective: "noget (Tillægsord)", "et meget (Tillægsord) hus". */
const STRONG_BEFORE = /(^|[^\p{L}])(en|et|ingen|intet|nogen|noget|hver|hvert|sådan en|sådan et)(\s+(?:meget|lidt|ret|helt|så|rigtig|virkelig|ekstra|temmelig|vildt))?\s+$/iu;
const NEUTER_DETERMINERS = new Set(['et', 'intet', 'noget', 'hvert', 'sådan et']);
const PAIRS: [string, string][] = [['den', 'det'], ['denne', 'dette'], ['min', 'mit'], ['din', 'dit'], ['sin', 'sit']];
const DET_ADJECTIVE_END = /(^|[^\p{L}])(den|det|denne|dette|min|mit|din|dit|sin|sit)(\s+\p{L}+e\s+)$/iu;
/** A determiner written in the story right before a noun blank (or before a written weak adjective). */
const STORY_DETERMINER_END = /(^|[^\p{L}])(en|et|den|det|denne|dette|min|mit|din|dit|sin|sit|ingen|intet|hver|hvert|vores|jeres|hans|hendes|deres)(\s+\p{L}+e)?\s+$/iu;
const NOUN_HINTS = new Set(Object.values(CATEGORIES).filter((c) => c.kind === 'noun').map((c) => c.hint));
const isSingularNoun = (prompt: string) => NOUN_HINTS.has(describe(prompt));
/** After an answer that ends in ! or ?: '", siger far' → '" siger far'. */
const SPEECH_AFTER = /^(["'“”‘’»«]?),\s+(?=(?:siger|sagde|råber|råbte|spørger|spurgte|svarer|svarede|hvisker|hviskede|mumler|mumlede|skriger|skreg|udbryder|udbrød|brægede|stønner|stønnede|tilføjer|tilføjede|lyder|lød|synger|sang|griner|grinede)\b)/u;
/** Where a sentence starts: after . ! ? (not in "1."), a new line, or an opening quote at the start of a sentence. */
const SENTENCE_START = /(^|[^\d\s][.!?…]["“”‘’»«]?\s+|\n\s*|(^|[.!?:]\s*|\n\s*)["“”»«])$/u;

/**
 * Makes the words around the answers agree with them (see ../scandinavian), then:
 * - adjectives after "noget", "intet", "hvert" or "et meget" take the strong form: "noget mærkeligt", "et meget stort hus";
 * - names ending in s, x or z take an apostrophe for the genitive: "Anders' rygsæk", not "Anderss";
 * - an answer that starts a sentence gets a capital letter;
 * - punctuation the answer brings with it isn't doubled: "(Udråb)!" with "Hurra!" → "Hurra!", '"(Udråb)", siger far' → '"Hurra!" siger far'.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const isAdjectiveWord = (seg: StorySegment) => seg.kind === 'word' && isAdjective(prompts[seg.promptIndex]);
	// "en (Tillægsord) (Navneord)" with "et æg": the story's determiner is kept (and fixed), the player's "et" goes.
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex] || !isSingularNoun(prompts[s.promptIndex])) continue;
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(segments[j].text) && isAdjectiveWord(segments[j - 1])) j -= 2;
		if (STORY_DETERMINER_END.test(segments[j]?.text ?? '')) s.text = s.text.replace(/^(en|et)\s+(?=\p{L})/iu, '');
	}
	const typed = segments.map((s) => s.text);
	rules.agree(segments, prompts, answered);
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex]) continue;
		const before = segments[i - 1];
		const after = segments[i + 1];

		// "den nye (Rum)" with "køkken" → "det nye køkken": a written weak adjective between the determiner and the noun.
		if (isSingularNoun(prompts[s.promptIndex])) {
			const m = before?.text.match(DET_ADJECTIVE_END);
			const gender = m && genderOf(typed[i]);
			const pair = m && PAIRS.find((p) => p.includes(m[2].toLowerCase()));
			if (m && gender && pair) {
				const fixed = gender === 't' ? pair[1] : pair[0];
				before.text = before.text.replace(DET_ADJECTIVE_END, (_, lead: string, det: string, rest: string) => lead + (det[0] === det[0].toUpperCase() ? fixed[0].toUpperCase() + fixed.slice(1) : fixed) + rest);
			}
		}

		if (isAdjective(prompts[s.promptIndex])) {
			const det = before?.text.match(STRONG_BEFORE)?.[2]?.toLowerCase();
			if (det) {
				const word = typed[i];
				s.text = NEUTER_DETERMINERS.has(det) ? inflectLast(word, neuterOf) : word;
			}
		}

		if (after && /^s(?!\p{L})/u.test(after.text) && /[\p{L}][sxz]$/iu.test(s.text)) after.text = `'${after.text.slice(1)}`;

		if (before && SENTENCE_START.test(before.text)) s.text = s.text.replace(/^(\P{L}*)(\p{Ll})/u, (_, lead: string, letter: string) => lead + letter.toUpperCase());

		if (after && /[!?]["'“”‘’»«]?$/.test(s.text)) {
			after.text = after.text.replace(/^(["'“”‘’»«]?)[.!](?![.!])/, '$1');
			// '"Hurra!" siger far', not '"Hurra!", siger far'; the comma stays before anything but a speech verb.
			after.text = after.text.replace(SPEECH_AFTER, '$1 ');
		}
	}
}

function inflectLast(answer: string, form: (word: string) => string): string {
	const m = answer.match(/^(.*?)([\p{L}-]+)(\P{L}*)$/u);
	if (!m) return answer;
	const [, lead, word, tail] = m;
	const inflected = form(word);
	return lead + (word[0] === word[0].toUpperCase() ? inflected[0].toUpperCase() + inflected.slice(1) : inflected) + tail;
}

export { CATEGORIES };
