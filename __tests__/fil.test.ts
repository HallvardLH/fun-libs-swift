import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { link, linkerSuffix, looksEnglish } from '../fil';
import { CATEGORIES } from '../fil/words';

const filLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'fil' });
const story = (text: string, ...answers: string[]) => storyText(filLib(text), answers);

describe('Filipino blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'fil')).toBe(category.hint);
			expect(getPromptFill(label, 'fil')).not.toBe('');
			expect(category.words.every((w) => w.trim() === w && w !== '')).toBe(true);
		}
	});

	it('knows the editor chips', () => {
		for (const label of ['Pang-uri', 'Pangngalan', 'Pangalan', 'Pandiwa', 'Lugar', 'Hayop', 'Numero']) expect(getPromptDescription(label, 'fil')).not.toBe('');
		expect(getPromptDescription('Pangngalan', 'fil')).not.toBe(getPromptDescription('Pangalan', 'fil'));
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Hayop 1', 'fil')).toBe(CATEGORIES.hayop.hint);
		expect(getPromptDescription('Isang hayop', 'fil')).toBe(CATEGORIES.hayop.hint);
		expect(getPromptDescription('Paboritong pagkain', 'fil')).toBe(CATEGORIES.pagkain.hint);
		expect(getPromptDescription('Pagkain mo', 'fil')).toBe(CATEGORIES.pagkain.hint);
		expect(getPromptDescription('pang uri', 'fil')).toBe(CATEGORIES['pang-uri'].hint);
		expect(getPromptDescription('Bagay', 'fil')).toBe(CATEGORIES.pangngalan.hint);
		expect(getPromptDescription('Pangalan ng babae 2', 'fil')).toBe(CATEGORIES['pangalan ng babae'].hint);
		expect(getPromptDescription('Lalaki', 'fil')).toBe(CATEGORIES['pangalan ng lalaki'].hint);
		expect(getPromptDescription('Siyudad', 'fil')).toBe(CATEGORIES.lungsod.hint);
		expect(getPromptDescription('Awit', 'fil')).toBe(CATEGORIES.kanta.hint);
		expect(getPromptDescription('Animal', 'fil')).toBe(CATEGORIES.hayop.hint);
		expect(getPromptDescription('Adjective', 'fil')).toBe(CATEGORIES['pang-uri'].hint);
		expect(getPromptDescription('Malaking hayop', 'fil')).toBe(CATEGORIES.hayop.hint);
		expect(getPromptDescription('Xyzzy', 'fil')).toBe('');
	});

	it('handles plural labels with mga', () => {
		expect(getPromptDescription('Mga hayop', 'fil')).toBe('Isang hayop. Higit sa isa, gaya ng mga elepante, mga unggoy at mga tigre.');
		expect(getPromptDescription('Hayop maramihan', 'fil')).toContain('Higit sa isa');
		expect(getPromptDescription('Animals', 'fil')).toContain('Higit sa isa');
		expect(getPromptFill('Mga pagkain', 'fil')).toMatch(/^mga /);
		expect(getPromptDescription('Mga pangalan', 'fil')).toBe(CATEGORIES.pangalan.hint);
	});
});

describe('Filipino linker', () => {
	it.each([
		['malaki', 'malaking'],
		['maganda', 'magandang'],
		['aso', 'asong'],
		['luntian', 'luntiang'],
		['mayaman', 'mayamang'],
		['bilog', 'bilog na'],
		['bahay', 'bahay na'],
		['asul', 'asul na'],
		['berde', 'berdeng'],
		['babae', 'babaeng'],
		['halo-halo', 'halo-halong'],
		['sobrang laki', 'sobrang laking'],
		['tatlo', 'tatlong'],
		['apat', 'apat na'],
		['isang milyon', 'isang milyong'],
		['cute', 'cute na'],
		['cool', 'cool na'],
		['pretty', 'pretty na'],
		['blue', 'blue na'],
		['white', 'white na'],
		['brown', 'brown na'],
		['golden', 'golden na'],
		['pizza', 'pizza na'],
		['pogi', 'poging'],
		['Malaki', 'Malaking'],
		['mangga', 'manggang'],
		['kayumanggi', 'kayumangging'],
		['elepante', 'elepanteng'],
		['penguin', 'penguin na'],
		['sari-sari store', 'sari-sari store na'],
		['remote', 'remote na'],
		['saging', 'saging na'],
	])('%s → %s', (word, out) => expect(link(word)).toBe(out));

	it('reads English spellings', () => {
		expect(looksEnglish('cellphone')).toBe(true);
		expect(looksEnglish('excited')).toBe(true);
		expect(looksEnglish('kakaiba')).toBe(false);
		expect(looksEnglish('elepante')).toBe(false);
		expect(linkerSuffix('3')).toBeNull();
		expect(linkerSuffix('malaki!')).toBeNull();
	});

	it('links every Tagalog adjective wand word sensibly', () => {
		for (const w of CATEGORIES['pang-uri'].words) {
			const out = link(w);
			if (/[aiou]$/.test(w) && !looksEnglish(w)) expect(out).toBe(`${w}ng`);
			else expect(out.startsWith(w)).toBe(true);
		}
	});
});

describe('Filipino stories', () => {
	it('turns na into -ng after a vowel or -n', () => {
		expect(story('May (Pang-uri) na (Hayop) sa bahay.', 'malaki', 'aso')).toBe('May malaking aso sa bahay.');
		expect(story('Nakita ko ang (Hayop) na (Pang-uri).', 'aso', 'malaki')).toBe('Nakita ko ang asong malaki.');
		expect(story('Isang (Kulay) na damo.', 'luntian')).toBe('Isang luntiang damo.');
		expect(story('May (Pang-uri) na mata siya.', 'bilog')).toBe('May bilog na mata siya.');
		expect(story('Isang (Pang-uri) na (Pangngalan).', 'cute', 'aso')).toBe('Isang cute na aso.');
		expect(story('Bumili siya ng (Pang-uri) na kotse.', 'cool')).toBe('Bumili siya ng cool na kotse.');
	});

	it('links numbers and drops na after digits', () => {
		expect(story('Kumain siya ng (Numero) na (Pagkain).', 'tatlo', 'lumpia')).toBe('Kumain siya ng tatlong lumpia.');
		expect(story('Nagbayad siya ng (Numero) na piso.', 'apat')).toBe('Nagbayad siya ng apat na piso.');
		expect(story('Nagbayad siya ng (Numero) na piso.', '100')).toBe('Nagbayad siya ng 100 piso.');
		expect(story('(Numero) na (Hayop) ang dumating.', 'sampu', 'kalabaw')).toBe('sampung kalabaw ang dumating.');
	});

	it('accepts a glued -ng and keeps na where it is not a linker', () => {
		expect(story('Isang (Pang-uri)ng aso.', 'malaki')).toBe('Isang malaking aso.');
		expect(story('Isang (Pang-uri)ng aso.', 'bilog')).toBe('Isang bilog na aso.');
		expect(story('Sabi niya, (Pang-uri) na.', 'malaki')).toBe('Sabi niya, malaki na.');
		expect(story('Ang (Pangalan) na kaibigan ko.', 'Juan')).toBe('Si Juan na kaibigan ko.');
		expect(story('Gusto kong (Pandiwa) na ngayon.', 'kumanta')).toBe('Gusto kong kumanta na ngayon.');
		expect(story('Pumunta kami sa (Lugar) na maganda.', 'Boracay')).toBe('Pumunta kami sa Boracay na maganda.');
		expect(story('Pumunta kami sa (Lugar) na maganda.', 'palengke')).toBe('Pumunta kami sa palengkeng maganda.');
	});

	it('uses si/ni/kay for people and ang/ng/sa for things', () => {
		expect(story('Dumating si (Pangalan).', 'Juan')).toBe('Dumating si Juan.');
		expect(story('Dumating ang (Pangalan).', 'Juan')).toBe('Dumating si Juan.');
		expect(story('Ang (Pangalan) ay masaya.', 'Juan')).toBe('Si Juan ay masaya.');
		expect(story('Ang bahay ng (Pangalan).', 'Maria')).toBe('Ang bahay ni Maria.');
		expect(story('Ibinigay ko sa (Sikat na tao).', 'Vice Ganda')).toBe('Ibinigay ko kay Vice Ganda.');
		expect(story('Dumating si (Hayop).', 'kalabaw')).toBe('Dumating ang kalabaw.');
		expect(story('Kumain ni (Pagkain).', 'adobo')).toBe('Kumain ng adobo.');
		expect(story('Pumunta siya kay (Lugar).', 'Cebu')).toBe('Pumunta siya sa Cebu.');
		expect(story('Pumunta siya sa (Lungsod).', 'Cebu')).toBe('Pumunta siya sa Cebu.');
	});

	it('uses sina/nina/kina for two names', () => {
		expect(story('Dumating si (Pangalan).', 'Juan at Maria')).toBe('Dumating sina Juan at Maria.');
		expect(story('Ang aso ni (Pangalan).', 'Ana, Bea')).toBe('Ang aso nina Ana, Bea.');
		expect(story('Pumunta siya kay (Pangalan).', 'Juan at Pedro')).toBe('Pumunta siya kina Juan at Pedro.');
		expect(story('Dumating sina (Hayop).', 'kalabaw')).toBe('Dumating ang mga kalabaw.');
	});

	it('drops markers and mga the player typed again', () => {
		expect(story('Nakita ko ang (Hayop).', 'ang aso')).toBe('Nakita ko ang aso.');
		expect(story('Nakita ko ang mga (Hayop).', 'mga aso')).toBe('Nakita ko ang mga aso.');
		expect(story('Nakita ko ang (Hayop).', 'mga aso')).toBe('Nakita ko ang mga aso.');
		expect(story('Maraming mga (Hayop).', 'mga pusa')).toBe('Maraming mga pusa.');
		expect(story('Kasama si (Pangalan).', 'si Juan')).toBe('Kasama si Juan.');
		expect(story('Kumain ng (Pagkain).', 'ng adobo')).toBe('Kumain ng adobo.');
	});

	it('keeps capitals and leaves odd answers alone', () => {
		expect(story('Ang (Pangalan) ay tumalon.', 'juan')).toBe('Si juan ay tumalon.');
		expect(story('Si (Hayop) ay tumalon.', 'aso')).toBe('Ang aso ay tumalon.');
		expect(story('Isang (Pang-uri) na (Hayop).', 'xyz123', 'aso')).toBe('Isang xyz123 na aso.');
		expect(story('Isang (Pang-uri) na (Hayop).', 'Привет', 'aso')).toBe('Isang Привет na aso.');
		expect(story('Isang (Pang-uri) na (Hayop).')).toBe('Isang Pang-uri na Hayop.');
		expect(story('Isang (Pang-uri) na (Hayop).', '', 'aso')).toBe('Isang Pang-uri na aso.');
	});

	it('fills a whole story', () => {
		const text =
			'Tuwing Pasko, nagluluto si Lola ng (Pang-uri 1) na (Pagkain). Ngayong taon, dumating si (Pangalan ng lalaki 1) sakay ng (Kulay) na (Sasakyan) ' +
			'at may dalang (Numero) na (Hayop). "(Padamdam)" sigaw ni Lola. Gustong (Pandiwa) ni (Pangalan ng lalaki 1) sa harap ng mga (Kamag-anak).';
		expect(story(text, 'malaki', 'lechon', 'Kiko', 'pula', 'jeepney', '3', 'pusa', 'Naku!', 'sumayaw', 'tito')).toBe(
			'Tuwing Pasko, nagluluto si Lola ng malaking lechon. Ngayong taon, dumating si Kiko sakay ng pulang jeepney ' +
				'at may dalang 3 pusa. "Naku!" sigaw ni Lola. Gustong sumayaw ni Kiko sa harap ng mga tito.',
		);
	});
});
