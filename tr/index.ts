// Game rules for Turkish stories: what a blank asks for, its hint and wand words, and endings glued to a blank made to fit the answer
// ("(Yer)de" with "okul" → "okulda", "(Hayvan)ı" with "köpek" → "köpeği", "(Ad)e" with "Ali" → "Ali'ye", "(Fiil)e başladı" with
// "dans etmek" → "dans etmeye başladı").
//
// Authors glue the case and plural endings straight onto the blank in either harmony form ("(Yer)de" or "(Yer)da"), with or without an
// apostrophe after a name; the game picks the form for the answer.
import type { StorySegment } from '../lib';
import { attach, attachToVerb } from './inflect';
import { CATEGORIES, type Category } from './words';

/** Lowercase with the Turkish dotted and dotless i (İ → i, I → ı), without relying on the engine's locale support. */
const lower = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();

/** Ways of writing a word type, mapped to a category: "eşya" → "isim", "iş" → "meslek". */
const ALIASES: [RegExp, string][] = [
	[/^(sifat|niteleme sıfatı|tanımlayıcı kelime)$/, 'sıfat'],
	[/^(ad|isim)$/, 'isim'],
	[/^(eşya|nesne|şey|obje|cisim)$/, 'isim'],
	[/^(eylem|hareket|yapılacak şey)$/, 'fiil'],
	[/^(belirteç|nasıl)$/, 'zarf'],
	[/^(erkek ismi|oğlan adı|oğlan ismi|erkek)$/, 'erkek adı'],
	[/^(kız ismi|kadın adı|kadın ismi|kız|kadın)$/, 'kız adı'],
	[/^(kişi adı|insan adı|takma ad|lakap|bir isim)$/, 'ad'],
	[/^(soy ad|soyisim)$/, 'soyadı'],
	[/^(mekan|mekân|yer adı)$/, 'yer'],
	[/^(il|kent|şehir adı)$/, 'şehir'],
	[/^(memleket|ülke adı)$/, 'ülke'],
	[/^(evcil|ev hayvanı)$/, 'evcil hayvan'],
	[/^(canavar|masal yaratığı|yaratık)$/, 'hayali yaratık'],
	[/^(yiyecek|atıştırmalık)$/, 'yemek'],
	[/^(şeker|şekerleme)$/, 'tatlı'],
	[/^(içki|meşrubat)$/, 'içecek'],
	[/^(his|ruh hali)$/, 'duygu'],
	[/^(iş)$/, 'meslek'],
	[/^(gürültü|ses efekti|yansıma)$/, 'ses'],
	[/^(kıyafet|elbise)$/, 'giysi'],
	[/^(rakam|numara)$/, 'sayı'],
	[/^(kahraman|süper kahraman)$/, 'süperkahraman'],
	[/^(tarihi şahsiyet|tarihi kahraman|tarihten biri)$/, 'tarihi kişi'],
	[/^(şarkıcı|oyuncu|futbolcu|sporcu|ünlü biri|meşhur biri)$/, 'ünlü'],
	[/^(madde)$/, 'malzeme'],
	[/^(organ|vücut bölümü|beden parçası)$/, 'vücut parçası'],
	[/^(araç|ulaşım aracı|vasıta)$/, 'taşıt'],
	[/^(zaman|zaman dilimi|ne kadar)$/, 'süre'],
	[/^(şarkı adı)$/, 'şarkı'],
	[/^(film adı)$/, 'film'],
	[/^(dizi|program|çizgi film|televizyon programı)$/, 'tv programı'],
	[/^(şirket|firma)$/, 'marka'],
	[/^(okul dersi)$/, 'ders'],
	[/^(sözcük)$/, 'kelime'],
	[/^(saçma kelime|uydurma kelime|tuhaf kelime)$/, 'komik kelime'],
	[/^(nida|çığlık)$/, 'ünlem'],
	[/^(oyun havası|halk dansı)$/, 'dans'],
	[/^(uğraş)$/, 'hobi'],
	[/^(haftanın günü)$/, 'gün'],
	[/^(yıldız)$/, 'gezegen'],
	[/^(haşere)$/, 'böcek'],
	[/^(yapı)$/, 'bina'],
	[/^(oyun)$/, 'spor'],
	[/^(rahatsızlık)$/, 'hastalık'],
	[/^(aile üyesi|aileden biri)$/, 'akraba'],
	[/^(müzik aleti|enstrüman)$/, 'çalgı'],
	[/^(eşya parçası)$/, 'mobilya'],
];

/** English word types, for Turkish stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'sıfat',
	noun: 'isim',
	verb: 'fiil',
	adverb: 'zarf',
	name: 'ad',
	'boy name': 'erkek adı',
	'girl name': 'kız adı',
	'last name': 'soyadı',
	place: 'yer',
	animal: 'hayvan',
	food: 'yemek',
	number: 'sayı',
	color: 'renk',
	colour: 'renk',
	'body part': 'vücut parçası',
	city: 'şehir',
	country: 'ülke',
	feeling: 'duygu',
	emotion: 'duygu',
	occupation: 'meslek',
	job: 'meslek',
	sound: 'ses',
	'article of clothing': 'giysi',
	clothing: 'giysi',
	weather: 'hava',
	superhero: 'süperkahraman',
	'historical figure': 'tarihi kişi',
	celebrity: 'ünlü',
	fruit: 'meyve',
	vegetable: 'sebze',
	vehicle: 'taşıt',
	exclamation: 'ünlem',
	beverage: 'içecek',
	drink: 'içecek',
	insect: 'böcek',
	room: 'oda',
	building: 'bina',
	furniture: 'mobilya',
	toy: 'oyuncak',
	tool: 'alet',
	bird: 'kuş',
	fish: 'balık',
	pet: 'evcil hayvan',
	monster: 'hayali yaratık',
	sport: 'spor',
	disease: 'hastalık',
	dessert: 'tatlı',
	candy: 'tatlı',
	movie: 'film',
	song: 'şarkı',
	'tv show': 'tv programı',
	planet: 'gezegen',
	month: 'ay',
	letter: 'harf',
	word: 'kelime',
	'silly word': 'komik kelime',
	instrument: 'çalgı',
	material: 'malzeme',
};

// Words around a word type that don't change what is asked for: "Bir hayvan", "En sevdiğin yemek", "Başka bir isim".
const FILLER = /^(bir|en sevdiğin|sevdiğin|favori|herhangi bir|başka bir|başka|aynı|the|a|an|your|same|random|another)\s+/;
const TRAILING = /\s+(adı|ismi|türü|çeşidi)$/;

interface PromptInfo {
	category: Category;
	plural: boolean;
}

function tidy(prompt: string): string {
	let t = lower(prompt.normalize('NFC'))
		.replace(/\//g, ' ')
		.replace(/[0-9()[\]{}"“”#:!?.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		if (CATEGORIES[t] || ENGLISH[t]) break;
		t = t.replace(FILLER, '');
		const trimmed = t.replace(TRAILING, '');
		if (trimmed && !CATEGORIES[t]) t = trimmed;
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

/** "Hayvanlar", "hayvan (çoğul)", "çoğul hayvan": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (çoğul|plural)$/) ?? t.match(/^(?:çoğul|plural|birkaç|bir sürü) (.+)$/);
	if (m) return m[1];
	const lar = t.match(/^(.+?)(ler|lar)$/);
	return lar && keyFor(lar[1]) ? lar[1] : null;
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

/** The plural of a noun: "kedi" → "kediler", "kitap" → "kitaplar"; only the last word of a compound takes it. */
export function pluralOf(noun: string): string {
	return attach(noun, 'ler', false)?.answer ?? noun;
}

const shape = (word: string, info: PromptInfo) => (info.plural ? pluralOf(word) : word);

/** Help text for a blank: "Bir hayvan: fil, zürafa, kirpi.", or for a plural one "Bir hayvan. Çoğul olarak, örneğin …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. Çoğul olarak, örneğin ${examples.slice(0, -1).join(', ')} ve ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/**
 * Makes the endings glued to the answers fit them, in place: "(Yer)de" with "okul" → "okulda", "(Hayvan)ı" with "köpek" → "köpeği",
 * "(Ad)e" with "Ali" → "Ali'ye", "(Şehir)'den" with "İzmir" → "İzmir'den", "(Fiil)e başladı" with "dans etmek" → "dans etmeye başladı".
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		const next = segments[i + 1];
		if (s.kind !== 'word' || !answered[s.promptIndex] || next?.kind !== 'text') continue;
		const kind = infos[s.promptIndex]?.category.kind;
		if (!/^['’]?[a-zçğıöşü]/i.test(next.text)) continue;
		const fitted = kind === 'verb' ? attachToVerb(s.text, next.text) : attach(s.text, next.text, kind === 'proper');
		if (!fitted) continue;
		s.text = fitted.answer;
		next.text = fitted.after;
	}
}

export { CATEGORIES };
