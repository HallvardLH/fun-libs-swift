// Game rules for Indonesian stories: what a blank asks for, its hint and wand words, and the classifier before a noun blank
// ("sebuah (Hewan)" with "kucing" → "seekor kucing", "dua buah (Pekerjaan)" with "dokter" → "dua orang dokter").
//
// Authors write "sebuah" or "buah" after a number before a noun blank; the game puts the noun's own classifier there when it knows it.
import type { StorySegment } from '../lib';
import { bare, CATEGORIES, CLASSIFIER, type Category } from './words';

/** Ways of writing a word type, mapped to a category: "benda" → "kata benda", "profesi" → "pekerjaan". */
const ALIASES: [RegExp, string][] = [
	[/^(sifat|adjektiva|kata sifat apa saja)$/, 'kata sifat'],
	[/^(benda|nomina|barang|objek|sesuatu)$/, 'kata benda'],
	[/^(kerja|verba|kegiatan|aktivitas|tindakan)$/, 'kata kerja'],
	[/^(keterangan|adverbia|cara)$/, 'kata keterangan'],
	[/^(nama (anak )?(laki-laki|cowok|pria|lelaki)|laki-laki|cowok|pria)$/, 'nama laki-laki'],
	[/^(nama (anak )?(perempuan|cewek|wanita)|perempuan|cewek|wanita)$/, 'nama perempuan'],
	[/^(nama orang|nama panggilan|julukan|nama seseorang)$/, 'nama'],
	[/^(lokasi|tempat wisata)$/, 'tempat'],
	[/^(nama kota|kota besar)$/, 'kota'],
	[/^(nama negara|bangsa)$/, 'negara'],
	[/^(binatang|satwa)$/, 'hewan'],
	[/^(peliharaan|binatang peliharaan)$/, 'hewan peliharaan'],
	[/^(monster|makhluk gaib|makhluk ajaib|makhluk halus|setan)$/, 'makhluk khayalan'],
	[/^(masakan|hidangan|jajanan|camilan|lauk)$/, 'makanan'],
	[/^(kue|dessert|pencuci mulut|manisan|permen|jajanan manis)$/, 'makanan manis'],
	[/^(minum|minuman dingin)$/, 'minuman'],
	[/^(emosi|suasana hati|mood)$/, 'perasaan'],
	[/^(profesi|pekerjaan seseorang|kerjaan)$/, 'pekerjaan'],
	[/^(bunyi|efek suara|tiruan bunyi)$/, 'suara'],
	[/^(baju|busana)$/, 'pakaian'],
	[/^(bilangan|nomor)$/, 'angka'],
	[/^(superhero|jagoan|pahlawan)$/, 'pahlawan super'],
	[/^(pahlawan nasional|tokoh bersejarah)$/, 'tokoh sejarah'],
	[/^(artis|selebritas|seleb|penyanyi|aktor|aktris|atlet|influencer|youtuber)$/, 'orang terkenal'],
	[/^(material)$/, 'bahan'],
	[/^(anggota tubuh|organ tubuh)$/, 'bagian tubuh'],
	[/^(alat transportasi|transportasi)$/, 'kendaraan'],
	[/^(waktu|durasi|jangka waktu)$/, 'lama waktu'],
	[/^(judul lagu)$/, 'lagu'],
	[/^(judul film)$/, 'film'],
	[/^(acara televisi|sinetron|program tv|kartun)$/, 'acara tv'],
	[/^(perusahaan|brand)$/, 'merek'],
	[/^(pelajaran|pelajaran sekolah)$/, 'mata pelajaran'],
	[/^(kata konyol|kata aneh|kata karangan|kata ngawur)$/, 'kata lucu'],
	[/^(seruan kaget|kata seru|teriakan)$/, 'seruan'],
	[/^(tari|joget)$/, 'tarian'],
	[/^(kegemaran|kesukaan)$/, 'hobi'],
	[/^(nama hari)$/, 'hari'],
	[/^(nama bulan)$/, 'bulan'],
	[/^(serangga kecil)$/, 'serangga'],
	[/^(gedung)$/, 'bangunan'],
	[/^(permainan|cabang olahraga)$/, 'olahraga'],
	[/^(sakit)$/, 'penyakit'],
	[/^(keluarga|kerabat|saudara)$/, 'anggota keluarga'],
	[/^(buah-buahan)$/, 'buah'],
	[/^(sayur)$/, 'sayuran'],
	[/^(instrumen|instrumen musik)$/, 'alat musik'],
	[/^(perkakas)$/, 'alat'],
	[/^(ruang|kamar)$/, 'ruangan'],
	[/^(mebel|furnitur)$/, 'perabot'],
];

/** English word types, for Indonesian stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'kata sifat',
	noun: 'kata benda',
	verb: 'kata kerja',
	adverb: 'kata keterangan',
	name: 'nama',
	'boy name': 'nama laki-laki',
	'girl name': 'nama perempuan',
	place: 'tempat',
	animal: 'hewan',
	food: 'makanan',
	number: 'angka',
	color: 'warna',
	colour: 'warna',
	'body part': 'bagian tubuh',
	city: 'kota',
	country: 'negara',
	feeling: 'perasaan',
	emotion: 'perasaan',
	occupation: 'pekerjaan',
	job: 'pekerjaan',
	sound: 'suara',
	'article of clothing': 'pakaian',
	clothing: 'pakaian',
	weather: 'cuaca',
	superhero: 'pahlawan super',
	'historical figure': 'tokoh sejarah',
	celebrity: 'orang terkenal',
	fruit: 'buah',
	vegetable: 'sayuran',
	vehicle: 'kendaraan',
	exclamation: 'seruan',
	beverage: 'minuman',
	drink: 'minuman',
	insect: 'serangga',
	room: 'ruangan',
	building: 'bangunan',
	furniture: 'perabot',
	toy: 'mainan',
	tool: 'alat',
	bird: 'burung',
	fish: 'ikan',
	pet: 'hewan peliharaan',
	monster: 'makhluk khayalan',
	sport: 'olahraga',
	disease: 'penyakit',
	dessert: 'makanan manis',
	candy: 'makanan manis',
	movie: 'film',
	song: 'lagu',
	'tv show': 'acara tv',
	planet: 'planet',
	month: 'bulan',
	letter: 'huruf',
	word: 'kata',
	'silly word': 'kata lucu',
	instrument: 'alat musik',
	material: 'bahan',
};

// Words around a word type that don't change what is asked for: "Seekor hewan", "Makanan favoritmu", "Jenis buah".
const FILLER = /^(seekor|sebuah|seorang|satu|suatu|jenis|macam|sejenis|semacam|nama|the|a|an|your|same|random|another)\s+/;
const TRAILING = /\s+(favorit|favoritmu|favoritku|kesukaanmu|kesukaan|apa saja|lain|lainnya|yang lucu|yang aneh|lagi)$/;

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

/** "Hewan jamak", "banyak hewan", "hewan-hewan": the base word type when the label asks for more than one. */
function parsePlural(t: string): string | null {
	const m = t.match(/^(.+?) (jamak|plural|banyak)$/) ?? t.match(/^(?:banyak|beberapa|para|plural) (.+)$/);
	if (m) return m[1];
	const doubled = t.match(/^([a-z]+)-\1( .+)?$/);
	return doubled ? doubled[1] + (doubled[2] ?? '') : null;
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

/** Plural by doubling the first word: "kucing" → "kucing-kucing", "burung beo" → "burung-burung beo"; "kupu-kupu" stays. */
export function pluralOf(noun: string): string {
	const [first, ...rest] = noun.split(' ');
	if (first.includes('-')) return noun;
	return [`${first}-${first}`, ...rest].join(' ');
}

const shape = (entry: string, info: PromptInfo) => (info.plural ? pluralOf(bare(entry)) : bare(entry));

/** Help text for a blank: "Seekor hewan: gajah, jerapah, komodo.", or for a plural one "Seekor hewan. Bentuk jamak, seperti …". */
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

const NUMBERS = '\\d+|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|seratus|seribu|beberapa|banyak|ribuan|ratusan|puluhan';
/** "sebuah ", "Sebuah " before the blank. */
const SE_BUAH = /(^|[^\p{L}])([Ss])ebuah(\s+)$/u;
/** "dua buah " before the blank. */
const N_BUAH = new RegExp(`(^|[^\\p{L}])(${NUMBERS})(\\s+)buah(\\s+)$`, 'iu');

/** The classifier for an answer: the whole answer, or the longest known noun it ends with ("kucing hitam" → "kucing"). */
function classifierOf(answer: string): string | null {
	const words = answer.trim().toLowerCase().split(/\s+/);
	for (let i = words.length; i >= 1; i--) {
		const c = CLASSIFIER[words.slice(0, i).join(' ')];
		if (c) return c;
	}
	return null;
}

/** Makes the classifier before a noun answer fit it, in place: "sebuah (Hewan)" with "kucing" → "seekor kucing". */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	for (let i = 1; i < segments.length; i += 2) {
		const s = segments[i];
		if (s.kind !== 'word' || !answered[s.promptIndex] || infos[s.promptIndex]?.category.kind !== 'noun') continue;
		const lead = segments[i - 1];
		if (lead?.kind !== 'text') continue;
		const classifier = classifierOf(s.text);
		if (!classifier || classifier === 'buah') continue;
		lead.text = lead.text
			.replace(SE_BUAH, (_, before: string, s0: string, space: string) => `${before}${s0}e${classifier}${space}`)
			.replace(N_BUAH, (_, before: string, n: string, a: string, b: string) => `${before}${n}${a}${classifier}${b}`);
	}
}

export { CATEGORIES };
