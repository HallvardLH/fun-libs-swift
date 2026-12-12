import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { pluralOf } from '../tr';
import { CATEGORIES } from '../tr/words';

const trLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'tr' });
const story = (text: string, ...answers: string[]) => storyText(trLib(text), answers);

describe('Turkish blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'tr')).toBe(category.hint);
			expect(getPromptFill(label, 'tr')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Hayvan 1', 'tr')).toBe(CATEGORIES.hayvan.hint);
		expect(getPromptDescription('Bir hayvan', 'tr')).toBe(CATEGORIES.hayvan.hint);
		expect(getPromptDescription('En sevdiğin yemek', 'tr')).toBe(CATEGORIES.yemek.hint);
		expect(getPromptDescription('Eşya', 'tr')).toBe(CATEGORIES.isim.hint);
		expect(getPromptDescription('Kız adı', 'tr')).toBe(CATEGORIES['kız adı'].hint);
		expect(getPromptDescription('İsim', 'tr')).toBe(CATEGORIES.isim.hint);
		expect(getPromptDescription('Animal', 'tr')).toBe(CATEGORIES.hayvan.hint);
		expect(getPromptDescription('Xyzzy', 'tr')).toBe('');
	});

	it('makes plurals', () => {
		expect(pluralOf('kedi')).toBe('kediler');
		expect(pluralOf('kitap')).toBe('kitaplar');
		expect(pluralOf('oyuncak ayı')).toBe('oyuncak ayılar');
		expect(getPromptDescription('Hayvanlar', 'tr')).toBe('Bir hayvan. Çoğul olarak, örneğin filler, zürafalar ve pandalar.');
		expect(getPromptFill('Meyve çoğul', 'tr')).toMatch(/l[ae]r$/);
	});
});

describe('Turkish stories', () => {
	it('fits endings to the answer', () => {
		expect(story('(Yer)de buluştuk.', 'okul')).toBe('okulda buluştuk.');
		expect(story('(Yer)da buluştuk.', 'kütüphane')).toBe('kütüphanede buluştuk.');
		expect(story('(Yer)de buluştuk.', 'park')).toBe('parkta buluştuk.');
		expect(story('(Yer)den geldi.', 'market')).toBe('marketten geldi.');
		expect(story('(Yer)e gitti.', 'okul')).toBe('okula gitti.');
		expect(story('(Hayvan)e baktı.', 'kedi')).toBe('kediye baktı.');
		expect(story('(Hayvan)ı gördü.', 'köpek')).toBe('köpeği gördü.');
		expect(story('(İsim)ı aldı.', 'kitap')).toBe('kitabı aldı.');
		expect(story('(İsim)ı aldı.', 'top')).toBe('topu aldı.');
		expect(story('(Hayvan)ın kuyruğu', 'kedi')).toBe('kedinin kuyruğu');
		expect(story('(Hayvan)lar geldi.', 'kedi')).toBe('kediler geldi.');
		expect(story('(Hayvan)ları gördü.', 'at')).toBe('atları gördü.');
		expect(story('(Hayvan)la oynadı.', 'kedi')).toBe('kediyle oynadı.');
		expect(story('(Ad)e söyledi.', 'Ali')).toBe("Ali'ye söyledi.");
		expect(story("(Şehir)'de yaşıyor.", 'İzmir')).toBe("İzmir'de yaşıyor.");
		expect(story('(Şehir)da yaşıyor.', 'İstanbul')).toBe("İstanbul'da yaşıyor.");
		expect(story('(Hayvan) geldi.', 'kedi')).toBe('kedi geldi.');
		expect(story('(Hayvan) ve (Hayvan 2)', 'kedi', 'at')).toBe('kedi ve at');
	});

	it('puts endings on the infinitive', () => {
		expect(story('(Fiil)e başladı.', 'dans etmek')).toBe('dans etmeye başladı.');
		expect(story('(Fiil)ı sever.', 'koşmak')).toBe('koşmayı sever.');
		expect(story('(Fiil)ten korktu.', 'uçmak')).toBe('uçmaktan korktu.');
		expect(story('(Fiil) istedi.', 'uçmak')).toBe('uçmak istedi.');
	});
});
