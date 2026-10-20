import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { declineAdjective, declineNoun, genderOf, pluralOf, type Case, type NounForm } from '../ru/inflect';
import { CATEGORIES } from '../ru/words';

const ruLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'ru' });
const story = (text: string, ...answers: string[]) => storyText(ruLib(text), answers);
const form = (gender: 'm' | 'f' | 'n', animate = false, plural = false): NounForm => ({ gender, animate, plural });

describe('Russian words', () => {
	it.each([
		['школа', 'pre', form('f'), 'школе'],
		['школа', 'acc', form('f'), 'школу'],
		['книга', 'gen', form('f'), 'книги'],
		['кошка', 'ins', form('f', true), 'кошкой'],
		['неделя', 'ins', form('f'), 'неделей'],
		['история', 'pre', form('f'), 'истории'],
		['кот', 'acc', form('m', true), 'кота'],
		['стол', 'acc', form('m'), 'стол'],
		['щенок', 'ins', form('m', true), 'щенком'],
		['огурец', 'gen', form('m'), 'огурца'],
		['урок', 'gen', form('m'), 'урока'],
		['день', 'gen', form('m'), 'дня'],
		['музей', 'pre', form('m'), 'музее'],
		['конь', 'dat', form('m', true), 'коню'],
		['нож', 'ins', form('m'), 'ножом'],
		['товарищ', 'ins', form('m', true), 'товарищем'],
		['окно', 'gen', form('n'), 'окна'],
		['море', 'pre', form('n'), 'море'],
		['здание', 'pre', form('n'), 'здании'],
		['мышь', 'ins', form('f', true), 'мышью'],
		['папа', 'acc', form('m', true), 'папу'],
		['кофе', 'gen', form('m'), 'кофе'],
		['метро', 'pre', form('n'), 'метро'],
		['время', 'ins', form('n'), 'временем'],
		['белый медведь', 'ins', form('m', true), 'белым медведем'],
		['зубная щётка', 'acc', form('f'), 'зубную щётку'],
		['Москва', 'pre', form('f'), 'Москве'],
		['кошки', 'dat', form('f', true, true), 'кошкам'],
		['кони', 'ins', form('m', true, true), 'конями'],
		['дети', 'ins', form('m', true, true), 'детьми'],
		['пожарный', 'ins', form('m', true), 'пожарным'],
		['полицейский', 'gen', form('m', true), 'полицейского'],
		['домовой', 'acc', form('m', true), 'домового'],
		['столовая', 'pre', form('f'), 'столовой'],
		['мороженое', 'gen', form('n'), 'мороженого'],
		['бубен', 'ins', form('m'), 'бубном'],
	] as [string, Case, NounForm, string][])('%s in %s is %s', (w, c, f, out) => expect(declineNoun(w, c, f)).toBe(out));

	it.each([
		['большой', 'pre', form('f'), 'большой'],
		['большой', 'gen', form('m'), 'большого'],
		['большой', 'nom', form('n'), 'большое'],
		['красный', 'acc', form('f'), 'красную'],
		['красный', 'acc', form('m', true), 'красного'],
		['красная', 'nom', form('m'), 'красный'],
		['синий', 'nom', form('f'), 'синяя'],
		['синий', 'gen', form('m'), 'синего'],
		['хороший', 'gen', form('m'), 'хорошего'],
		['хороший', 'gen', form('f'), 'хорошей'],
		['маленький', 'pre', form('n'), 'маленьком'],
		['маленький', 'ins', form('m', false, true), 'маленькими'],
	] as [string, Case, NounForm, string][])('%s in %s → %s', (a, c, f, out) => expect(declineAdjective(a, c, f)).toBe(out));

	it('keeps titles with a comma whole', () => {
		expect(CATEGORIES.фильм.words).toContain('«Ну, погоди!»');
	});

	it('knows genders and plurals', () => {
		expect(genderOf('кошка')).toBe('f');
		expect(genderOf('кот')).toBe('m');
		expect(genderOf('окно')).toBe('n');
		expect(genderOf('мышь')).toBe('f');
		expect(genderOf('учитель')).toBe('m');
		expect(genderOf('папа')).toBe('m');
		expect(pluralOf('кот')).toBe('коты');
		expect(pluralOf('книга')).toBe('книги');
		expect(pluralOf('окно')).toBe('окна');
		expect(pluralOf('щенок')).toBe('щенки');
		expect(pluralOf('белый медведь')).toBe('белые медведи');
		expect(pluralOf('ребёнок')).toBe('дети');
	});
});

describe('Russian blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'ru')).toBe(category.hint);
			expect(getPromptFill(label, 'ru')).not.toBe('');
		}
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription('Животное 1', 'ru')).toBe(CATEGORIES.животное.hint);
		expect(getPromptDescription('Твоя любимая еда', 'ru')).toBe(CATEGORIES.еда.hint);
		expect(getPromptDescription('Предмет', 'ru')).toBe(CATEGORIES.существительное.hint);
		expect(getPromptDescription('Имя девочки', 'ru')).toBe(CATEGORIES['женское имя'].hint);
		expect(getPromptDescription('Animal', 'ru')).toBe(CATEGORIES.животное.hint);
		expect(getPromptDescription('Xyzzy', 'ru')).toBe('');
		expect(getPromptDescription('Животные', 'ru')).toContain('Во множественном числе');
		expect(getPromptDescription('Животное во мн. ч.', 'ru')).toContain('Во множественном числе');
	});
});

describe('Russian stories', () => {
	it('declines nouns after prepositions', () => {
		expect(story('Мы встретились в (Место).', 'школа')).toBe('Мы встретились в школе.');
		expect(story('Он пришёл с (Животное).', 'кот')).toBe('Он пришёл с котом.');
		expect(story('Подарок для (Родственник).', 'бабушка')).toBe('Подарок для бабушки.');
		expect(story('Иди к (Мужское имя)!', 'Ваня')).toBe('Иди к Ване!');
		expect(story('Мы говорили о (Животное).', 'осёл')).toBe('Мы говорили об осле.');
		expect(story('Я сел за стол с (Существительное).', 'стул')).toBe('Я сел за стол со стулом.');
		expect(story('В (Город) холодно.', 'Сочи')).toBe('В Сочи холодно.');
		expect(story('Мы отдыхали в (Место).', 'пляж')).toBe('Мы отдыхали на пляже.');
		expect(story('Мы поехали в {в}(Место).', 'дача')).toBe('Мы поехали на дачу.');
		expect(story('Он живёт в (Город).', 'Владивосток')).toBe('Он живёт во Владивостоке.');
		expect(story('Он живёт в (Город).', 'Санкт-Петербург')).toBe('Он живёт в Санкт-Петербурге.');
		expect(story('Кот спит на (Мебель).', 'шкаф')).toBe('Кот спит на шкафу.');
		expect(story('Мы говорили о (Мебель).', 'шкаф')).toBe('Мы говорили о шкафе.');
		expect(story('Мы были в (Страна).', 'Египет')).toBe('Мы были в Египте.');
		expect(story('из (Материал) {в}(Существительное)', 'пластилин', 'машина')).toBe('из пластилина машину');
		expect(story('Все танцуют {в}(Танец).', 'ламбада')).toBe('Все танцуют ламбаду.');
		expect(story('с (Сказочное существо во мн. ч.)', 'зомби')).toBe('с зомби');
	});

	it('follows markers and hides them', () => {
		expect(story('Он съел {в}(Еда).', 'котлета')).toBe('Он съел котлету.');
		expect(story('Я увидел {в}(Животное).', 'кот')).toBe('Я увидел кота.');
		expect(story('Я увидел {в}(Существительное).', 'стол')).toBe('Я увидел стол.');
		expect(story('Он пошёл в {в}(Место).', 'школа')).toBe('Он пошёл в школу.');
		expect(story('Он съел {в}(Еда).')).toBe('Он съел Еда.');
		expect(previewSegments(ruLib('Он съел {в}(Еда) утром.'))).toEqual(['Он съел ', null, ' утром.']);
	});

	it('makes adjectives agree', () => {
		expect(story('о (Прилагательное) (Животное)', 'большой', 'собака')).toBe('о большой собаке');
		expect(story('Там была (Прилагательное) (Животное).', 'красный', 'корова')).toBe('Там была красная корова.');
		expect(story('с (Прилагательное) (Прилагательное 2) (Животное)', 'синий', 'толстый', 'кот')).toBe('с синим толстым котом');
		expect(story('Он надевает {в}(Прилагательное) (Одежда).', 'вонючий', 'шуба')).toBe('Он надевает вонючую шубу.');
		expect(story('Он встречает {в}(Сказочное существо).', 'оборотень')).toBe('Он встречает оборотня.');
		expect(story('(Животное) — очень (Прилагательное).', 'кошка', 'толстый')).toBe('кошка — очень толстая.');
		expect(story('В комнату входит (Животное).', 'кошка')).toBe('В комнату входит кошка.');
	});
});
