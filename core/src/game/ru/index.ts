// Game rules for Russian stories: what a blank asks for, its hint and wand words, and declining the answers into the case the sentence needs.
// Players type nouns and adjectives in the nominative; the game declines them ("в (Место)" with "школа" → "в школе", "с (Животное)" with
// "кот" → "с котом", "(Прилагательное) (Животное)" after "о" with "большой", "собака" → "о большой собаке").
//
// The case comes from the preposition right before the blank (в/на/о/при: prepositional, с/под/над/перед/между/за: instrumental, к/по: dative,
// без/для/до/из/от/у/после…: genitive, про/через: accusative), or from a marker the author writes right before it, which isn't shown:
// {и} nominative, {р} genitive, {д} dative, {в} accusative ("съел {в}(Еда)"), {т} instrumental, {п} prepositional.
import type { StorySegment } from '../lib';
import { declineAdjective, declineNoun, genderOf, isAdjective, looksPlural, MASCULINE_A, pluralOf, PLURAL_ONLY, type Case, type NounForm } from './inflect';
import { CATEGORIES, type Category } from './words';

const fold = (s: string) => s.toLowerCase().replace(/ё/g, 'е');
const FOLDED: Record<string, Category & { key: string }> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), { ...c, key: k }]));

/** Ways of writing a word type, mapped to a category (folded): "вещь" → "существительное", "работа" → "профессия". */
const ALIASES: [RegExp, string][] = [
	[/^(прил|прилагат|описание|какой|какая|какое)$/, 'прилагательное'],
	[/^(сущ|предмет|вещь|вещица|штука|объект|что-нибудь)$/, 'существительное'],
	[/^(действие|инфинитив|что делать)$/, 'глагол'],
	[/^(как|нареч)$/, 'наречие'],
	[/^(имя мальчика|имя мужчины|мальчик|мужчина|мужское)$/, 'мужское имя'],
	[/^(имя девочки|имя женщины|девочка|женщина|женское)$/, 'женское имя'],
	[/^(кличка|прозвище|имя человека)$/, 'имя'],
	[/^(локация|место действия)$/, 'место'],
	[/^(населенный пункт)$/, 'город'],
	[/^(государство)$/, 'страна'],
	[/^(зверь|зверек|зверюшка)$/, 'животное'],
	[/^(питомец)$/, 'домашнее животное'],
	[/^(чудовище|монстр|мифическое существо|нечисть|существо)$/, 'сказочное существо'],
	[/^(блюдо|продукт|кушанье|еда и напитки)$/, 'еда'],
	[/^(десерт|сладкое|конфеты)$/, 'сладость'],
	[/^(питье)$/, 'напиток'],
	[/^(эмоция|настроение)$/, 'чувство'],
	[/^(работа|занятие)$/, 'профессия'],
	[/^(звукоподражание)$/, 'звук'],
	[/^(предмет одежды|вещь из одежды)$/, 'одежда'],
	[/^(цифра|количество)$/, 'число'],
	[/^(герой)$/, 'супергерой'],
	[/^(исторический персонаж|историческое лицо)$/, 'историческая личность'],
	[/^(звезда|певец|певица|актер|актриса|спортсмен|блогер|известный человек)$/, 'знаменитость'],
	[/^(часть тела человека|орган)$/, 'часть тела'],
	[/^(транспортное средство|машина)$/, 'транспорт'],
	[/^(время|срок|длительность)$/, 'промежуток времени'],
	[/^(название песни)$/, 'песня'],
	[/^(кино|кинофильм|мультфильм|мультик)$/, 'фильм'],
	[/^(передача|сериал|тв-шоу)$/, 'телепередача'],
	[/^(компания|марка)$/, 'бренд'],
	[/^(предмет в школе|урок)$/, 'школьный предмет'],
	[/^(выдуманное слово|странное слово|глупое слово)$/, 'смешное слово'],
	[/^(междометие|возглас)$/, 'восклицание'],
	[/^(пляска)$/, 'танец'],
	[/^(увлечение)$/, 'хобби'],
	[/^(жук|букашка)$/, 'насекомое'],
	[/^(постройка|дом)$/, 'здание'],
	[/^(спорт|игра)$/, 'вид спорта'],
	[/^(хворь)$/, 'болезнь'],
	[/^(член семьи)$/, 'родственник'],
	[/^(ягода)$/, 'фрукт'],
	[/^(инструмент музыкальный)$/, 'музыкальный инструмент'],
];

/** English word types, for Russian stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'прилагательное',
	noun: 'существительное',
	verb: 'глагол',
	adverb: 'наречие',
	name: 'имя',
	'boy name': 'мужское имя',
	'girl name': 'женское имя',
	'last name': 'фамилия',
	place: 'место',
	animal: 'животное',
	food: 'еда',
	number: 'число',
	color: 'цвет',
	colour: 'цвет',
	'body part': 'часть тела',
	city: 'город',
	country: 'страна',
	feeling: 'чувство',
	emotion: 'чувство',
	occupation: 'профессия',
	job: 'профессия',
	sound: 'звук',
	'article of clothing': 'одежда',
	clothing: 'одежда',
	weather: 'погода',
	superhero: 'супергерой',
	'historical figure': 'историческая личность',
	celebrity: 'знаменитость',
	fruit: 'фрукт',
	vegetable: 'овощ',
	vehicle: 'транспорт',
	exclamation: 'восклицание',
	beverage: 'напиток',
	drink: 'напиток',
	insect: 'насекомое',
	room: 'комната',
	building: 'здание',
	furniture: 'мебель',
	toy: 'игрушка',
	tool: 'инструмент',
	bird: 'птица',
	fish: 'рыба',
	pet: 'домашнее животное',
	monster: 'сказочное существо',
	sport: 'вид спорта',
	disease: 'болезнь',
	dessert: 'сладость',
	candy: 'сладость',
	movie: 'фильм',
	song: 'песня',
	'tv show': 'телепередача',
	planet: 'планета',
	month: 'месяц',
	letter: 'буква',
	word: 'слово',
	'silly word': 'смешное слово',
	instrument: 'музыкальный инструмент',
	material: 'материал',
};

/** Plural word types written as a plural noun, mapped to their singular. */
const PLURAL_LABELS: Record<string, string> = { животные: 'животное', предметы: 'существительное', существительные: 'существительное', птицы: 'птица', рыбы: 'рыба', насекомые: 'насекомое', фрукты: 'фрукт', овощи: 'овощ', сладости: 'сладость', игрушки: 'игрушка', инструменты: 'инструмент', профессии: 'профессия', родственники: 'родственник', места: 'место', здания: 'здание' };

// Words around a word type that don't change what is asked for: "Какое-нибудь животное", "Твоя любимая еда", "Ещё одно имя".
const FILLER = /^(какое-нибудь|какой-нибудь|какая-нибудь|любое|любой|любая|твое|твой|твоя|любимое|любимый|любимая|еще одно|еще один|еще одна|еще|другое|другой|другая|одно|один|одна|the|a|an|your|same|random|another)\s+/;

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
		t = t.replace(FILLER, '');
	}
	return t;
}

function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	const english = ENGLISH[t] && fold(ENGLISH[t]);
	return english && FOLDED[english] ? english : null;
}

/** "Животное во мн ч", "животные во множественном числе", "Животные": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (во )?(мн ч|мн|множественное число|множественном числе|plural)$/) ?? t.match(/^(?:plural|много|несколько) (.+)$/);
	if (m) return PLURAL_LABELS[m[1]] ?? m[1];
	return PLURAL_LABELS[t] ?? null;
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
	return { category: FOLDED[key], plural: plural && FOLDED[key].kind === 'noun' };
}

const shape = (word: string, info: PromptInfo) => (info.plural && !PLURAL_ONLY.has(word) ? pluralOf(word) : word);

/** Help text for a blank: "Животное: слон, жираф, ёжик.", or for a plural one "Животное. Во множественном числе, например …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. Во множественном числе, например ${examples.slice(0, -1).join(', ')} и ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/** Hidden case markers written right before a blank. */
const MARKER = /\{([ирдвтп])\}/g;
const MARKER_CASE: Record<string, Case> = { и: 'nom', р: 'gen', д: 'dat', в: 'acc', т: 'ins', п: 'pre' };
const PREPOSITION_CASE: [RegExp, Case][] = [
	[/^(без|для|до|из|из-за|из-под|от|у|около|после|возле|кроме|вместо|среди|против|мимо|вокруг|напротив|вдоль|ради|внутри|позади|посреди|вроде|насчет|насчёт|ото|изо)$/, 'gen'],
	[/^(к|ко|по|благодаря|навстречу|вопреки)$/, 'dat'],
	[/^(про|через|сквозь)$/, 'acc'],
	[/^(с|со|над|надо|под|подо|перед|передо|между|за)$/, 'ins'],
	[/^(о|об|обо|при|в|во|на)$/, 'pre'],
];

/** The case for a blank, from a marker or the preposition right before it; the text with the marker taken out. */
function caseBefore(text: string): { case: Case; locative: boolean; text: string } {
	const marker = text.match(/\{([ирдвтп])\}\s*$/);
	if (marker) return { case: MARKER_CASE[marker[1]], locative: false, text: text.replace(/\{[ирдвтп]\}\s*$/, '').replace(MARKER, '') };
	const clean = text.replace(MARKER, '');
	const word = clean.match(/([а-яё-]+)\s+$/i)?.[1]?.toLowerCase();
	const found = word ? PREPOSITION_CASE.find(([re]) => re.test(word))?.[1] : undefined;
	return { case: found ?? 'nom', locative: !!word && /^(в|во|на)$/.test(word), text: clean };
}

/** Places that take "на" rather than "в": "на пляже", "на стадионе", "на даче". */
const NA_PLACES = new Set('пляж, стадион, каток, рынок, почта, вокзал, остров, дача, кухня, улица, площадь, концерт, луна, балкон, чердак, завод, фабрика, север, юг, запад, восток, урок, работа, свадьба, экзамен, выставка, станция, остановка, кавказ, урал, камчатка, аляска, кладбище, болото, поляна, крыша, этаж, сцена, ярмарка, корабль, пикник, футбол, хоккей, лекция, площадка, детская площадка, автобусная остановка'
	.split(', '));

/** "о (Животное)" with "осёл" → "об осле"; "с (Предмет)" with "стул" → "со стулом"; "в (Место)" with "пляж" → "на пляже", with "Владивосток" → "во Владивостоке". */
function fixPreposition(text: string, answer: string, c: Case): string {
	const a = answer.trim().toLowerCase();
	const place = a.replace(/^.*\s/, '');
	const na = (c === 'pre' || c === 'acc') && (NA_PLACES.has(a) || NA_PLACES.has(place));
	return text
		.replace(/(^|[^а-яё])([Вв])(\s+)$/u, (m, before: string, v: string, space: string) => (na ? `${before}${v === 'В' ? 'Н' : 'н'}а${space}` : /^[вф][^аеёиоуыэюя]/.test(a) ? `${before}${v}о${space}` : m))
		.replace(/(^|[^а-яё])([Оо])(\s+)$/u, (m, before: string, o: string, space: string) => (/^[аоуэи]/.test(a) ? `${before}${o}б${space}` : m))
		.replace(/(^|[^а-яё])([Сс])(\s+)$/u, (m, before: string, c: string, space: string) => (/^[сзшжщ][^аеёиоуыэюя]/.test(a) ? `${before}${c}о${space}` : m));
}

/**
 * Declines the answers into the cases the story needs, in place:
 * - "в (Место)" with "школа" → "в школе"; "увидел {в}(Животное)" with "кошка" → "увидел кошку"; "с (Животное)" with "ёжик" → "с ёжиком".
 * - "(Прилагательное) (Животное)" agree: "о (Прилагательное) (Животное)" with "большой", "собака" → "о большой собаке".
 * - "(Животное) — очень (Прилагательное)" with "кошка", "толстый" → "кошка — очень толстая".
 * - The {в}-style markers never show.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const infoAt = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (info: PromptInfo | null | undefined) => info?.category.kind === 'noun';
	const formOf = (i: number): NounForm | null => {
		const info = infoAt(i);
		if (!info || !isNoun(info)) return null;
		const last = segments[i].text.trim().split(/\s+/).at(-1) ?? '';
		const key = info.category.key;
		const named = key === 'мужское имя' ? 'm' : key === 'женское имя' ? 'f' : null;
		const gender = named ?? (MASCULINE_A.has(last.toLowerCase()) ? 'm' : genderOf(last));
		return { gender, plural: info.plural || looksPlural(last), animate: !!info.category.animate };
	};
	const cases: (Case | null)[] = segments.map(() => null);
	// After в/на the prepositional is a place, where some nouns end in -у ("на шкафу", "в лесу").
	const locatives: boolean[] = segments.map(() => false);

	// Cases from markers and prepositions, before anything changes the text.
	for (let i = 1; i < segments.length; i += 2) {
		let j = i - 1;
		// Adjective blanks before a noun share its case; the case comes from the text before the first of them.
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') j -= 2;
		// An adjective right before a noun blank takes the noun's case: leave the marker before it for the noun.
		const beforeNoun = infoAt(i)?.category.kind === 'adjective' && /^\s+$/.test(segments[i + 1]?.text ?? 'x') && (infoAt(i + 2)?.category.kind === 'noun' || infoAt(i + 2)?.category.kind === 'adjective');
		if (!infoAt(i) || beforeNoun || segments[j]?.kind !== 'text') continue;
		const { case: c, locative, text } = caseBefore(segments[j].text);
		segments[j].text = text;
		cases[i] = c;
		locatives[i] = locative;
	}
	for (const s of segments) if (s.kind === 'text') s.text = s.text.replace(MARKER, '');

	for (let i = 1; i < segments.length; i += 2) {
		const form = formOf(i);
		if (!form) continue;
		const c = cases[i] ?? 'nom';
		const answer = segments[i].text;
		segments[i].text = declineNoun(answer, c, form, locatives[i]);
		let j = i - 1;
		while (j >= 2 && /^\s+$/.test(segments[j].text) && infoAt(j - 1)?.category.kind === 'adjective') {
			segments[j - 1].text = segments[j - 1].text.replace(/[а-яё]+$/i, (w) => (isAdjective(w) ? declineAdjective(w, c, form) : w));
			j -= 2;
		}
		if (segments[j]?.kind === 'text' && c !== 'nom') segments[j].text = fixPreposition(segments[j].text, j === i - 1 ? answer : segments[j + 1].text, c);
	}

	// A predicative adjective after its subject: "(Животное) — очень (Прилагательное)".
	for (let i = 3; i < segments.length; i += 2) {
		if (infoAt(i)?.category.kind !== 'adjective') continue;
		if (/^\s+$/.test(segments[i + 1]?.text ?? 'x') && isNoun(infoAt(i + 2))) continue;
		if (!/^\s+(?:—\s+)?(?:(?:очень|такой|такая|такое|такие|совсем|ужасно|невероятно|страшно|жутко|просто)\s+)*$/.test(segments[i - 1].text)) continue;
		if (!/—/.test(segments[i - 1].text)) continue;
		const subject = formOf(i - 2);
		if (subject && (cases[i - 2] ?? 'nom') === 'nom') segments[i].text = segments[i].text.replace(/[а-яё]+$/i, (w) => (isAdjective(w) ? declineAdjective(w, 'nom', subject) : w));
	}
}

/** Takes the hidden case markers out of story text that is shown without the answers, like card previews. */
export const clean = (text: string) => text.replace(MARKER, '');

export { CATEGORIES };
