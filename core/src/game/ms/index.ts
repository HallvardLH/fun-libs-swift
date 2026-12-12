// Game rules for Malay stories: what a blank asks for, its hint and wand words, and the classifier (penjodoh bilangan) before a noun blank
// ("sebuah (Haiwan)" with "kucing" → "seekor kucing", "dua buah (Makanan)" with "satay" → "dua cucuk satay").
//
// Authors write "sebuah" or "buah" after a number before a noun blank; the game puts the noun's own classifier there, or the usual one of the
// blank's type for a noun it doesn't know (an animal it has never heard of is still "seekor"). Another classifier written there by hand is
// swapped the same way. A player who types the classifier themselves ("seekor kucing") keeps it, and the written "sebuah" goes.
import type { StorySegment } from '../lib';
import { bare, CATEGORIES, CLASSIFIER, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "benda" → "kata nama", "profesion" → "pekerjaan". Includes the Indonesian labels. */
const ALIASES: [RegExp, string][] = [
	[/^(sifat|adjektif|kata adjektif|kata sifat apa-apa)$/, 'kata sifat'],
	[/^(nama am|benda|barang|objek|sesuatu|kata benda)$/, 'kata nama'],
	[/^(kerja|verba|kata verba|perbuatan|aktiviti|tindakan)$/, 'kata kerja'],
	[/^(keterangan|adverba|kata adverba|cara)$/, 'kata keterangan'],
	[/^(nama (budak |anak )?(lelaki|laki-laki|jejaka)|lelaki|budak lelaki)$/, 'nama lelaki'],
	[/^(nama (budak |anak )?(perempuan|gadis|wanita)|perempuan|budak perempuan|gadis)$/, 'nama perempuan'],
	[/^(nama orang|nama panggilan|gelaran|orang|seseorang)$/, 'nama'],
	[/^(nama akhir|nama bapa|marga|nama keluarga orang)$/, 'nama keluarga'],
	[/^(lokasi|destinasi|tempat pelancongan)$/, 'tempat'],
	[/^(kota|bandar raya|pekan)$/, 'bandar'],
	[/^(bangsa)$/, 'negara'],
	[/^(binatang|hewan|satwa)$/, 'haiwan'],
	[/^(peliharaan|binatang peliharaan|haiwan kesayangan|hewan peliharaan)$/, 'haiwan peliharaan'],
	[/^(raksasa|hantu|makhluk ajaib|makhluk mitos|makhluk halus|makhluk dongeng)$/, 'makhluk khayalan'],
	[/^(juadah|hidangan|masakan|lauk|snek)$/, 'makanan'],
	[/^(kuih|kuih-muih|pencuci mulut|manisan|gula-gula|dessert)$/, 'makanan manis'],
	[/^(minum|air)$/, 'minuman'],
	[/^(buah-buahan)$/, 'buah'],
	[/^(sayuran|sayur-sayuran|sayur-mayur)$/, 'sayur'],
	[/^(emosi|perasaan hati|mood)$/, 'perasaan'],
	[/^(profesion|kerjaya|jawatan)$/, 'pekerjaan'],
	[/^(suara|kesan bunyi|bunyi-bunyian)$/, 'bunyi'],
	[/^(baju|busana)$/, 'pakaian'],
	[/^(nombor|angka|bilangan|nomor)$/, 'nombor'],
	[/^(wira|hero|wira super|superhero|pahlawan super)$/, 'adiwira'],
	[/^(wira negara|pahlawan|tokoh)$/, 'tokoh sejarah'],
	[/^(selebriti|artis|penyanyi|pelakon|atlet|bintang|influencer|youtuber)$/, 'orang terkenal'],
	[/^(anggota badan|anggota tubuh|bahagian tubuh|bagian tubuh)$/, 'bahagian badan'],
	[/^(alat muzik|alat musik|instrumen|instrumen muzik)$/, 'alat muzik'],
	[/^(kenderaan awam|pengangkutan|kendaraan)$/, 'kenderaan'],
	[/^(perabut|perkakas rumah)$/, 'perabot'],
	[/^(permainan|alat permainan)$/, 'mainan'],
	[/^(perkakas|peralatan)$/, 'alat'],
	[/^(ruang|ruangan|kamar)$/, 'bilik'],
	[/^(gedung)$/, 'bangunan'],
	[/^(olahraga|acara sukan)$/, 'sukan'],
	[/^(sakit)$/, 'penyakit'],
	[/^(keluarga|saudara|saudara-mara|anggota keluarga)$/, 'ahli keluarga'],
	[/^(masa|tempoh|jangka masa|lama waktu|lama masa)$/, 'tempoh masa'],
	[/^(nama hari)$/, 'hari'],
	[/^(nama bulan)$/, 'bulan'],
	[/^(film|wayang|tajuk filem)$/, 'filem'],
	[/^(tajuk lagu)$/, 'lagu'],
	[/^(rancangan televisyen|program tv|acara tv|siri tv|drama tv|kartun)$/, 'rancangan tv'],
	[/^(syarikat|brand|merek|cap)$/, 'jenama'],
	[/^(subjek|subjek sekolah|pelajaran)$/, 'mata pelajaran'],
	[/^(kata|sebarang perkataan)$/, 'perkataan'],
	[/^(perkataan lucu|perkataan kelakar|kata kelakar|kata pelik|perkataan pelik|kata rekaan|perkataan merepek)$/, 'kata lucu'],
	[/^(seruan terkejut|kata seru|jeritan|teriakan)$/, 'seruan'],
	[/^(tari|tari-tarian)$/, 'tarian'],
	[/^(kegemaran|minat)$/, 'hobi'],
];

/** English word types, for Malay stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'kata sifat',
	noun: 'kata nama',
	verb: 'kata kerja',
	adverb: 'kata keterangan',
	name: 'nama',
	person: 'nama',
	'boy name': 'nama lelaki',
	"boy's name": 'nama lelaki',
	'male name': 'nama lelaki',
	'girl name': 'nama perempuan',
	"girl's name": 'nama perempuan',
	'female name': 'nama perempuan',
	surname: 'nama keluarga',
	'last name': 'nama keluarga',
	'family name': 'nama keluarga',
	place: 'tempat',
	animal: 'haiwan',
	pet: 'haiwan peliharaan',
	bird: 'burung',
	fish: 'ikan',
	insect: 'serangga',
	bug: 'serangga',
	monster: 'makhluk khayalan',
	'mythical creature': 'makhluk khayalan',
	food: 'makanan',
	dessert: 'makanan manis',
	sweet: 'makanan manis',
	candy: 'makanan manis',
	drink: 'minuman',
	beverage: 'minuman',
	fruit: 'buah',
	vegetable: 'sayur',
	occupation: 'pekerjaan',
	job: 'pekerjaan',
	profession: 'pekerjaan',
	'article of clothing': 'pakaian',
	clothing: 'pakaian',
	'body part': 'bahagian badan',
	'part of the body': 'bahagian badan',
	instrument: 'alat muzik',
	'musical instrument': 'alat muzik',
	material: 'bahan',
	weather: 'cuaca',
	vehicle: 'kenderaan',
	furniture: 'perabot',
	toy: 'mainan',
	tool: 'alat',
	room: 'bilik',
	building: 'bangunan',
	sport: 'sukan',
	disease: 'penyakit',
	illness: 'penyakit',
	'family member': 'ahli keluarga',
	relative: 'ahli keluarga',
	number: 'nombor',
	color: 'warna',
	colour: 'warna',
	feeling: 'perasaan',
	emotion: 'perasaan',
	city: 'bandar',
	town: 'bandar',
	country: 'negara',
	sound: 'bunyi',
	exclamation: 'seruan',
	'silly word': 'kata lucu',
	superhero: 'adiwira',
	'historical figure': 'tokoh sejarah',
	celebrity: 'orang terkenal',
	'famous person': 'orang terkenal',
	'time span': 'tempoh masa',
	'length of time': 'tempoh masa',
	'day of the week': 'hari',
	weekday: 'hari',
	day: 'hari',
	month: 'bulan',
	planet: 'planet',
	movie: 'filem',
	film: 'filem',
	song: 'lagu',
	'tv show': 'rancangan tv',
	brand: 'jenama',
	company: 'jenama',
	'school subject': 'mata pelajaran',
	subject: 'mata pelajaran',
	letter: 'huruf',
	word: 'perkataan',
	dance: 'tarian',
	hobby: 'hobi',
};

// Words around a word type that don't change what is asked for: "Seekor haiwan", "Makanan kegemaran", "Jenis buah".
const FILLER = /^(seekor|sebuah|seorang|sebiji|sejenis|semacam|satu|suatu|jenis|macam|nama|the|a|an|your|same|random|another|any)\s+/;
const TRAILING = /\s+(kegemaran|kegemaranmu|kegemaran anda|kesukaan|kesukaanmu|pilihan|apa-apa|apa sahaja|lain|yang lain|lagi|yang lucu|yang pelik)$/;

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

/** "Haiwan jamak", "banyak haiwan", "haiwan-haiwan", "Animals": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (jamak|plural|banyak)$/) ?? t.match(/^(?:banyak|beberapa|para|sekumpulan|plural) (.+)$/);
	if (m) return m[1];
	const doubled = t.match(/^([a-z]+)-\1( .+)?$/);
	if (doubled) return doubled[1] + (doubled[2] ?? '');
	const english = t.replace(/ies$/, 'y').replace(/(ch|sh|x)es$/, '$1').replace(/s$/, '');
	return english !== t && ENGLISH[english] ? english : null;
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

/** Plural by doubling the first word: "kucing" → "kucing-kucing", "kapal terbang" → "kapal-kapal terbang"; "rama-rama" stays. */
export function pluralOf(noun: string): string {
	const [first, ...rest] = noun.split(' ');
	if (!first || first.includes('-')) return noun;
	return [`${first}-${first}`, ...rest].join(' ');
}

const shape = (entry: string, info: PromptInfo) => (info.plural ? pluralOf(bare(entry)) : bare(entry));

/** Help text for a blank: "Seekor haiwan: gajah, zirafah, harimau.", or for a plural one "Seekor haiwan. Bentuk jamak, seperti …". */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	if (!info.plural) return info.category.hint;
	const examples = info.category.words.slice(0, 3).map((w) => shape(w, info));
	return `${info.category.hint.replace(/:.*$/, '')}. Bentuk jamak, seperti ${examples.slice(0, -1).join(', ')} dan ${examples.at(-1)}.`;
}

/** A random wand word in the form the blank asks for. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(words[Math.floor(Math.random() * words.length)], info);
}

/** Classifiers the game swaps when written before a noun blank. Not "belah" or "kaki": "di sebelah (Tempat)" means "next to". */
const SWAPPABLE =
	'buah|ekor|orang|biji|butir|keping|batang|helai|cawan|gelas|pinggan|mangkuk|pasang|ketul|kuntum|pucuk|bilah|utas|tangkai|bungkus|cucuk|tongkol|ikat|kotak|botol|tin|potong|set|unit|papan|petak|gulung';
/** Every classifier, for answers typed with one ("seekor kucing"). */
const ALL = `${SWAPPABLE}|belah|kaki`;
const NUMBERS = '\\d+|dua|tiga|empat|lima|enam|tujuh|lapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|ribu|juta|seratus|seribu|sejuta|beberapa|berpuluh-puluh|beratus-ratus|beribu-ribu';
/** "sebuah ", "Seekor " before the blank. */
const SE = new RegExp(`(^|[^\\p{L}])([Ss])e(${SWAPPABLE})(\\s+)$`, 'u');
/** "dua buah " before the blank. */
const N = new RegExp(`(^|[^\\p{L}-])(${NUMBERS})(\\s+)(${SWAPPABLE})(\\s+)$`, 'iu');
/** " buah " between a number blank and the noun blank. */
const AFTER_NUMBER = new RegExp(`^(\\s+)(${SWAPPABLE})(\\s+)$`, 'u');
/** An answer that starts with its own classifier: "seekor kucing", "satu". */
const OWN = new RegExp(`^(se(${ALL})|satu)\\s`, 'iu');

/** The classifier of a noun: the whole answer, or the longest known noun it starts with ("kucing hitam" → "kucing"), reduplicated or not. */
export function classifierOf(answer: string): string | null {
	const words = answer.trim().toLowerCase().split(/\s+/);
	words[0] = words[0].replace(/^(.+)-\1$/, '$1');
	for (let i = words.length; i >= 1; i--) {
		const c = CLASSIFIER[words.slice(0, i).join(' ')];
		if (c) return c;
	}
	return null;
}

/** Makes the classifier before a noun answer fit it, in place: "sebuah (Haiwan)" with "kucing" → "seekor kucing". */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i++) {
		const s = segments[i];
		const lead = segments[i - 1];
		if (s.kind !== 'word' || lead?.kind !== 'text' || !answered[s.promptIndex]) continue;
		const info = infos[s.promptIndex];
		if (info?.category.kind !== 'noun') continue;
		const answer = s.text.trim();
		if (OWN.test(answer)) {
			// The player wrote the classifier: drop the story's own, keeping a capital at the start of a sentence.
			const m = lead.text.match(SE);
			if (m) {
				lead.text = lead.text.slice(0, lead.text.length - m[0].length + m[1].length);
				if (m[2] === 'S') s.text = s.text.charAt(0).toUpperCase() + s.text.slice(1);
			}
			continue;
		}
		// A noun the game doesn't know, of a type without a usual classifier: "sebuah" stays, and so does one the author chose.
		const classifier = classifierOf(answer) ?? info.category.classifier;
		if (!classifier) continue;
		// "(Nombor) buah (Haiwan)": the number is a blank of its own.
		const before = segments[i - 2];
		if (before?.kind === 'word' && infos[before.promptIndex]?.category === CATEGORIES.nombor) lead.text = lead.text.replace(AFTER_NUMBER, (_, a: string, _c: string, b: string) => `${a}${classifier}${b}`);
		lead.text = lead.text
			.replace(SE, (_, before: string, s0: string, _c: string, space: string) => `${before}${s0}e${classifier}${space}`)
			.replace(N, (_, before: string, n: string, a: string, _c: string, b: string) => `${before}${n}${a}${classifier}${b}`);
	}
}

export { CATEGORIES };
