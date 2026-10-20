// Russian word forms: nouns and adjectives declined from the form a player types (the nominative) into the case a sentence needs:
// "школа" → "школе", "кот" → "кота", "щенок" → "щенком", "большой" with a feminine noun in the prepositional → "большой".
// Covers the regular declensions, fleeting vowels (щенок → щенка), the spelling rules after г к х ж ш ч щ ц and animacy in the accusative.
// Plural nouns are declined in the dative, instrumental and prepositional, which are regular; the genitive plural isn't (stories avoid it).

export type Case = 'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'pre';
export type Gender = 'm' | 'f' | 'n';

export interface NounForm {
	gender: Gender;
	plural: boolean;
	animate: boolean;
}

const VOWELS = 'аеёиоуыэюя';
const VELAR = 'гкх';
const SIBILANT = 'жшчщ';
const syllables = (w: string) => [...w].filter((c) => VOWELS.includes(c)).length;
/** The case of the letters the word was typed in, where the declined form still has the same letters: "санкт-петербурге" like "Санкт-Петербург". */
const keepCase = (word: string, like: string) =>
	[...word].map((ch, i) => (like[i] && like[i].toLowerCase() === ch && like[i] !== ch ? like[i] : ch)).join('');

/** Masculine nouns in -а/-я (they decline like feminine ones but take masculine adjectives). */
export const MASCULINE_A = new Set('папа, дедушка, дядя, мужчина, юноша, дяденька, папочка, мишка, Мишка, дедуля, судья, слуга, староста, воевода, вельможа, богатырь'.split(', '));
/** Masculine nouns in -ь. Other words in -ь are feminine, as are the ones in -ость. */
const MASCULINE_SOFT = new Set(
	'день, гость, конь, оборотень, корень, парень, пельмень, шампунь, стиль, ячмень, кремень, бюллетень, Кремль, тополь, щавель, картофель, кисель, вратарь, медведь, лось, тюлень, гусь, голубь, зверь, словарь, календарь, автомобиль, рояль, портфель, дождь, огонь, ноготь, локоть, путь, корабль, руль, король, царь, слепень, олень, червь, карась, лебедь, окунь, угорь, шмель, журавль, снегирь, рубль, уголь, ремень, якорь, фонарь, букварь, гвоздь, январь, февраль, апрель, июнь, июль, сентябрь, октябрь, ноябрь, декабрь, кашель, камень, пень, ливень, вихрь, Игорь'
		.split(', '),
);
/** Words that don't decline: "кофе", "метро", "кенгуру". Most words in -и, -у, -ю and -о from other languages don't either. */
const INDECLINABLE = new Set('кофе, кино, метро, зомби, леди, хиппи, колибри, денди, пианино, домино, лото, казино, пальто, кафе, такси, кенгуру, пони, шоу, меню, какао, радио, фото, видео, кимоно, суши, эскимо, желе, пюре, рагу, шимпанзе, фламинго, торнадо, банджо, сомбреро, хобби, депо, бюро, авокадо, манго, киви, капучино, латте, эмодзи, Сочи, Токио, Тбилиси, Перу, Чили, Того, Монако, Онтарио'
	.split(', ')
	.map((w) => w.toLowerCase()));
/** Nouns whose stem changes: "день" → "дн-", "лев" → "льв-", "ребёнок" (plural "дети"). */
const STEMS: Record<string, string> = { день: 'дн', лев: 'льв', рот: 'рт', сон: 'сн', лоб: 'лб', ветер: 'ветр', угол: 'угл', орёл: 'орл', осёл: 'осл', козёл: 'козл', котёл: 'котл', ковёр: 'ковр', муравей: 'муравь', воробей: 'воробь', соловей: 'соловь', ручей: 'ручь', палец: 'пальц', заяц: 'зайц', боец: 'бойц', кашель: 'кашл', ноготь: 'ногт', локоть: 'локт', уголь: 'угл', ремень: 'ремн', камень: 'камн', оборотень: 'оборотн', египет: 'египт', бубен: 'бубн', корень: 'корн', парень: 'парн', кремень: 'кремн', пень: 'пн', ливень: 'ливн', угорь: 'угр', шмель: 'шмел', червь: 'черв', огонь: 'огн', ребёнок: 'ребёнк', котёнок: 'котёнк' };
/** Words in -ок/-ек/-ец that keep their vowel: "урок" → "урока". */
const KEEP_VOWEL = new Set('урок, восток, игрок, поток, порок, пророк, сок, бок, рок, срок, ток, клок, человек, век, чек, брелок, грек'
	.split(', '));
/** Irregular plurals. */
export const PLURALS: Record<string, string> = { глаз: 'глаза', дом: 'дома', город: 'города', стул: 'стулья', друг: 'друзья', брат: 'братья', сын: 'сыновья', ребёнок: 'дети', человек: 'люди', ухо: 'уши', цветок: 'цветы', котёнок: 'котята', ребенок: 'дети', лист: 'листья', дерево: 'деревья', перо: 'перья', учитель: 'учителя', доктор: 'доктора', повар: 'повара', поезд: 'поезда', остров: 'острова', паспорт: 'паспорта', берег: 'берега', бок: 'бока', рукав: 'рукава', колено: 'колени', плечо: 'плечи', яблоко: 'яблоки', небо: 'небеса', чудо: 'чудеса', время: 'времена', имя: 'имена', мать: 'матери', дочь: 'дочери', муж: 'мужья', хозяин: 'хозяева', англичанин: 'англичане', гражданин: 'граждане', цыплёнок: 'цыплята', медвежонок: 'медвежата', утёнок: 'утята', поросёнок: 'поросята', щенок: 'щенки', мышь: 'мыши', кот: 'коты' };
/** Plurals whose oblique cases are irregular. */
const PLURAL_OBLIQUE: Record<string, Partial<Record<Case, string>>> = {
	дети: { dat: 'детям', ins: 'детьми', pre: 'детях' },
	люди: { dat: 'людям', ins: 'людьми', pre: 'людях' },
	деньги: { dat: 'деньгам', ins: 'деньгами', pre: 'деньгах' },
};
/** Nouns with irregular singular forms. */
const IRREGULAR: Record<string, Partial<Record<Case, string>>> = {
	время: { gen: 'времени', dat: 'времени', acc: 'время', ins: 'временем', pre: 'времени' },
	имя: { gen: 'имени', dat: 'имени', acc: 'имя', ins: 'именем', pre: 'имени' },
	мать: { gen: 'матери', dat: 'матери', acc: 'мать', ins: 'матерью', pre: 'матери' },
	дочь: { gen: 'дочери', dat: 'дочери', acc: 'дочь', ins: 'дочерью', pre: 'дочери' },
	путь: { gen: 'пути', dat: 'пути', acc: 'путь', ins: 'путём', pre: 'пути' },
	церковь: { gen: 'церкви', dat: 'церкви', acc: 'церковь', ins: 'церковью', pre: 'церкви' },
	любовь: { gen: 'любви', dat: 'любви', acc: 'любовь', ins: 'любовью', pre: 'любви' },
};

/** Nouns that are only plural: "пельмени", "ножницы", "очки". */
export const PLURAL_ONLY = new Set('пельмени, ножницы, очки, брюки, джинсы, шорты, деньги, сани, щи, часы, качели, шахматы, шашки, макароны, чипсы, духи, обои, ворота, сливки, дрожжи, весы, каникулы, именины, похороны, сутки'.split(', '));

/** The gender of a noun in the nominative singular, from its ending. */
export function genderOf(noun: string): Gender {
	const w = noun.toLowerCase();
	if (SUBSTANTIVES.has(w)) return substantiveGender(w);
	if (MASCULINE_A.has(w)) return 'm';
	if (/мя$/.test(w)) return 'n';
	if (w === 'кофе' || w === 'кенгуру' || w === 'пони' || w === 'шимпанзе' || w === 'фламинго') return 'm';
	if (/[ая]$/.test(w)) return 'f';
	if (/[оеё]$/.test(w)) return 'n';
	if (/ь$/.test(w)) return MASCULINE_SOFT.has(noun) || MASCULINE_SOFT.has(w) || /(тель|арь)$/.test(w) ? 'm' : 'f';
	if (/[иую]$/.test(w)) return 'n';
	return 'm';
}

/** Whether a typed word looks like a nominative plural ("коты", "книги", "окна") rather than a singular. */
export function looksPlural(noun: string): boolean {
	const w = noun.toLowerCase();
	if (PLURAL_ONLY.has(w) || Object.values(PLURALS).includes(w)) return true;
	return /[ыи]$/.test(w) && !INDECLINABLE.has(w) && !/(ий|ый)$/.test(w);
}

/** Masculine nouns that end in stressed -у after в/на: "на шкафу", "в лесу", "в саду". */
const LOCATIVE_U: Record<string, string> = Object.fromEntries(
	'шкаф, лес, сад, мост, нос, пол, берег, снег, лёд:льду, глаз, рот:рту, год, бок, край:краю, ряд, порт, пруд, круг, бал, мох:мху, угол:углу, лоб:лбу, дым, жар, луг, плен, рай:раю, тыл, пруд, Дон, Крым'
		.split(', ')
		.map((e) => {
			const [w, form] = e.split(':');
			return [w.toLowerCase(), form ?? `${w.toLowerCase()}у`];
		}),
);

/** The stem a masculine noun declines from: "щенок" → "щенк", "огурец" → "огурц", "стол" → "стол". */
function mascStem(w: string): string {
	if (STEMS[w]) return STEMS[w];
	if (/(ок|ек|ёк)$/.test(w) && syllables(w) > 1 && !KEEP_VOWEL.has(w) && !/сток$/.test(w)) {
		const before = w.at(-3) ?? '';
		return VOWELS.includes(before) ? `${w.slice(0, -2)}йк` : `${w.slice(0, -2)}к`;
	}
	if (/ец$/.test(w) && syllables(w) > 1 && !KEEP_VOWEL.has(w)) {
		const before = w.at(-3) ?? '';
		return VOWELS.includes(before) ? `${w.slice(0, -2)}йц` : `${w.slice(0, -2)}ц`;
	}
	return w;
}

/** -ы, or -и after г к х ж ш ч щ: "книги", "мыши". */
const y = (stem: string) => (VELAR.includes(stem.at(-1)!) || SIBILANT.includes(stem.at(-1)!) ? 'и' : 'ы');
/** -ой/-ом, or -ей/-ем after ж ш ч щ ц in longer words (stress usually off the ending): "товарищем", but "ножом". */
const o = (stem: string, word: string) => (/[жшчщц]$/.test(stem) && syllables(word) > 1 ? 'е' : 'о');

/** One noun (a single word) in a case, singular. */
function declineSingular(noun: string, c: Case, animate: boolean): string {
	const w = noun.toLowerCase();
	if (c === 'nom' || INDECLINABLE.has(w) || INDECLINABLE.has(noun)) return noun;
	if (/^[A-ZА-ЯЁ]{2,}$/.test(noun) || !/^[а-яё-]+$/.test(w)) return noun; // acronyms, Latin letters
	const irregular = IRREGULAR[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	let out: string;
	if (/[ая]$/.test(w) && !/мя$/.test(w)) {
		const soft = w.endsWith('я');
		const stem = w.slice(0, -1);
		const ia = /ия$/.test(w);
		const forms: Record<Exclude<Case, 'nom'>, string> = soft
			? { gen: `${stem}и`, dat: ia ? `${stem}и` : `${stem}е`, acc: `${stem}ю`, ins: `${stem}ей`, pre: ia ? `${stem}и` : `${stem}е` }
			: { gen: stem + y(stem), dat: `${stem}е`, acc: `${stem}у`, ins: `${stem}${o(stem, w)}й`, pre: `${stem}е` };
		out = forms[c];
	} else if (/[оеё]$/.test(w)) {
		const soft = !w.endsWith('о') && !/[жшчщц]е$/.test(w);
		const stem = w.slice(0, -1);
		const ie = /ие$/.test(w);
		const forms: Record<Exclude<Case, 'nom'>, string> = soft
			? { gen: `${stem}я`, dat: `${stem}ю`, acc: w, ins: `${stem}ем`, pre: ie ? `${stem}и` : `${stem}е` }
			: { gen: `${stem}а`, dat: `${stem}у`, acc: w, ins: `${stem}${o(stem, w)}м`, pre: `${stem}е` };
		out = forms[c];
	} else if (w.endsWith('ь') && genderOf(noun) === 'f') {
		const stem = w.slice(0, -1);
		out = { gen: `${stem}и`, dat: `${stem}и`, acc: w, ins: `${stem}ью`, pre: `${stem}и` }[c];
	} else if (/[ьй]$/.test(w)) {
		const stem = STEMS[w] ?? w.slice(0, -1);
		const ii = /ий$/.test(w);
		const forms: Record<Exclude<Case, 'nom'>, string> = { gen: `${stem}я`, dat: `${stem}ю`, acc: animate ? `${stem}я` : w, ins: `${stem}ем`, pre: ii ? `${stem}и` : `${stem}е` };
		out = forms[c];
	} else if (/[бвгджзклмнпрстфхцчшщ]$/.test(w)) {
		const stem = mascStem(w);
		const forms: Record<Exclude<Case, 'nom'>, string> = { gen: `${stem}а`, dat: `${stem}у`, acc: animate ? `${stem}а` : w, ins: `${stem}${o(stem, w)}м`, pre: `${stem}е` };
		out = forms[c];
	} else {
		return noun;
	}
	return keepCase(out, noun);
}

/** A nominative plural in the dative, instrumental or prepositional: "кошки" → "кошкам/кошками/кошках", "кони" → "коням". */
function declinePlural(noun: string, c: Case): string {
	const w = noun.toLowerCase();
	if (c === 'nom' || c === 'acc' || c === 'gen' || INDECLINABLE.has(w)) return noun;
	const irregular = PLURAL_OBLIQUE[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	if (!/[ыиая]$/.test(w)) return noun;
	const stem = w.slice(0, -1);
	const last = stem.at(-1) ?? '';
	const soft = w.endsWith('я') || (w.endsWith('и') && !VELAR.includes(last) && !SIBILANT.includes(last) && last !== 'ц');
	const ending = { dat: soft ? 'ям' : 'ам', ins: soft ? 'ями' : 'ами', pre: soft ? 'ях' : 'ах' }[c];
	// "-ья" plurals ("стулья", "друзья") keep their ь: "стульям".
	return keepCase(stem + ending, noun);
}

/** Nouns that are adjectives in form and decline like them: "пожарный" → "пожарным", "столовая" → "столовой". */
const SUBSTANTIVES = new Set('пожарный, полицейский, учёный, ученый, рабочий, дежурный, вожатый, портной, рулевой, часовой, лесничий, домовой, водяной, леший, мороженое, животное, насекомое, заливное, жаркое, сладкое, первое, второе, ванная, гостиная, прихожая, столовая, кондитерская, парикмахерская, горничная, запятая, борзая, мостовая'.split(', '));
export const isSubstantive = (word: string) => SUBSTANTIVES.has(word.toLowerCase());

/** The gender of a noun that is an adjective in form, from its ending. */
const substantiveGender = (word: string): Gender => (/(ая|яя)$/.test(word) ? 'f' : /(ое|ее)$/.test(word) ? 'n' : 'm');

/** A noun, possibly several words ("белый медведь"), in a case. Adjectives in it agree with the last word. */
export function declineNoun(phrase: string, c: Case, form: NounForm, locative = false): string {
	const words = phrase.split(/(\s+)/);
	const nounIndex = words.length - 1;
	return words
		.map((word, i) => {
			if (/^\s+$/.test(word) || !word) return word;
			if (i === nounIndex && isSubstantive(word)) return declineAdjective(word, c, { ...form, gender: substantiveGender(word.toLowerCase()) });
			const u = locative && c === 'pre' && !form.plural ? LOCATIVE_U[word.toLowerCase()] : undefined;
			if (i === nounIndex && u) return keepCase(u, word);
			if (i === nounIndex) return form.plural ? declinePlural(word, c) : declineSingular(word, c, form.animate);
			return isAdjective(word) ? declineAdjective(word, c, form) : word;
		})
		.join('');
}

// ----- Adjectives -----

const ADJECTIVE_END = /(ый|ий|ой|ая|яя|ое|ее|ые|ие|ую|юю)$/;
/** Whether a word looks like a full adjective ("красный", "синяя", "большое"). */
export const isAdjective = (word: string) => ADJECTIVE_END.test(word.toLowerCase()) && word.length > 3 && !/^[А-ЯЁ]/.test(word);

/** An adjective (in any nominative form) in the form a noun asks for: "большой" + feminine prepositional → "большой", + plural dative → "большим". */
export function declineAdjective(adjective: string, c: Case, form: NounForm): string {
	const w = adjective.toLowerCase();
	const m = w.match(ADJECTIVE_END);
	if (!m) return adjective;
	const ending = m[1];
	const stem = w.slice(0, -2);
	const last = stem.at(-1) ?? '';
	// Soft stems ("синий") have -ий/-яя/-ее/-ие after a consonant that isn't г к х ж ш ч щ ц.
	const soft = /^(ий|яя|ее|ие|юю)$/.test(ending) && !VELAR.includes(last) && !SIBILANT.includes(last) && last !== 'ц';
	const i = (VELAR + SIBILANT).includes(last) || soft; // ы → и
	// Unstressed о → е after ж ш ч щ ц ("хорошего"); a typed -ой means the ending is stressed and keeps о ("большого").
	const e = soft || ((SIBILANT.includes(last) || last === 'ц') && ending !== 'ой');
	const Y = i ? 'и' : 'ы';
	const O = e ? 'е' : 'о';
	const A = soft ? 'я' : 'а';
	const U = soft ? 'ю' : 'у';
	let out: string;
	if (form.plural) {
		out = { nom: `${Y}е`, gen: `${Y}х`, dat: `${Y}м`, acc: form.animate ? `${Y}х` : `${Y}е`, ins: `${Y}ми`, pre: `${Y}х` }[c];
	} else if (form.gender === 'f') {
		out = { nom: `${A}я`, gen: `${O}й`, dat: `${O}й`, acc: `${U}ю`, ins: `${O}й`, pre: `${O}й` }[c];
	} else {
		const nom = form.gender === 'n' ? `${O}е` : ending === 'ой' ? 'ой' : `${Y}й`;
		const gen = `${O}го`;
		out = { nom, gen, dat: `${O}му`, acc: form.gender === 'm' && form.animate ? gen : nom, ins: `${Y}м`, pre: `${O}м` }[c];
	}
	return keepCase(stem + out, adjective);
}

/** The nominative plural of a noun: "кот" → "коты", "книга" → "книги", "окно" → "окна", "щенок" → "щенки"; several words agree. */
export function pluralOf(phrase: string): string {
	const words = phrase.split(' ');
	const noun = words.at(-1)!;
	const w = noun.toLowerCase();
	let plural: string;
	if (PLURALS[w]) plural = PLURALS[w];
	else if (INDECLINABLE.has(w) || PLURAL_ONLY.has(w)) plural = w;
	else if (/ия$/.test(w)) plural = `${w.slice(0, -1)}и`;
	else if (/а$/.test(w)) plural = w.slice(0, -1) + y(w.slice(0, -1));
	else if (/[яьй]$/.test(w)) plural = `${STEMS[w] ?? w.slice(0, -1)}и`;
	else if (/о$/.test(w)) plural = /[кгх]о$/.test(w) ? `${w.slice(0, -1)}и` : `${w.slice(0, -1)}а`;
	else if (/е$/.test(w)) plural = `${w.slice(0, -1)}я`;
	else {
		const stem = mascStem(w);
		plural = stem + y(stem);
	}
	const form: NounForm = { gender: genderOf(noun), plural: true, animate: false };
	return [...words.slice(0, -1).map((a) => (isAdjective(a) ? declineAdjective(a, 'nom', form) : a)), keepCase(plural, noun)].join(' ');
}
