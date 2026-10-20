// Game rules for Filipino (Tagalog) stories: what a blank asks for, its hint and wand words, and the small words around an answer.
//
// Authors write the long linker "na" between a modifier blank and its noun ("(Pang-uri) na (Hayop)", "(Hayop) na (Pang-uri)",
// "(Numero) na piso"); the game makes it the suffix -ng after a vowel ("malaking aso", "asong malaki", "tatlong piso"), -g after -n
// ("luntiang damo"), and keeps "na" after other consonants ("bilog na mata"), after English-looking words ("cute na aso") and after
// capitalised names ("Boracay na"). After a number in digits it drops it ("100 piso").
// Before a blank authors write ang/ng/sa for common nouns and si/ni/kay for people; the game swaps them when the blank's type calls for
// the other set, makes si/ni/kay sina/nina/kina for two names ("Juan at Maria"), and drops a marker or "mga" the player typed again
// ("ang ang aso", "mga mga aso").
import type { StorySegment } from '../lib';
import { CATEGORIES, type Category, type Kind } from './words';

/** Ways of writing a word type, mapped to a category: "bagay" → "pangngalan", "awit" → "kanta". */
const ALIASES: [RegExp, string][] = [
	[/^(pang uri|panguri|salitang naglalarawan|naglalarawan|katangian)$/, 'pang-uri'],
	[/^(pang ngalan|bagay|gamit|kagamitan|salitang bagay)$/, 'pangngalan'],
	[/^(kilos|salitang kilos|gawain|aksyon)$/, 'pandiwa'],
	[/^(pang abay|paraan)$/, 'pang-abay'],
	[/^(pangalan ng (batang )?lalaki|lalaki|batang lalaki|lalake)$/, 'pangalan ng lalaki'],
	[/^(pangalan ng (batang )?babae|babae|batang babae)$/, 'pangalan ng babae'],
	[/^(pangalan ng tao|palayaw|tao)$/, 'pangalan'],
	[/^(lokasyon|pook|lalawigan|probinsya|probinsiya|destinasyon)$/, 'lugar'],
	[/^(siyudad|syudad|bayan|lungsod o bayan)$/, 'lungsod'],
	[/^(alaga|alagang hayop sa bahay)$/, 'alagang hayop'],
	[/^(halimaw|engkanto|nilalang|kathang-isip na nilalang|kakaibang nilalang|maligno)$/, 'mahiwagang nilalang'],
	[/^(ulam|meryenda|merienda|putahe)$/, 'pagkain'],
	[/^(panghimagas|kakanin|kendi|matamis na pagkain|minatamis)$/, 'matamis'],
	[/^(inumin na malamig|maiinom)$/, 'inumin'],
	[/^(emosyon|pakiramdam|nararamdaman)$/, 'damdamin'],
	[/^(propesyon|hanapbuhay|trabaho ng tao)$/, 'trabaho'],
	[/^(ingay|huni)$/, 'tunog'],
	[/^(kasuotan|suot|damit na suot)$/, 'damit'],
	[/^(bilang|numer|numerong)$/, 'numero'],
	[/^(super hero|superhéroe)$/, 'superhero'],
	[/^(bayani|pambansang bayani|tauhan sa kasaysayan|makasaysayang tauhan)$/, 'makasaysayang tao'],
	[/^(artista|sikat|kilalang tao|mang-aawit|singer|influencer|vlogger)$/, 'sikat na tao'],
	[/^(materyal|materyales na gamit)$/, 'materyales'],
	[/^(parte ng katawan|bahagi ng katawan ng tao)$/, 'bahagi ng katawan'],
	[/^(transportasyon|sasakyang pangtransportasyon)$/, 'sasakyan'],
	[/^(lagay ng panahon)$/, 'panahon'],
	[/^(tagal|haba ng oras|oras|tagal ng panahon)$/, 'tagal ng oras'],
	[/^(awit|awitin)$/, 'kanta'],
	[/^(sine|movie)$/, 'pelikula'],
	[/^(palabas|teleserye|programa sa tv|palabas sa telebisyon|cartoon)$/, 'palabas sa tv'],
	[/^(tatak|kompanya|kumpanya)$/, 'brand'],
	[/^(subject|aralin|asignatura sa paaralan)$/, 'asignatura'],
	[/^(letra)$/, 'titik'],
	[/^(sigaw|bulalas|ekspresyon|padamdam na salita)$/, 'padamdam'],
	[/^(salitang nakakatawa|kalokohang salita|imbentong salita|nakakatuwang salita)$/, 'nakakatawang salita'],
	[/^(hilig|hobby|hobi)$/, 'libangan'],
	[/^(araw)$/, 'araw ng linggo'],
	[/^(kulisap)$/, 'insekto'],
	[/^(gusali o bahay|building)$/, 'gusali'],
	[/^(laro|palakasan|sport)$/, 'isport'],
	[/^(karamdaman)$/, 'sakit'],
	[/^(kapamilya|pamilya|kaanak)$/, 'kamag-anak'],
	[/^(instrumentong pangmusika|instrumento sa musika)$/, 'instrumento'],
	[/^(gamit sa pagkumpuni|tool)$/, 'kasangkapan'],
	[/^(silid|kwarto)$/, 'kuwarto'],
	[/^(kasangkapan sa bahay|furniture)$/, 'muwebles'],
	[/^(apelyido ng tao|surname)$/, 'apelyido'],
];

/** English word types, for Filipino stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'pang-uri',
	noun: 'pangngalan',
	verb: 'pandiwa',
	adverb: 'pang-abay',
	name: 'pangalan',
	'boy name': 'pangalan ng lalaki',
	'male name': 'pangalan ng lalaki',
	'girl name': 'pangalan ng babae',
	'female name': 'pangalan ng babae',
	'last name': 'apelyido',
	place: 'lugar',
	animal: 'hayop',
	food: 'pagkain',
	number: 'numero',
	color: 'kulay',
	colour: 'kulay',
	'body part': 'bahagi ng katawan',
	city: 'lungsod',
	country: 'bansa',
	feeling: 'damdamin',
	emotion: 'damdamin',
	occupation: 'trabaho',
	job: 'trabaho',
	sound: 'tunog',
	'article of clothing': 'damit',
	clothing: 'damit',
	weather: 'panahon',
	superhero: 'superhero',
	'historical figure': 'makasaysayang tao',
	celebrity: 'sikat na tao',
	fruit: 'prutas',
	vegetable: 'gulay',
	vehicle: 'sasakyan',
	exclamation: 'padamdam',
	beverage: 'inumin',
	drink: 'inumin',
	insect: 'insekto',
	room: 'kuwarto',
	building: 'gusali',
	furniture: 'muwebles',
	toy: 'laruan',
	tool: 'kasangkapan',
	bird: 'ibon',
	fish: 'isda',
	pet: 'alagang hayop',
	monster: 'mahiwagang nilalang',
	sport: 'isport',
	disease: 'sakit',
	dessert: 'matamis',
	candy: 'matamis',
	movie: 'pelikula',
	song: 'kanta',
	'tv show': 'palabas sa tv',
	brand: 'brand',
	planet: 'planeta',
	month: 'buwan',
	day: 'araw ng linggo',
	letter: 'titik',
	word: 'salita',
	'silly word': 'nakakatawang salita',
	instrument: 'instrumento',
	material: 'materyales',
	dance: 'sayaw',
	hobby: 'libangan',
	'family member': 'kamag-anak',
	relative: 'kamag-anak',
	'school subject': 'asignatura',
	'amount of time': 'tagal ng oras',
};

// Words around a word type that don't change what is asked for: "Isang hayop", "Paboritong pagkain", "Uri ng prutas", "Pagkain mo".
const FILLER = /^(isang|isa|ang|ibang|paboritong|paborito mong|kahit anong|uri ng|klase ng|anumang|the|a|an|your|same|random|another|any|favou?rite)\s+/;
const TRAILING = /\s+(mo|ko|na gusto mo|na paborito mo|kahit ano|iba pa|ulit|uli|na naman)$/;

interface PromptInfo {
	category: Category;
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = prompt
		.normalize('NFKC')
		.toLowerCase()
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (CATEGORIES[t]) break;
		t = t.replace(FILLER, '').replace(TRAILING, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (CATEGORIES[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias) return alias;
	if (ENGLISH[t]) return ENGLISH[t];
	return null;
}

/** "Mga hayop", "Maraming hayop", "Hayop (maramihan)", "Animals": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(?:mga|maraming|ilang|plural) (.+)$/) ?? t.match(/^(.+?) (maramihan|marami|plural)$/);
	if (m) return m[1];
	const english = t.match(/^(.+?)(es|s)$/);
	if (english) return ENGLISH[english[1] + english[2].slice(0, -1)] ? english[1] + english[2].slice(0, -1) : ENGLISH[english[1]] ? english[1] : null;
	return null;
}

function promptInfo(prompt: string): PromptInfo | null {
	let t = tidy(prompt.replace(/\s*\d+$/, ''));
	if (!t) return null;
	let plural = false;
	if (!keyFor(t)) {
		const base = parsePlural(t);
		if (base) {
			plural = true;
			t = tidy(base);
		}
	}
	let key = keyFor(t);
	const words = t.split(' ');
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	if (!key) return null;
	return { category: CATEGORIES[key], plural: plural && CATEGORIES[key].kind === 'noun' };
}

const shape = (word: string, info: PromptInfo) => (info.plural ? `mga ${word}` : word);

/** Help text for a blank: "Isang hayop: elepante, kalabaw, tarsier.", or for a plural one "Isang hayop. Higit sa isa, gaya ng …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. Higit sa isa, gaya ng ${examples.slice(0, -1).join(', ')} at ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

// ---- The linker na / -ng ----

/** Spellings native Tagalog words don't have: c f j q v x z, English digraphs and vowel pairs, doubled consonants. */
const ENGLISH_SPELLING = /[cfjqvxz]|th|sh|ph|gh|wh|ck|ee|ea|ou|oa|ie|ue|io|([bdghklmnprstwy])\1/;
/** Tagalog words ending in -e, which takes -ng like the other vowels (most English words ending in -e are spelled with a silent e). */
const TAGALOG_E = new Set(
	'babae kape bote kotse pare mare kumpare kumare suwerte presidente tsokolate kalye sine berde tigre elepante sayote sobre lente poste pasahe garahe biyahe klase ate ale lalake'.split(' '),
);
for (const category of Object.values(CATEGORIES)) {
	if (category.kind !== 'adjective' && category.kind !== 'noun') continue;
	for (const word of category.words) {
		const last = word.toLowerCase().split(/[\s-]+/).at(-1) ?? '';
		if (/e$/.test(last) && !ENGLISH_SPELLING.test(last)) TAGALOG_E.add(last);
	}
}

/** Whether a word looks English (Taglish) rather than Tagalog, so it keeps the long linker: "cute na", "brown na". */
export function looksEnglish(word: string): boolean {
	const w = word.toLowerCase();
	return ENGLISH_SPELLING.test(w) || (/[b-df-hj-np-tv-z]{2}$/.test(w) && !/ng$/.test(w)) || (/e$/.test(w) && !TAGALOG_E.has(w));
}

/** The suffix that replaces "na" after a word: "ng" after a vowel, "g" after -n, or null to keep "na" ("bilog na", "cute na"). */
export function linkerSuffix(word: string): 'ng' | 'g' | null {
	const w = word.toLowerCase().split(/[\s-]+/).at(-1) ?? '';
	if (!/^[\p{L}']+$/u.test(w) || looksEnglish(w)) return null;
	if (/[aeiou]$/.test(w)) return 'ng';
	if (/[aiou]n$/.test(w)) return 'g';
	return null;
}

/** Linked form of a word: "malaki" → "malaking", "luntian" → "luntiang", "bilog" → "bilog na". */
export function link(word: string): string {
	const suffix = linkerSuffix(word);
	return suffix ? word + suffix : `${word} na`;
}

/** " na " or a glued "ng " right after a blank, then the next word. */
const LINKER_AFTER = /^(\s+na|-?ng)(\s+)/;
const LINKING: Kind[] = ['adjective', 'noun', 'number'];

// ---- Case markers ----

const MARKERS = ['ang', 'ng', 'sa', 'si', 'ni', 'kay', 'sina', 'nina', 'kina'];
/** The marker right before the blank, with an optional "mga": "ang ", "Si ", "sa mga ". */
const MARKER_BEFORE = new RegExp(`(^|[^\\p{L}'-])(${MARKERS.join('|')})(\\s+mga)?(\\s+)$`, 'iu');
const MGA_BEFORE = /(^|[^\p{L}'-])mga(\s+)$/iu;
const MARKER_START = new RegExp(`^(${MARKERS.join('|')})\\s+`, 'i');
const COMMON = ['ang', 'ng', 'sa'];
const PERSONAL = ['si', 'ni', 'kay'];
const PERSONAL_PLURAL = ['sina', 'nina', 'kina'];
/** Which of the three slots a marker fills: ang/si/sina (0), ng/ni/nina (1), sa/kay/kina (2). */
const slotOf = (marker: string) => [COMMON, PERSONAL, PERSONAL_PLURAL].map((set) => set.indexOf(marker)).find((i) => i >= 0) ?? 0;
const sameCase = (model: string, word: string) => (model[0] === model[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word);
/** "Juan at Maria", "Juan, Pedro", "Ana & Bea": more than one name. */
const SEVERAL_NAMES = /\s(at|and|&)\s|,/i;

/** Fixes the marker before a noun or name answer and drops one the player typed again. Returns the new text before and the answer. */
function fixMarker(before: string, answer: string, kind: Kind): [string, string] {
	const m = before.match(MARKER_BEFORE);
	if (!m) {
		// "mga (Hayop)" with "mga aso".
		if (MGA_BEFORE.test(before)) answer = answer.replace(/^mga\s+/i, '');
		return [before, answer];
	}
	const [whole, lead, marker, mga = '', space] = m;
	answer = answer.replace(MARKER_START, '');
	if (mga) answer = answer.replace(/^mga\s+/i, '');
	const lower = marker.toLowerCase();
	const slot = slotOf(lower);
	let next = lower;
	let nextMga = mga;
	if (kind === 'name') {
		next = (SEVERAL_NAMES.test(answer) || mga || PERSONAL_PLURAL.includes(lower) ? PERSONAL_PLURAL : PERSONAL)[slot];
		nextMga = '';
	} else if (!COMMON.includes(lower)) {
		next = COMMON[slot];
		if (PERSONAL_PLURAL.includes(lower)) nextMga = ' mga';
	}
	if (next === lower && nextMga === mga) return [before, answer];
	return [before.slice(0, before.length - whole.length) + lead + sameCase(marker, next) + nextMga + space, answer];
}

/** Fixes the linker after an answer and the case marker before it, in place: "(Pang-uri) na (Hayop)" → "malaking aso", "ang (Pangalan)" → "si Juan". */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex]) continue;
		const kind = infos[s.promptIndex]?.category.kind;
		if (!kind) continue;
		const lead = segments[i - 1];
		if ((kind === 'noun' || kind === 'name') && lead?.kind === 'text') {
			const [before, answer] = fixMarker(lead.text, s.text, kind);
			lead.text = before;
			if (answer.trim()) s.text = answer;
		}
		const tail = segments[i + 1];
		if (!LINKING.includes(kind) || tail?.kind !== 'text') continue;
		const m = tail.text.match(LINKER_AFTER);
		if (!m) continue;
		const rest = tail.text.slice(m[0].length);
		// "na" at the very end of the story, or before punctuation, isn't a linker.
		if (!rest && i + 2 >= segments.length) continue;
		if (rest && !/^[\p{L}\p{N}]/u.test(rest)) continue;
		const answer = s.text.trimEnd();
		const suffix = kind === 'noun' && /^\p{Lu}/u.test(answer) ? null : linkerSuffix(answer);
		if (kind === 'number' && /\d$/.test(answer)) {
			s.text = answer;
			tail.text = m[2] + rest;
		} else if (suffix) {
			s.text = answer + suffix;
			tail.text = m[2] + rest;
		} else {
			s.text = answer;
			tail.text = ` na${m[2]}${rest}`;
		}
	}
}

export { CATEGORIES };
