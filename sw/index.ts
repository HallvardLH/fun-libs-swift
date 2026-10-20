// Game rules for Swahili stories: what a blank asks for, its hint and wand words, and making the words around an answer agree with its
// noun class ("(Nomino) yangu kubwa" with "kitabu" → "kitabu changu kikubwa", with "mti" → "mti wangu mkubwa", with "mbwa" → "mbwa wangu mkubwa").
//
// Authors write the agreeing words right after a noun blank in any class's form (best the class 9 form, as for "ndizi", or the class 1 form
// for people and animals): the associative "ya"/"wa", possessives "yangu", "yake", adjectives with a known stem ("kubwa", "nzuri", "nyeupe"),
// demonstratives "hii", "ile", "hiyo" (also right before the blank), "-ote", "-enye", "amba-", and a verb with the subject prefix i-/zi-
// ("ilianguka", "haipendi", "iko", "ina") or a-/wa-. The game gives them the answer's class. The class comes from the answer: people,
// animals and names take class 1/2 whatever their form; things the word list, then the prefix (ki- 7, vi- 8, m- 3, mi- 4, ma- 6, u- 11, else 9).
// a-/wa- verbs only change when the blank begins its clause (it is then the subject). "(Mahali)ni" glues the locative: "soko" → "sokoni".
// A verb blank is the ku- infinitive ("cheza" → "kucheza"); adjective and number blanks agree with the noun before them.
import type { StorySegment } from '../lib';
import {
	adjectiveForm,
	adjectiveStem,
	concordForm,
	concordWord,
	copulaClass,
	isPluralClass,
	parseVerb,
	pluralClass,
	pluralWord,
	thingClass,
	verbForm,
	type NounClass,
} from './inflect';
import { CATEGORIES, CLASSES, NO_PLURAL, PEOPLE, type Category } from './words';

const fold = (s: string) => s.toLowerCase().replace(/[’‘`]/g, "'");
const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category: "kitu" → "nomino", "sifa" → "kivumishi". */
const ALIASES: [RegExp, string][] = [
	[/^(sifa|kivumishi cha sifa|vivumishi)$/, 'kivumishi'],
	[/^(kitu|jina la kitu|kitu chochote|nomino ya kawaida)$/, 'nomino'],
	[/^(tendo|kitendo|vitenzi)$/, 'kitenzi'],
	[/^(kielezi cha namna|namna)$/, 'kielezi'],
	[/^(jina la mtu|mtu|majina)$/, 'jina'],
	[/^(mvulana|jina la kiume|mwanamume|mwanaume|jina la mwanamume|jina la kijana)$/, 'jina la mvulana'],
	[/^(msichana|jina la kike|mwanamke|jina la mwanamke|jina la binti)$/, 'jina la msichana'],
	[/^(jina la familia|ukoo|jina la baba)$/, 'jina la ukoo'],
	[/^(sehemu|eneo|pahali|pahala|mahala|pa kwenda)$/, 'mahali'],
	[/^(jiji|mji mkuu|jina la mji)$/, 'mji'],
	[/^(taifa|jina la nchi)$/, 'nchi'],
	[/^(kipenzi|mnyama wa nyumbani|mnyama wa kufugwa|mfugo)$/, 'mnyama kipenzi'],
	[/^(kiumbe|kiumbe wa ajabu|kiumbe cha kubuni|zimwi|mzuka|dubwana)$/, 'kiumbe cha ajabu'],
	[/^(mlo|chakula cha jioni|chakula cha mchana|kiamshakinywa)$/, 'chakula'],
	[/^(kitindamlo|peremende|pipi|kitu kitamu|vitamu)$/, 'tamutamu'],
	[/^(kinywaji baridi|cha kunywa)$/, 'kinywaji'],
	[/^(hisia za moyoni|mhemko|jinsi unavyojisikia)$/, 'hisia'],
	[/^(taaluma|kazi ya mtu|mfanyakazi|kazi ya ndoto)$/, 'kazi'],
	[/^(kelele|mlio|sauti ya ajabu)$/, 'sauti'],
	[/^(vazi|mavazi|nguo za kuvaa)$/, 'nguo'],
	[/^(kiungo|kiungo cha mwili|sehemu ya mwili wa binadamu)$/, 'sehemu ya mwili'],
	[/^(ala|chombo cha muziki)$/, 'ala ya muziki'],
	[/^(chombo cha usafiri|kipando|gari)$/, 'usafiri'],
	[/^(nambari|idadi|tarakimu)$/, 'namba'],
	[/^(kiingizi|neno la mshangao|kelele ya mshangao)$/, 'mshangao'],
	[/^(neno la kipuuzi|neno la ajabu|neno la kubuni|neno geni)$/, 'neno la kuchekesha'],
	[/^(shujaa wa filamu|shujaa mwenye nguvu)$/, 'shujaa'],
	[/^(mtu wa historia|mhusika wa kihistoria|kiongozi wa zamani)$/, 'mtu wa kihistoria'],
	[/^(msanii|mwimbaji|mchezaji maarufu|mwanamuziki|staa|mtu mashuhuri)$/, 'mtu maarufu'],
	[/^(kipindi cha muda|urefu wa muda)$/, 'muda'],
	[/^(siku)$/, 'siku ya wiki'],
	[/^(sinema|filamu maarufu)$/, 'filamu'],
	[/^(nyimbo|wimbo maarufu)$/, 'wimbo'],
	[/^(kipindi|kipindi cha televisheni|kipindi cha runinga|tv)$/, 'kipindi cha tv'],
	[/^(kampuni|bidhaa|nembo)$/, 'chapa'],
	[/^(somo la shule|masomo)$/, 'somo'],
	[/^(ngoma ya kucheza|dansi|mtindo wa kucheza)$/, 'densi'],
	[/^(burudani|kitu cha kupenda kufanya|mchezo wa kupenda)$/, 'hobi'],
	[/^(michezo|mchezo wa kucheza|spoti)$/, 'mchezo'],
	[/^(maradhi)$/, 'ugonjwa'],
	[/^(jamaa|mtu wa familia|ndugu wa familia)$/, 'ndugu'],
	[/^(nyumba|ujenzi)$/, 'jengo'],
	[/^(chumba cha nyumba|sehemu ya nyumba)$/, 'chumba'],
	[/^(zana|chombo|kifaa cha kazi)$/, 'kifaa'],
	[/^(samani)$/, 'fanicha'],
	[/^(mwanasesere|kitu cha kuchezea|mchezo wa watoto)$/, 'kichezeo'],
	[/^(nyenzo|kitu cha kutengenezea)$/, 'malighafi'],
	[/^(hewa|hali ya anga)$/, 'hali ya hewa'],
	[/^(ndege wa angani)$/, 'ndege'],
	[/^(kiumbe wa baharini|samaki wa baharini)$/, 'samaki'],
	[/^(kidudu)$/, 'mdudu'],
	[/^(mwezi wa mwaka)$/, 'mwezi'],
];

/** English word types, for Swahili stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'kivumishi',
	noun: 'nomino',
	verb: 'kitenzi',
	adverb: 'kielezi',
	name: 'jina',
	'boy name': 'jina la mvulana',
	'girl name': 'jina la msichana',
	'last name': 'jina la ukoo',
	surname: 'jina la ukoo',
	place: 'mahali',
	animal: 'mnyama',
	food: 'chakula',
	number: 'namba',
	color: 'rangi',
	colour: 'rangi',
	'body part': 'sehemu ya mwili',
	city: 'mji',
	country: 'nchi',
	feeling: 'hisia',
	emotion: 'hisia',
	occupation: 'kazi',
	job: 'kazi',
	sound: 'sauti',
	'article of clothing': 'nguo',
	clothing: 'nguo',
	weather: 'hali ya hewa',
	superhero: 'shujaa',
	'historical figure': 'mtu wa kihistoria',
	celebrity: 'mtu maarufu',
	fruit: 'tunda',
	vegetable: 'mboga',
	vehicle: 'usafiri',
	exclamation: 'mshangao',
	beverage: 'kinywaji',
	drink: 'kinywaji',
	insect: 'mdudu',
	room: 'chumba',
	building: 'jengo',
	furniture: 'fanicha',
	toy: 'kichezeo',
	tool: 'kifaa',
	bird: 'ndege',
	fish: 'samaki',
	pet: 'mnyama kipenzi',
	monster: 'kiumbe cha ajabu',
	sport: 'mchezo',
	disease: 'ugonjwa',
	dessert: 'tamutamu',
	candy: 'tamutamu',
	movie: 'filamu',
	song: 'wimbo',
	'tv show': 'kipindi cha tv',
	planet: 'sayari',
	month: 'mwezi',
	weekday: 'siku ya wiki',
	letter: 'herufi',
	word: 'neno',
	'silly word': 'neno la kuchekesha',
	instrument: 'ala ya muziki',
	material: 'malighafi',
	relative: 'ndugu',
	dance: 'densi',
	hobby: 'hobi',
	brand: 'chapa',
	'school subject': 'somo',
	'amount of time': 'muda',
};

/** Plural word types written as a plural noun, mapped to their singular: "(Wanyama)", "(Vitu)". */
const PLURAL_LABELS: Record<string, string> = {
	wanyama: 'mnyama',
	'wanyama kipenzi': 'mnyama kipenzi',
	vitu: 'nomino',
	wadudu: 'mdudu',
	matunda: 'tunda',
	vyakula: 'chakula',
	vinywaji: 'kinywaji',
	vichezeo: 'kichezeo',
	vifaa: 'kifaa',
	majengo: 'jengo',
	vyumba: 'chumba',
	magonjwa: 'ugonjwa',
	'viumbe vya ajabu': 'kiumbe cha ajabu',
	vivumishi: 'kivumishi',
	ndugu: 'ndugu',
	mataifa: 'nchi',
	miji: 'mji',
	nchi: 'nchi',
};

// Words around a word type that don't change what is asked for. Swahili puts them after the noun: "Mnyama yeyote", "Chakula unachokipenda".
const TRAILING_FILLER = /\s+(yoyote|yeyote|wowote|lolote|chochote|vyovyote|zozote|kokote|popote|mwingine|wengine|nyingine|kingine|jingine|lingine|unayempenda|unachokipenda|unaoupenda|unayoipenda|unalolipenda|unavyovipenda|unaowapenda|unazozipenda|pendwa|tena)$/;
const LEADING_FILLER = /^(the|a|an|your|same|random|another|favou?rite|kila)\s+/;

interface PromptInfo {
	category: Category & { key: string };
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = fold(prompt)
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"“”«»#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (FOLDED[t] || ENGLISH[t]) break;
		t = t.replace(TRAILING_FILLER, '').replace(LEADING_FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	const english = ENGLISH[t];
	return english && FOLDED[english] ? english : null;
}

/** "Nomino wingi", "Mnyama kwa wingi", "wingi wa nomino", "Wanyama", "Animals": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (?:kwa |za |ya )?(?:wingi|plural|nyingi|wengi|vingi|mengi|mbalimbali)$/) ?? t.match(/^(?:wingi wa|plural|many|several) (.+)$/);
	if (m) return PLURAL_LABELS[m[1]] ?? m[1];
	if (PLURAL_LABELS[t]) return PLURAL_LABELS[t];
	if (/s$/.test(t) && ENGLISH[t.replace(/e?s$/, '')]) return ENGLISH[t.replace(/e?s$/, '')];
	if (/s$/.test(t) && ENGLISH[t.slice(0, -1)]) return ENGLISH[t.slice(0, -1)];
	return null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	if (!keyFor(t) || PLURAL_LABELS[t]) {
		const base = parsePlural(t);
		if (base) {
			plural = true;
			t = tidy(base);
		}
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	if (!key) return null;
	return { category: FOLDED[key], plural: plural && FOLDED[key].kind === 'noun' };
}

const keepCase = (original: string, word: string) => (/^\p{Lu}/u.test(original) ? word.charAt(0).toUpperCase() + word.slice(1) : word);

/** Animals and people, by head word, singular and plural; they take class 1/2 agreement even in a category of things ("kuku wa kupaka"). */
const ANIMATE_SINGULAR = new Set<string>(PEOPLE.map(fold));
const ANIMATE_PLURAL = new Set<string>();
for (const c of Object.values(CATEGORIES)) {
	if (!c.animate) continue;
	for (const w of c.words) if (!/^\p{Lu}/u.test(w)) ANIMATE_SINGULAR.add(fold(w.split(' ')[0]));
}
for (const w of [...ANIMATE_SINGULAR]) {
	const p = fold(pluralWord(w, 1));
	if (p !== w) ANIMATE_PLURAL.add(p);
}
/** Animal words that are also common things: "kamba" (rope), "tai" (necktie), "ndege" (aeroplane), "chungu" (pot). */
const AMBIGUOUS = new Set(['kamba', 'tai', 'ndege', 'chungu', 'kaa', 'changu', 'nge', 'kipepeo']);

/** A concord or adjective with another class's prefix: ("yangu", 7) → "changu", ("kubwa", 1) → "mkubwa". Null when the word doesn't agree. */
function agreeWord(word: string, cls: NounClass): string | null {
	const c = concordWord(word);
	if (c) return keepCase(word, concordForm(c, cls));
	const stem = adjectiveStem(word);
	return stem ? keepCase(word, adjectiveForm(stem, cls)) : null;
}

/** An adjective or number answer in a class; only its first word changes, and only when it's a variable one ("safi" stays). */
function agreeAnswer(answer: string, cls: NounClass): string {
	return answer.replace(/^(\s*)-?([\p{L}'’]+)/u, (m, lead: string, w: string) => {
		const agreed = agreeWord(w, cls);
		return agreed ? lead + agreed : m;
	});
}

/** A noun phrase with its head made plural and the words after it agreeing: "gari la kuchezea" → "magari ya kuchezea". */
function pluralPhrase(phrase: string, cls: NounClass, animate: boolean): { text: string; cls: NounClass } {
	const m = phrase.match(/^(\s*)([\p{L}'’-]+)(.*)$/su);
	if (!m) return { text: phrase, cls };
	const [, lead, head, rest] = m;
	const plural = pluralWord(head, animate ? 1 : cls);
	const found = thingClass(plural);
	const newCls: NounClass = animate ? 2 : NO_PLURAL.has(fold(head)) ? cls : isPluralClass(found) ? found : pluralClass(cls);
	let stop = false;
	const after = rest.replace(/(\s+)([\p{L}'’-]+)/gu, (w, space: string, word: string) => {
		if (stop) return w;
		const agreed = agreeWord(word, newCls);
		if (!agreed) {
			stop = true;
			return w;
		}
		if (concordWord(word)?.type === 'assoc') stop = true;
		return space + agreed;
	});
	return { text: lead + plural + after, cls: newCls };
}

/** The class of a noun answer, and the answer itself, made plural for a plural blank. */
function nounOf(answer: string, info: PromptInfo): { text: string; cls: NounClass } {
	const trimmed = answer.trim();
	const head = fold(trimmed.split(/\s+/)[0] ?? '');
	const proper = /^\p{Lu}/u.test(trimmed);
	const animate = !!info.category.animate || (ANIMATE_SINGULAR.has(head) && !AMBIGUOUS.has(head)) || ANIMATE_PLURAL.has(head);
	if (animate) {
		const plural = ANIMATE_PLURAL.has(head) || (/^wa/.test(head) && head.length >= 5 && !ANIMATE_SINGULAR.has(head));
		if (info.plural && !plural && !proper) return pluralPhrase(answer, 1, true);
		return { text: answer, cls: plural || info.plural ? 2 : 1 };
	}
	const cls: NounClass = proper && !CLASSES[head] ? 9 : thingClass(head);
	if (info.plural && !isPluralClass(cls)) return proper ? { text: answer, cls: 10 } : pluralPhrase(answer, cls, false);
	return { text: answer, cls };
}

/** The class of a noun written in the story, for an adjective or number blank after it; null when unsure (a name, a little word). */
function writtenClass(word: string): NounClass | null {
	const w = fold(word);
	if (FUNCTION_WORDS.has(w)) return null;
	if (ANIMATE_PLURAL.has(w)) return 2;
	if (ANIMATE_SINGULAR.has(w) && !AMBIGUOUS.has(w)) return 1;
	if (CLASSES[w]) return CLASSES[w] as NounClass;
	if (/^\p{Lu}/u.test(word)) return null;
	if (/^wa[^aeiou]/.test(w) && w.length >= 5) return 2;
	return thingClass(w);
}

/** Little words that are never the noun an adjective describes. */
const FUNCTION_WORDS = new Set(
	'kwa, na, ni, si, sana, mno, kabisa, tu, pia, tena, kama, au, lakini, hata, zaidi, mpaka, hadi, katika, kwenye, kutoka, bila, kuliko, ndani, nje, juu, chini, karibu, mbali, kila, yeye, wao, mimi, sisi, wewe, nyinyi, ndiyo, hapana, eti, kweli, kidogo, hivyo, hivi, hapa, pale, kule, huku, leo, jana, kesho, sasa'.split(
		', ',
	),
);
/** Words that may stand between a noun blank and its verb or adjectives: "(Mnyama) pia alikuja". */
const SKIP = new Set(['pia', 'sana', 'mno', 'kabisa', 'tu', 'tena', 'kweli']);
/** Words that begin a clause without being its subject: "Ghafla (Mnyama) aliruka", "Siku moja (Mnyama) alifika". */
const CONNECTORS = new Set(
	'ghafla, kisha, halafu, lakini, na, basi, mara, kumbe, ndipo, hapo, sasa, baadaye, hatimaye, mwishowe, eti, au, ama, tena, ila, wakati, huo, hiyo, siku, moja, asubuhi, jioni, usiku, mchana, leo, jana, kesho, yaani, hata, hivyo, ingawa, kama, ikiwa, pia, punde, kila, lo, ala, haya, kumbe'.split(
		', ',
	),
);

/** Words a player wouldn't type with ku-, though they start with it: "kumbuka" → "kukumbuka". */
const KU_STEMS = new Set(['kumbuka', 'kumbatia', 'kusanya', 'kubali', 'kuna', 'kua', 'kuta', 'kunja', 'kuza']);

/** A verb answer as the ku- infinitive: "cheza" → "kucheza", "enda" → "kwenda", "kucheza" stays; anything else is left as typed. */
function infinitive(answer: string): string {
	return answer.replace(/^(\s*)([\p{L}'’]+)/u, (m, lead: string, word: string) => {
		const w = fold(word);
		if (!/^[a-z']+$/.test(w) || !/[aeiou]$/.test(w)) return m;
		if (/^k[uw]/.test(w) && !KU_STEMS.has(w)) return m;
		return lead + keepCase(word, w === 'enda' ? 'kwenda' : w === 'isha' ? 'kwisha' : `ku${w}`);
	});
}

/** Words ending in -ni that still take the locative: "bustani" → "bustanini". */
const NI_WORDS = new Set(['bustani', 'kabati']);

/** A place answer with the locative -ni glued on: "soko" → "sokoni"; names stay ("Mombasa"), longer answers get "kwenye". */
function locative(answer: string): string {
	const t = answer.trim();
	if (!t || /^\p{Lu}/u.test(t)) return answer;
	const w = fold(t);
	if (/\s/.test(t) || !/^[a-z']+$/.test(w) || !/[aeiou]$/.test(w)) return `kwenye ${t}`;
	if (/ni$/.test(w) && !NI_WORDS.has(w)) return t;
	return `${t}ni`;
}

const shape = (word: string, info: PromptInfo) => (info.plural ? nounOf(word, info).text : word);
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} na ${words[words.length - 1]}`);

/** Help text for a blank: "Mnyama: simba, twiga, kiboko.", or for a plural one "Mnyama. Kwa wingi, kwa mfano …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. Kwa wingi, kwa mfano ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

const WORD = /^(\s+)([\p{L}'’-]+)/u;
const DEMONSTRATIVE = new Set(['near', 'far', 'ref']);

/**
 * Makes the words around the answers agree with their noun class, in place:
 * - "(Nomino) yangu kubwa" with "kitabu" → "kitabu changu kikubwa"; with "mbwa" → "mbwa wangu mkubwa"; "hii (Nomino)" → "hiki kitabu".
 * - "(Nomino) ya (Jina)" → "kitabu cha Juma"; "(Nomino) ilianguka" → "kitabu kilianguka"; "(Nomino) ni kubwa" → "kitabu ni kikubwa".
 * - "(Nomino) (Kivumishi)", "kitabu (Kivumishi)", "kilikuwa (Kivumishi)" with "zuri" → "kizuri"; "watoto (Namba)" with "tatu" → "watatu".
 * - "(Mahali)ni" with "soko" → "sokoni"; "(Kitenzi)" with "cheza" → "kucheza".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const infoAt = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const kindAt = (i: number) => infoAt(i)?.category.kind;
	const textAt = (i: number) => (segments[i]?.kind === 'text' ? segments[i].text : '');
	const agreed = new Set<number>();

	/** Whether the noun blank at i begins its clause, so it is the subject of the verb after it. */
	const isSubject = (i: number): boolean => {
		const before = textAt(i - 1);
		const parts = before.split(/[.!?;:,—–"“”«»()\n]/);
		const tail = parts[parts.length - 1];
		const words = tail.trim().split(/\s+/).filter(Boolean);
		if (i >= 3 && parts.length === 1 && (words.length === 0 || /^\s*na\s*$/i.test(tail))) return false;
		return words.every((w) => CONNECTORS.has(fold(w)) || DEMONSTRATIVE.has(concordWord(w)?.type ?? ''));
	};

	/** The words after the noun blank at i that agree with it: concords, adjectives (written or blanks), numbers, and its verb. */
	const agreeAfter = (i: number, cls: NounClass) => {
		const subject = isSubject(i);
		let afterAdjective = false;
		for (let k = i + 1; k < segments.length; k++) {
			const s = segments[k];
			if (s.kind === 'word') {
				const kind = kindAt(k);
				if (kind !== 'adjective' && kind !== 'number') return;
				s.text = agreeAnswer(s.text, cls);
				agreed.add(k);
				afterAdjective = true;
				continue;
			}
			let text = s.text;
			let out = '';
			for (;;) {
				const m = text.match(WORD);
				if (!m) {
					s.text = out + text;
					if (!/^\s+$/.test(text)) return;
					break;
				}
				const [whole, space, word] = m;
				const w = fold(word);
				let replaced: string | null = null;
				let stop = false;
				if (SKIP.has(w) || (afterAdjective && w === 'kidogo')) replaced = word;
				else if (w === 'ni' || w === 'si') replaced = word;
				else if (concordWord(w)) {
					replaced = agreeWord(word, cls);
					stop = /^(assoc|enye)$/.test(concordWord(w)!.type);
					afterAdjective = false;
				} else if (adjectiveStem(w)) {
					replaced = agreeWord(word, cls);
					afterAdjective = true;
				} else {
					const verb = parseVerb(w);
					if (verb && (!verb.personal || subject)) {
						replaced = keepCase(word, verbForm(verb, cls));
						stop = !verb.copula;
						afterAdjective = false;
					}
				}
				if (replaced === null) {
					s.text = out + text;
					return;
				}
				out += space + replaced;
				text = text.slice(whole.length);
				if (stop) {
					s.text = out + text;
					return;
				}
			}
		}
	};

	for (let i = 1; i < segments.length; i += 2) {
		if (kindAt(i) === 'verb') segments[i].text = infinitive(segments[i].text);
	}

	for (let i = 1; i < segments.length; i += 2) {
		const info = infoAt(i);
		if (info?.category.kind !== 'noun') continue;
		const noun = nounOf(segments[i].text, info);
		segments[i].text = noun.text;
		const after = segments[i + 1];
		// "(Mahali)ni": the locative, glued to the blank.
		if (after?.kind === 'text' && /^ni(?![\p{L}'’])/u.test(after.text)) {
			after.text = after.text.slice(2);
			segments[i].text = locative(segments[i].text);
			continue;
		}
		// A demonstrative right before the blank: "hii (Nomino)" → "hiki kitabu".
		const before = segments[i - 1];
		if (before?.kind === 'text') {
			before.text = before.text.replace(/(^|[^\p{L}'’])([\p{L}]+)(\s+)$/u, (m, b: string, w: string, space: string) => {
				const c = concordWord(w);
				return c && DEMONSTRATIVE.has(c.type) ? b + keepCase(w, concordForm(c, noun.cls)) + space : m;
			});
		}
		agreeAfter(i, noun.cls);
	}

	// Adjective and number blanks after a written noun ("kitabu (Kivumishi)", "watoto (Namba)") or a written "to be" ("kilikuwa (Kivumishi)").
	for (let i = 1; i < segments.length; i += 2) {
		const kind = kindAt(i);
		if ((kind !== 'adjective' && kind !== 'number') || agreed.has(i)) continue;
		const before = textAt(i - 1);
		const words = before.match(/(?:^|[^\p{L}'’-])((?:[\p{L}'’-]+\s+)+)$/u)?.[1].trim().split(/\s+/) ?? [];
		let cls: NounClass | null = null;
		let k = words.length - 1;
		if (k >= 0 && /^(ni|si)$/i.test(words[k])) k--;
		else if (k >= 0 && copulaClass(words[k])) {
			cls = copulaClass(words[k]);
			if (cls === 9 && k >= 1 && writtenClass(words[k - 1]) === 4) cls = 4;
		}
		// Skip the written concords and adjectives between the noun and the blank: "kitabu changu (Kivumishi)".
		while (!cls && k >= 1 && (concordWord(words[k]) || adjectiveStem(words[k]))) k--;
		if (!cls && k >= 0 && !concordWord(words[k]) && !adjectiveStem(words[k]) && !parseVerb(words[k])) cls = writtenClass(words[k]);
		if (cls) segments[i].text = agreeAnswer(segments[i].text, cls);
	}
}

export { CATEGORIES };
