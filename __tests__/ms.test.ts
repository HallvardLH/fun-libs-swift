import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { classifierOf, pluralOf } from '../ms';
import { CATEGORIES, CLASSIFIER } from '../ms/words';

const msLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'ms' });
const story = (text: string, ...answers: string[]) => storyText(msLib(text), answers);
const hint = (label: string) => getPromptDescription(label, 'ms');

describe('Malay blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(hint(label)).toBe(category.hint);
			expect(category.hint).toMatch(/^[^:]+(: .+)?\.$|!$/);
			expect(category.words.length).toBeGreaterThanOrEqual(7);
			expect(new Set(category.words.map((w) => w.toLowerCase())).size).toBe(category.words.length);
			const word = getPromptFill(label, 'ms');
			expect(word).not.toBe('');
			expect(word).not.toContain(':');
		}
	});

	it('knows the editor chips', () => {
		for (const label of ['Kata Sifat', 'Kata Nama', 'Nama', 'Kata Kerja', 'Tempat', 'Haiwan', 'Nombor']) expect(hint(label)).toBe(CATEGORIES[label.toLowerCase()].hint);
	});

	it('gives every noun wand word a classifier', () => {
		for (const category of Object.values(CATEGORIES)) {
			if (category.kind !== 'noun') continue;
			for (const word of category.words) expect(word).toMatch(/^[^:]+:[a-z]+$/);
		}
		expect(CLASSIFIER.kucing).toBe('ekor');
		expect(CLASSIFIER['anak kucing']).toBe('ekor');
		expect(CLASSIFIER['orang utan']).toBe('ekor');
		expect(CLASSIFIER.doktor).toBe('orang');
	});

	it('understands other ways of writing a word type', () => {
		expect(hint('Haiwan 1')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('(Haiwan 2)')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('Seekor haiwan')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('Makanan kegemaran')).toBe(CATEGORIES.makanan.hint);
		expect(hint('Binatang')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('Benda')).toBe(CATEGORIES['kata nama'].hint);
		expect(hint('Nama Perempuan')).toBe(CATEGORIES['nama perempuan'].hint);
		expect(hint('Nama budak lelaki')).toBe(CATEGORIES['nama lelaki'].hint);
		expect(hint('Profesion')).toBe(CATEGORIES.pekerjaan.hint);
		expect(hint('Kuih')).toBe(CATEGORIES['makanan manis'].hint);
		expect(hint('Selebriti')).toBe(CATEGORIES['orang terkenal'].hint);
		expect(hint('Nama bandar')).toBe(CATEGORIES.bandar.hint);
		expect(hint('Xyzzy')).toBe('');
		expect(hint('')).toBe('');
	});

	it('reads Indonesian labels as their Malay word types', () => {
		expect(hint('Hewan')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('Kata benda')).toBe(CATEGORIES['kata nama'].hint);
		expect(hint('Angka')).toBe(CATEGORIES.nombor.hint);
		expect(hint('Kota')).toBe(CATEGORIES.bandar.hint);
		expect(hint('Olahraga')).toBe(CATEGORIES.sukan.hint);
	});

	it('reads English labels', () => {
		expect(hint('Animal')).toBe(CATEGORIES.haiwan.hint);
		expect(hint('Adjective')).toBe(CATEGORIES['kata sifat'].hint);
		expect(hint('Noun')).toBe(CATEGORIES['kata nama'].hint);
		expect(hint('Verb')).toBe(CATEGORIES['kata kerja'].hint);
		expect(hint('Number')).toBe(CATEGORIES.nombor.hint);
		expect(hint('Silly Word')).toBe(CATEGORIES['kata lucu'].hint);
		expect(hint('TV Show')).toBe(CATEGORIES['rancangan tv'].hint);
		expect(hint('Your favourite food')).toBe(CATEGORIES.makanan.hint);
		expect(hint('Past tense verb')).toBe(CATEGORIES['kata kerja'].hint);
		expect(hint('Plural noun')).toContain('Bentuk jamak');
		expect(hint('Animals')).toContain('Bentuk jamak');
		expect(hint('Body parts')).toContain('Bentuk jamak');
	});

	it('doubles the first word for plural blanks', () => {
		expect(pluralOf('kucing')).toBe('kucing-kucing');
		expect(pluralOf('kapal terbang')).toBe('kapal-kapal terbang');
		expect(pluralOf('burung kakak tua')).toBe('burung-burung kakak tua');
		expect(pluralOf('rama-rama')).toBe('rama-rama');
		expect(pluralOf('')).toBe('');
		expect(hint('Haiwan Jamak')).toBe('Seekor haiwan. Bentuk jamak, seperti gajah-gajah, zirafah-zirafah dan harimau-harimau.');
		expect(getPromptFill('Kata Nama Jamak', 'ms')).toMatch(/-/);
		expect(hint('Haiwan-haiwan')).toContain('Bentuk jamak');
		expect(hint('Banyak haiwan')).toContain('Bentuk jamak');
		expect(hint('Rama-rama')).toBe('');
		// Only nouns have plurals.
		expect(hint('Kata Sifat jamak')).toBe(CATEGORIES['kata sifat'].hint);
	});

	it('finds the classifier of an answer', () => {
		expect(classifierOf('kucing')).toBe('ekor');
		expect(classifierOf('Kucing Hitam')).toBe('ekor');
		expect(classifierOf('kucing-kucing')).toBe('ekor');
		expect(classifierOf('kapal-kapal terbang')).toBe('buah');
		expect(classifierOf('anak kucing comel')).toBe('ekor');
		expect(classifierOf('anak lelaki')).toBe('orang');
		expect(classifierOf('ikan apa-apa')).toBe('ekor');
		expect(classifierOf('xyzzy')).toBeNull();
		expect(classifierOf('  ')).toBeNull();
	});
});

describe('Malay stories', () => {
	it('uses the classifier of the noun', () => {
		expect(story('Saya nampak sebuah (Haiwan).', 'kucing')).toBe('Saya nampak seekor kucing.');
		expect(story('Sebuah (Pekerjaan) datang.', 'doktor')).toBe('Seorang doktor datang.');
		expect(story('Dia makan dua buah (Makanan).', 'satay')).toBe('Dia makan dua cucuk satay.');
		expect(story('Dia makan sebuah (Makanan).', 'nasi lemak')).toBe('Dia makan sebungkus nasi lemak.');
		expect(story('Kami beli sebuah (Buah).', 'durian')).toBe('Kami beli sebiji durian.');
		expect(story('Ada sebuah (Kata Nama).', 'cermin')).toBe('Ada sekeping cermin.');
		expect(story('Dia pegang sebuah (Kata Nama).', 'pensel')).toBe('Dia pegang sebatang pensel.');
		expect(story('Atuk pakai sebuah (Pakaian).', 'sarung')).toBe('Atuk pakai sehelai sarung.');
		expect(story('Saya minum sebuah (Minuman).', 'kopi')).toBe('Saya minum secawan kopi.');
		expect(story('Saya minum tiga buah (Minuman).', 'teh tarik')).toBe('Saya minum tiga gelas teh tarik.');
		expect(story('Ada sebuah (Kata Nama).', 'payung')).toBe('Ada sekaki payung.');
		expect(story('Ada sebuah (Kenderaan).', 'kereta')).toBe('Ada sebuah kereta.');
		expect(story('Ada sebuah (Haiwan).', 'kucing hitam')).toBe('Ada seekor kucing hitam.');
		expect(story('Ada sebuah (Haiwan).', 'Anak Kucing')).toBe('Ada seekor Anak Kucing.');
		expect(story('(Nombor) buah (Haiwan) lari.', '12', 'lembu')).toBe('12 ekor lembu lari.');
		expect(story('(Nombor) buah (Haiwan) lari.', '', 'lembu')).toBe('Nombor ekor lembu lari.');
		expect(story('(Nama) buah (Haiwan) lari.', 'Ali', 'lembu')).toBe('Ali buah lembu lari.');
		expect(story('Ada 12 buah (Haiwan).', 'lembu')).toBe('Ada 12 ekor lembu.');
		expect(story('Ada dua puluh buah (Haiwan).', 'lembu')).toBe('Ada dua puluh ekor lembu.');
		expect(story('Ada beratus-ratus buah (Serangga).', 'nyamuk')).toBe('Ada beratus-ratus ekor nyamuk.');
	});

	it('falls back to the usual classifier of the word type', () => {
		expect(story('Ada sebuah (Haiwan).', 'okapi')).toBe('Ada seekor okapi.');
		expect(story('Sebuah (Pekerjaan) menjerit.', 'penjual aiskrim')).toBe('Seorang penjual aiskrim menjerit.');
		expect(story('Ada sebuah (Kata Nama).', 'xyzzy')).toBe('Ada sebuah xyzzy.');
		expect(story('Dia makan sebuah (Makanan).', 'mee rebus')).toBe('Dia makan sebuah mee rebus.');
		// A noun the game knows wins over the type's usual one.
		expect(story('Ada sebuah (Haiwan).', 'doktor')).toBe('Ada seorang doktor.');
	});

	it('swaps a classifier the author wrote, but keeps it for an unknown word', () => {
		expect(story('Ada seekor (Kata Nama).', 'payung')).toBe('Ada sekaki payung.');
		expect(story('Dia minum secawan (Minuman).', 'teh tarik')).toBe('Dia minum segelas teh tarik.');
		expect(story('Dia beli sebiji (Kata Nama).', 'xyzzy')).toBe('Dia beli sebiji xyzzy.');
		expect(story('Dua orang (Haiwan) datang.', 'gajah')).toBe('Dua ekor gajah datang.');
	});

	it('leaves words that only look like classifiers', () => {
		expect(story('Dia duduk di sebelah (Haiwan).', 'kucing')).toBe('Dia duduk di sebelah kucing.');
		expect(story('Kami ke (Tempat) dengan (Haiwan).', 'pantai', 'kucing')).toBe('Kami ke pantai dengan kucing.');
		expect(story('Rumahsebuah (Haiwan).', 'kucing')).toBe('Rumahsebuah kucing.');
		expect(story('Saya ada dua buku (Haiwan).', 'kucing')).toBe('Saya ada dua buku kucing.');
	});

	it('keeps a classifier the player typed', () => {
		expect(story('Saya nampak sebuah (Haiwan).', 'seekor kucing')).toBe('Saya nampak seekor kucing.');
		expect(story('Sebuah (Haiwan) datang.', 'seekor kucing')).toBe('Seekor kucing datang.');
		expect(story('Ada sebuah (Pakaian).', 'sepasang kasut')).toBe('Ada sepasang kasut.');
	});

	it('only changes noun blanks that were answered', () => {
		expect(story('Sebuah (Kata Sifat) rumah.', 'besar')).toBe('Sebuah besar rumah.');
		expect(story('Ada sebuah (Haiwan).')).toBe('Ada sebuah Haiwan.');
		expect(story('Ada sebuah (Nama).', 'Ali')).toBe('Ada sebuah Ali.');
	});

	it('handles reused and plural blanks', () => {
		expect(story('Sebuah (Haiwan 1) bertemu sebuah (Haiwan 2). (Haiwan 1) itu ketawa.', 'arnab', 'kerusi')).toBe('Seekor arnab bertemu sebuah kerusi. arnab itu ketawa.');
		expect(story('Di kampung ada (Haiwan Jamak) yang (Kata Sifat).', 'kucing-kucing', 'comel')).toBe('Di kampung ada kucing-kucing yang comel.');
	});

	it('works with English labels too', () => {
		expect(story('Ada sebuah (Animal).', 'harimau')).toBe('Ada seekor harimau.');
	});

	it('tells a whole story', () => {
		const text =
			'Pada cuti sekolah, (Nama Lelaki 1) balik kampung dengan sebuah (Kenderaan). Di sana Atuk memelihara sebuah (Haiwan) yang sangat (Kata Sifat). ' +
			'Setiap pagi mereka makan dua buah (Makanan) dan minum sebuah (Minuman) di kedai mamak. Tiba-tiba (Nama Lelaki 1) menjerit, “(Seruan)”';
		expect(story(text, 'Amir', 'bas', 'kambing', 'gebu', 'roti canai', 'teh tarik', 'Alamak!')).toBe(
			'Pada cuti sekolah, Amir balik kampung dengan sebuah bas. Di sana Atuk memelihara seekor kambing yang sangat gebu. ' +
				'Setiap pagi mereka makan dua keping roti canai dan minum segelas teh tarik di kedai mamak. Tiba-tiba Amir menjerit, “Alamak!”',
		);
		expect(previewSegments(msLib(text), 3)).toEqual(['Pada cuti sekolah, ', null, ' balik kampung dengan sebuah ']);
	});
});
