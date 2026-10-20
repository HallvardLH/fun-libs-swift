import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, previewSegments, storyText, type ParsedLib } from '../lib';
import { declineAdjective, declineNoun, genderOf, pluralOf, type Case, type NounForm } from '../uk/inflect';
import { CATEGORIES } from '../uk/words';

const ukLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'uk' });
const story = (text: string, ...answers: string[]) => storyText(ukLib(text), answers);
const form = (gender: 'm' | 'f' | 'n', animate = false, plural = false, place?: 'city' | 'country'): NounForm => ({ gender, animate, plural, place });

describe('Ukrainian nouns', () => {
	it.each([
		// First declension: hard, mixed, soft; г к х → з ц с before -і.
		['школа', 'loc', form('f'), 'школі'],
		['школа', 'acc', form('f'), 'школу'],
		['школа', 'gen', form('f'), 'школи'],
		['школа', 'ins', form('f'), 'школою'],
		['рука', 'loc', form('f'), 'руці'],
		['нога', 'dat', form('f'), 'нозі'],
		['муха', 'loc', form('f', true), 'мусі'],
		['Ольга', 'dat', form('f', true), 'Ользі'],
		['Прага', 'loc', form('f'), 'Празі'],
		['груша', 'gen', form('f'), 'груші'],
		['груша', 'ins', form('f'), 'грушею'],
		['земля', 'gen', form('f'), 'землі'],
		['земля', 'acc', form('f'), 'землю'],
		['земля', 'ins', form('f'), 'землею'],
		['історія', 'loc', form('f'), 'історії'],
		['історія', 'ins', form('f'), 'історією'],
		["сім'я", 'gen', form('f'), "сім'ї"],
		['Олена', 'voc', form('f', true), 'Олено'],
		['мама', 'voc', form('f', true), 'мамо'],
		['Галя', 'voc', form('f', true), 'Галю'],
		['бабуся', 'voc', form('f', true), 'бабусю'],
		['Надія', 'voc', form('f', true), 'Надіє'],
		['Микола', 'dat', form('m', true), 'Миколі'],
		['Микола', 'voc', form('m', true), 'Миколо'],
		['собака', 'ins', form('m', true), 'собакою'],
		// Second declension masculine: -а/-у, -ові, і → о/е, fleeting vowels, vocative.
		['кіт', 'gen', form('m', true), 'кота'],
		['кіт', 'acc', form('m', true), 'кота'],
		['кіт', 'dat', form('m', true), 'котові'],
		['кіт', 'loc', form('m', true), 'котові'],
		['кіт', 'ins', form('m', true), 'котом'],
		['кіт', 'voc', form('m', true), 'коте'],
		['стіл', 'gen', form('m'), 'стола'],
		['стіл', 'acc', form('m'), 'стіл'],
		['стіл', 'loc', form('m'), 'столі'],
		['ліс', 'gen', form('m'), 'лісу'],
		['ліс', 'loc', form('m'), 'лісі'],
		['сад', 'gen', form('m'), 'саду'],
		['парк', 'loc', form('m'), 'парку'],
		['берег', 'loc', form('m'), 'березі'],
		['кожух', 'loc', form('m'), 'кожусі'],
		['ніч', 'gen', form('f'), 'ночі'],
		['ніч', 'ins', form('f'), 'ніччю'],
		['піч', 'loc', form('f'), 'печі'],
		['сіль', 'ins', form('f'), 'сіллю'],
		['радість', 'gen', form('f'), 'радості'],
		['радість', 'ins', form('f'), 'радістю'],
		['любов', 'ins', form('f'), "любов'ю"],
		['Львів', 'gen', form('m', false, false, 'city'), 'Львова'],
		['Львів', 'loc', form('m', false, false, 'city'), 'Львові'],
		['Київ', 'gen', form('m', false, false, 'city'), 'Києва'],
		['Київ', 'loc', form('m', false, false, 'city'), 'Києві'],
		['Харків', 'ins', form('m', false, false, 'city'), 'Харковом'],
		['Миколаїв', 'gen', form('m', false, false, 'city'), 'Миколаєва'],
		['Тернопіль', 'loc', form('m', false, false, 'city'), 'Тернополі'],
		['Луцьк', 'loc', form('m', false, false, 'city'), 'Луцьку'],
		['Єгипет', 'gen', form('m', false, false, 'country'), 'Єгипту'],
		['Китай', 'gen', form('m', false, false, 'country'), 'Китаю'],
		['Китай', 'loc', form('m', false, false, 'country'), 'Китаї'],
		['день', 'gen', form('m'), 'дня'],
		['сон', 'gen', form('m'), 'сну'],
		['пес', 'ins', form('m', true), 'псом'],
		['огірок', 'gen', form('m'), 'огірка'],
		['огірок', 'loc', form('m'), 'огірку'],
		['будинок', 'gen', form('m'), 'будинку'],
		['олівець', 'gen', form('m'), 'олівця'],
		['олівець', 'ins', form('m'), 'олівцем'],
		['стілець', 'gen', form('m'), 'стільця'],
		['заєць', 'dat', form('m', true), 'зайцеві'],
		['хлопець', 'voc', form('m', true), 'хлопче'],
		['кінь', 'gen', form('m', true), 'коня'],
		['кінь', 'loc', form('m', true), 'коневі'],
		['кінь', 'ins', form('m', true), 'конем'],
		['кінь', 'voc', form('m', true), 'коню'],
		['лікар', 'dat', form('m', true), 'лікареві'],
		['лікар', 'ins', form('m', true), 'лікарем'],
		['лікар', 'voc', form('m', true), 'лікарю'],
		['ніж', 'gen', form('m'), 'ножа'],
		['ніж', 'ins', form('m'), 'ножем'],
		['борщ', 'gen', form('m'), 'борщу'],
		['борщ', 'ins', form('m'), 'борщем'],
		['товариш', 'voc', form('m', true), 'товаришу'],
		['герой', 'gen', form('m', true), 'героя'],
		['герой', 'dat', form('m', true), 'героєві'],
		['герой', 'ins', form('m', true), 'героєм'],
		['Андрій', 'voc', form('m', true), 'Андрію'],
		['трамвай', 'loc', form('m'), 'трамваї'],
		['чай', 'gen', form('m'), 'чаю'],
		['музей', 'loc', form('m'), 'музеї'],
		['соловей', 'gen', form('m', true), "солов'я"],
		['пан', 'voc', form('m', true), 'пане'],
		['друг', 'voc', form('m', true), 'друже'],
		['козак', 'voc', form('m', true), 'козаче'],
		['Іван', 'voc', form('m', true), 'Іване'],
		['Олег', 'voc', form('m', true), 'Олеже'],
		['котик', 'voc', form('m', true), 'котику'],
		['Ігор', 'gen', form('m', true), 'Ігоря'],
		['Василь', 'voc', form('m', true), 'Василю'],
		['дідусь', 'dat', form('m', true), 'дідусеві'],
		['Петро', 'gen', form('m', true), 'Петра'],
		['Петро', 'dat', form('m', true), 'Петрові'],
		['Петро', 'voc', form('m', true), 'Петре'],
		['Сашко', 'voc', form('m', true), 'Сашку'],
		['тато', 'voc', form('m', true), 'тату'],
		['дядько', 'ins', form('m', true), 'дядьком'],
		// Neuters.
		['вікно', 'loc', form('n'), 'вікні'],
		['вікно', 'gen', form('n'), 'вікна'],
		['село', 'gen', form('n'), 'села'],
		['молоко', 'loc', form('n'), 'молоці'],
		['вухо', 'loc', form('n'), 'вусі'],
		['ліжко', 'loc', form('n'), 'ліжку'],
		['море', 'loc', form('n'), 'морі'],
		['море', 'gen', form('n'), 'моря'],
		['серце', 'ins', form('n'), 'серцем'],
		['прізвище', 'gen', form('n'), 'прізвища'],
		['весілля', 'loc', form('n'), 'весіллі'],
		['весілля', 'ins', form('n'), 'весіллям'],
		["подвір'я", 'loc', form('n'), "подвір'ї"],
		['Запоріжжя', 'loc', form('n'), 'Запоріжжі'],
		['кошеня', 'gen', form('n', true), 'кошеняти'],
		['кошеня', 'ins', form('n', true), 'кошеням'],
		['кошеня', 'acc', form('n', true), 'кошеня'],
		["ім'я", 'gen', form('n'), 'імені'],
		['мати', 'gen', form('f', true), 'матері'],
		['кафе', 'loc', form('n'), 'кафе'],
		['кенгуру', 'ins', form('m', true), 'кенгуру'],
		// Phrases and plurals.
		['білий ведмідь', 'ins', form('m', true), 'білим ведмедем'],
		['зубна щітка', 'acc', form('f'), 'зубну щітку'],
		['синій кит', 'gen', form('m', true), 'синього кита'],
		['лялька-мотанка', 'acc', form('f'), 'ляльку-мотанку'],
		['тітка Галя', 'ins', form('f', true), 'тіткою Галею'],
		['Кривий Ріг', 'loc', form('m', false, false, 'city'), 'Кривому Розі'],
		['Біла Церква', 'loc', form('f', false, false, 'city'), 'Білій Церкві'],
		['Хмельницький', 'loc', form('m', false, false, 'city'), 'Хмельницькому'],
		['Івано-Франківськ', 'gen', form('m', false, false, 'city'), 'Івано-Франківська'],
		['поліцейський', 'ins', form('m', true), 'поліцейським'],
		['дитяча', 'loc', form('f'), 'дитячій'],
		['коти', 'dat', form('m', true, true), 'котам'],
		['коні', 'loc', form('m', true, true), 'конях'],
		['ножі', 'ins', form('m', false, true), 'ножами'],
		['діти', 'ins', form('m', true, true), 'дітьми'],
		['Карпати', 'loc', form('m', false, true), 'Карпатах'],
		["м’яч", 'ins', form('m'), "м’ячем"],
		['Apple', 'loc', form('m'), 'Apple'],
	] as [string, Case, NounForm, string][])('%s in %s is %s', (w, c, f, out) => expect(declineNoun(w, c, f, true)).toBe(out));

	it('uses -у in the locative after у/в/на only', () => {
		expect(declineNoun('сад', 'loc', form('m'), true)).toBe('саду');
		expect(declineNoun('сад', 'loc', form('m'), false)).toBe('саді');
		expect(declineNoun('Крим', 'loc', form('m'), true)).toBe('Криму');
	});
});

describe('Ukrainian adjectives', () => {
	it.each([
		['великий', 'nom', form('f'), 'велика'],
		['великий', 'nom', form('n'), 'велике'],
		['великий', 'loc', form('m'), 'великому'],
		['великий', 'ins', form('f'), 'великою'],
		['великий', 'acc', form('f'), 'велику'],
		['великий', 'acc', form('m', true), 'великого'],
		['великий', 'acc', form('m'), 'великий'],
		['великий', 'gen', form('f'), 'великої'],
		['великий', 'dat', form('f'), 'великій'],
		['великий', 'ins', form('m', false, true), 'великими'],
		['велика', 'nom', form('m'), 'великий'],
		['синій', 'nom', form('f'), 'синя'],
		['синій', 'nom', form('n'), 'синє'],
		['синій', 'gen', form('m'), 'синього'],
		['синій', 'ins', form('f'), 'синьою'],
		['синій', 'loc', form('f'), 'синій'],
		['синя', 'ins', form('m'), 'синім'],
		['домашній', 'gen', form('f'), 'домашньої'],
		['хакі', 'gen', form('f'), 'хакі'],
		['Великий', 'loc', form('m'), 'Великому'],
	] as [string, Case, NounForm, string][])('%s in %s → %s', (a, c, f, out) => expect(declineAdjective(a, c, f)).toBe(out));

	it('knows genders and plurals', () => {
		expect(genderOf('кішка')).toBe('f');
		expect(genderOf('кіт')).toBe('m');
		expect(genderOf('вікно')).toBe('n');
		expect(genderOf('ніч')).toBe('f');
		expect(genderOf('радість')).toBe('f');
		expect(genderOf('гість')).toBe('m');
		expect(genderOf('кінь')).toBe('m');
		expect(genderOf('сіль')).toBe('f');
		expect(genderOf('собака')).toBe('m');
		expect(genderOf('Петро', true)).toBe('m');
		expect(genderOf('Дніпро')).toBe('n');
		expect(genderOf('весілля')).toBe('n');
		expect(genderOf('кошеня')).toBe('n');
		expect(genderOf('Умань')).toBe('f');
		expect(pluralOf('кіт')).toBe('коти');
		expect(pluralOf('стіл')).toBe('столи');
		expect(pluralOf('книга')).toBe('книги');
		expect(pluralOf('груша')).toBe('груші');
		expect(pluralOf('вікно')).toBe('вікна');
		expect(pluralOf('море')).toBe('моря');
		expect(pluralOf('кінь')).toBe('коні');
		expect(pluralOf('ніж')).toBe('ножі');
		expect(pluralOf('огірок')).toBe('огірки');
		expect(pluralOf('олівець')).toBe('олівці');
		expect(pluralOf('герой')).toBe('герої');
		expect(pluralOf('історія')).toBe('історії');
		expect(pluralOf('кошеня')).toBe('кошенята');
		expect(pluralOf('друг')).toBe('друзі');
		expect(pluralOf('білий ведмідь')).toBe('білі ведмеді');
	});
});

describe('Ukrainian blanks', () => {
	it('gives every word type a hint and wand words', () => {
		for (const [label, category] of Object.entries(CATEGORIES)) {
			expect(getPromptDescription(label, 'uk')).toBe(category.hint);
			expect(getPromptFill(label, 'uk')).not.toBe('');
		}
	});

	it('keeps titles with a comma whole', () => {
		expect(CATEGORIES.пісня.words).toContain('«Ой, у лузі червона калина»');
	});

	it('understands other ways of writing a word type', () => {
		expect(getPromptDescription("Ім'я", 'uk')).toBe(CATEGORIES["ім'я"].hint);
		expect(getPromptDescription('Імʼя', 'uk')).toBe(CATEGORIES["ім'я"].hint);
		expect(getPromptDescription('Ім’я 2', 'uk')).toBe(CATEGORIES["ім'я"].hint);
		expect(getPromptDescription("Чоловіче ім'я 1", 'uk')).toBe(CATEGORIES["чоловіче ім'я"].hint);
		expect(getPromptDescription('Тварина 1', 'uk')).toBe(CATEGORIES.тварина.hint);
		expect(getPromptDescription('Твоя улюблена їжа', 'uk')).toBe(CATEGORIES.їжа.hint);
		expect(getPromptDescription('Річ', 'uk')).toBe(CATEGORIES.іменник.hint);
		expect(getPromptDescription("Ім'я дівчинки", 'uk')).toBe(CATEGORIES["жіноче ім'я"].hint);
		expect(getPromptDescription('Animal', 'uk')).toBe(CATEGORIES.тварина.hint);
		expect(getPromptDescription('Xyzzy', 'uk')).toBe('');
		expect(getPromptDescription('Тварини', 'uk')).toContain('У множині');
		expect(getPromptDescription('Тварина мн.', 'uk')).toContain('У множині');
		expect(getPromptDescription('Фрукт мн. 2', 'uk')).toContain('У множині');
		expect(getPromptFill('Тварина мн.', 'uk')).not.toBe('');
	});
});

describe('Ukrainian stories', () => {
	it('declines nouns after prepositions', () => {
		expect(story('Ми зустрілися у (Місце).', 'школа')).toBe('Ми зустрілися в школі.');
		expect(story('Він прийшов з (Тварина).', 'кіт')).toBe('Він прийшов із котом.');
		expect(story('Вона прийшла з (Тварина).', 'кішка')).toBe('Вона прийшла з кішкою.');
		expect(story('Подарунок для (Родич).', 'бабуся')).toBe('Подарунок для бабусі.');
		expect(story('Лист від (Чоловіче ім’я).', 'Тарас')).toBe('Лист від Тараса.');
		expect(story('Ми говорили про (Тварина).', 'кіт')).toBe('Ми говорили про кота.');
		expect(story('Кіт спить на (Меблі).', 'шафа')).toBe('Кіт спить на шафі.');
		expect(story('Ми гуляли у (Місце).', 'сад')).toBe('Ми гуляли в саду.');
		expect(story('Ми відпочивали в (Місце).', 'пляж')).toBe('Ми відпочивали на пляжі.');
		expect(story('Ми поїхали в {з}(Місце).', 'дача')).toBe('Ми поїхали на дачу.');
		expect(story('Він живе у (Місто).', 'Львів')).toBe('Він живе у Львові.');
		expect(story('Вона живе у (Місто).', 'Одеса')).toBe('Вона живе в Одесі.');
		expect(story('Наш кіт в (Місто).', 'Харків')).toBe('Наш кіт у Харкові.');
		expect(story('Сестра живе у (Місто).', 'Харків')).toBe('Сестра живе в Харкові.');
		expect(story('Мама живе у (Країна).', 'Україна')).toBe('Мама живе в Україні.');
		expect(story('У (Місто) холодно.', 'Токіо')).toBe('У Токіо холодно.');
		expect(story('Ми прилетіли з {р}(Місто).', 'Київ')).toBe('Ми прилетіли з Києва.');
		expect(story('Ми прилетіли з {р}(Країна).', 'Єгипет')).toBe('Ми прилетіли з Єгипту.');
		expect(story('Він вибіг з {р}(Будівля).', 'школа')).toBe('Він вибіг зі школи.');
		expect(story('Вона приїхала з {р}(Місце).', 'село')).toBe('Вона приїхала із села.');
		expect(story('Мама прийшла з (Іменник).', 'сир')).toBe('Мама прийшла із сиром.');
		expect(story('Кіт сидить під (Меблі).', 'стіл')).toBe('Кіт сидить під столом.');
		expect(story('після (Їжа)', 'борщ')).toBe('після борщу');
		expect(story('без (Іменник)', 'стіл')).toBe('без стола');
		expect(story('протягом (Іменник)', 'день')).toBe('протягом дня');
		expect(story('Він їде через (Місто).', 'Київ')).toBe('Він їде через Київ.');
		expect(story('з (Тварина мн.)', 'коти')).toBe('з котами');
		expect(story('на (Тварина мн.)', 'коні')).toBe('на конях');
		expect(story('з (Казкова істота мн.)', 'зомбі')).toBe('із зомбі');
		expect(story('у (Місце)', 'Apple Store')).toBe('в Apple Store');
	});

	it('follows markers and hides them', () => {
		expect(story("Він з'їв {з}(Їжа).", 'котлета')).toBe("Він з'їв котлету.");
		expect(story('Я побачила {з}(Тварина).', 'кіт')).toBe('Я побачила кота.');
		expect(story('Я побачила {з}(Іменник).', 'стіл')).toBe('Я побачила стіл.');
		expect(story('Він пішов у {з}(Місце).', 'школа')).toBe('Він пішов у школу.');
		expect(story('Немає {р}(Іменник).', 'сир')).toBe('Немає сиру.');
		expect(story('Подарували {д}(Родич) торт.', 'тато')).toBe('Подарували татові торт.');
		expect(story('Він став {о}(Професія).', 'лікар')).toBe('Він став лікарем.');
		expect(story('Привіт, {к}(Жіноче ім’я)!', 'Олена')).toBe('Привіт, Олено!');
		expect(story("Ой, {к}(Ім'я)!", 'Тарас')).toBe('Ой, Тарасе!');
		expect(story('Дорогий {к}(Родич)!', 'дідусь')).toBe('Дорогий дідусю!');
		expect(story('У {р}(Жіноче ім’я) є кіт.', 'Оля')).toBe('В Олі є кіт.');
		expect(story("Він з'їв {з}(Їжа).")).toBe("Він з'їв Їжа.");
		expect(previewSegments(ukLib("Він з'їв {з}(Їжа) вранці."))).toEqual(["Він з'їв ", null, ' вранці.']);
	});

	it('makes adjectives agree', () => {
		expect(story('з (Прикметник) (Тварина)', 'великий', 'кішка')).toBe('з великою кішкою');
		expect(story('у (Прикметник) (Будівля)', 'великий', 'дім')).toBe('у великому домі');
		expect(story('Там була (Прикметник) (Тварина).', 'червоний', 'корова')).toBe('Там була червона корова.');
		expect(story('з (Прикметник) (Прикметник 2) (Тварина)', 'синій', 'товстий', 'кіт')).toBe('із синім товстим котом');
		expect(story('Він одягає {з}(Прикметник) (Одяг).', 'смердючий', 'шуба')).toBe('Він одягає смердючу шубу.');
		expect(story('Він зустрічає {з}(Прикметник) (Казкова істота).', 'страшний', 'перевертень')).toBe('Він зустрічає страшного перевертня.');
		expect(story('(Тварина) — дуже (Прикметник).', 'кішка', 'товстий')).toBe('кішка — дуже товста.');
		expect(story('(Іменник) — (Колір).', 'вікно', 'синій')).toBe('вікно — синє.');
		expect(story('Раптом у кімнату заходить (Тварина).', 'кішка')).toBe('Раптом у кімнату заходить кішка.');
		expect(story('Ой, {к}(Прикметник) (Жіноче ім’я)!', 'дорогий', 'Олена')).toBe('Ой, дорога Олено!');
	});

	it('handles the other prepositions, places and odd answers', () => {
		expect(story('Ми гуляли по (Місце).', 'парк')).toBe('Ми гуляли по парку.');
		expect(story('при (Тварина)', 'кіт')).toBe('при котові');
		expect(story('Дід сидить на (Тварина).', 'кінь')).toBe('Дід сидить на коневі.');
		expect(story('Взимку ми у (Місто).', 'Буковель')).toBe('Взимку ми в Буковелі.');
		expect(story('Ми на (Місце).', 'полонина')).toBe('Ми на полонині.');
		expect(story('Ми у (Місце).', 'Полтавщина')).toBe('Ми на Полтавщині.');
		expect(story('Кіт ховається за (Меблі).', 'диван')).toBe('Кіт ховається за диваном.');
		expect(story('Я зроблю це за {з}(Проміжок часу).', 'годину')).toBe('Я зроблю це за годину.');
		expect(story('між (Іменник) і (Іменник 2)', 'стіл', 'шафа')).toBe('між столом і шафа');
		expect(story('між (Іменник) і {о}(Іменник 2)', 'стіл', 'шафа')).toBe('між столом і шафою');
		expect(story('Ой, {к}(Прикметник) (Родич)!', 'любий', 'дідусь')).toBe('Ой, любий дідусю!');
		expect(story('з (Тварина)', 'Pikachu')).toBe('з Pikachu');
		expect(story('з (Тварина)', 'блябля')).toBe('з бляблею');
		expect(story('у (Місце)', '123')).toBe('у 123');
		expect(story('з (Родич)', 'тітка Галя')).toBe('з тіткою Галею');
		expect(story('у (Число) кімнатах', '7')).toBe('у 7 кімнатах');
		expect(story('з (Тварини)', 'коти')).toBe('з котами');
		expect(story('Біля (Будівля) стоїть (Тварина).', 'замок', 'кіт')).toBe('Біля замку стоїть кіт.');
	});

	it('reads a whole story', () => {
		const text =
			'На Різдво (Жіноче ім’я 1) їде до {р}(Родич) у {з}(Місто 1). Вона везе кошик з (Прикметник) (Їжа мн.) і {з}(Тварина). ' +
			'У (Місто 1) їх зустрічає (Тварина 2). «(Вигук)» — каже (Жіноче ім’я 1).';
		expect(story(text, 'Оля', 'бабуся', 'Львів', 'гарячий', 'вареники', 'кіт', 'гусак', 'Ой лишенько!')).toBe(
			'На Різдво Оля їде до бабусі у Львів. Вона везе кошик із гарячими варениками і кота. У Львові їх зустрічає гусак. «Ой лишенько!» — каже Оля.',
		);
	});
});

describe('Ukrainian games after у/в', () => {
	it('keeps у for playing a game, на for being at one', () => {
		expect(story('Ми граємо у {з}(Вид спорту).', 'футбол')).toBe('Ми граємо у футбол.');
		expect(story('Ми були в (Місце).', 'футбол')).toBe('Ми були на футболі.');
		expect(story('Ми йдемо в {з}(Місце).', 'концерт')).toBe('Ми йдемо на концерт.');
	});
});
