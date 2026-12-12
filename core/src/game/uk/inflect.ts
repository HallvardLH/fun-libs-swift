// Ukrainian word forms: nouns and adjectives declined from the form a player types (the nominative) into the case a sentence needs:
// "рука" → "руці", "кіт" → "кота", "Львів" → "Львові", "великий" with a feminine noun in the instrumental → "великою".
// Covers the four declensions with their hard, mixed and soft groups, the vocative (Олено, пане, друже), -ові/-еві for masculine animates
// (котові, на котові), г/к/х → з/ц/с before -і (руці, нозі, мусі), -у locatives (у саду, у парку), -а/-у in the masculine genitive (стола but
// лісу: a word list, suffixes and a default), і → о/е in closed syllables (кіт → кота, ніч → ночі, Львів → Львова), fleeting е/о (день → дня,
// сон → сну), animacy in the accusative and the -ат-/-ят- neuters (кошеня → кошеням).
// Plural nouns are declined in the dative, instrumental and locative, which are regular; the genitive plural isn't (stories avoid it).

export type Case = 'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'loc' | 'voc';
export type Gender = 'm' | 'f' | 'n';

export interface NounForm {
	gender: Gender;
	plural: boolean;
	animate: boolean;
	/** Cities take -а in the genitive ("з Києва"), countries -у ("з Єгипту"). */
	place?: 'city' | 'country';
}

const VOWELS = 'аеєиіїоуюя';
const MIXED = 'жчшщ';
const syllables = (w: string) => [...w].filter((c) => VOWELS.includes(c)).length;
/** Lowercase, with ʼ and ’ written as '. */
export const norm = (s: string) => s.toLowerCase().replace(/[ʼ’`]/g, "'");
const isCapital = (s: string) => /^[А-ЯІЇЄҐA-Z]/.test(s);
const set = (s: string) => new Set(s.split(', ').map(norm));
/** The case of the letters the word was typed in, where the declined form still has the same letters, and the typed apostrophe. */
function keepCase(word: string, like: string): string {
	const apostrophe = like.match(/[ʼ’']/)?.[0] ?? "'";
	return [...word].map((ch, i) => (ch === "'" ? apostrophe : like[i] && like[i].toLowerCase() === ch && like[i] !== ch ? like[i] : ch)).join('');
}

/** Masculine nouns in -а/-я (they decline like feminine ones but take masculine adjectives). */
export const MASCULINE_A = set('собака, папуга, листоноша, суддя, староста, слуга, лелека, бідолаха, воєвода, Микола, Ілля, Лука, Хома, Сава, Кузьма, Фома, Сірома');
/** Masculine nouns in -о: "тато" → "тата", "Петро" → "Петра". Other capitalized animate words in -о are masculine too. */
const MASCULINE_O = set('тато, дядько, батько, дідо, татко, батечко, вовчисько, Петро, Павло, Дмитро, Марко, Сашко, Михайло, Данило, Юрко, Левко, Гаврило, Сірко');
/** Feminine nouns in -ь or a consonant. Other words in -ь are masculine, except those in -ість/-сть. */
const FEMININE_SOFT = set('сіль, тінь, осінь, мідь, сталь, ожеледь, заметіль, міль, мить, форель, віолончель, кадриль, зелень, пам\'ять, сповідь, повінь, мазь, вісь, печаль, медаль, педаль, модель, акварель, карамель, шинель, рись, лань, мораль, Умань, Русь, путь, розкіш, ніч, піч, річ, подорож, кров, любов, Січ, фальш');
/** Words that don't decline: "кафе", "метро", "кенгуру". */
const INDECLINABLE = set(
	"кафе, кіно, метро, танго, зомбі, леді, хіпі, колібрі, поні, піаніно, доміно, лото, казино, пальто, таксі, кенгуру, шоу, меню, какао, радіо, фото, відео, кімоно, суші, ескімо, желе, пюре, рагу, шимпанзе, фламінго, торнадо, банджо, сомбреро, хобі, депо, бюро, авокадо, манго, ківі, капучино, лате, броколі, смузі, регбі, карате, дзюдо, журі, тофу, укулеле, олів'є, йо-йо, ча-ча-ча, бордо, хакі, беж, міні, максі, Токіо, Чикаго, Онтаріо, Тбілісі, Перу, Чилі, Того, Монако, Баку, Осло, Торонто, Сочі, Малібу, Сан-Франциско, Колорадо, Гаваї",
);
/** Masculine nouns whose stem changes: і → о/е in a closed syllable ("кіт" → "кот-"), fleeting е/о ("день" → "дн-"). */
const STEMS: Record<string, string> = {
	кіт: 'кот', ніс: 'нос', віл: 'вол', стіл: 'стол', ріг: 'рог', рік: 'рок', сік: 'сок', двір: 'двор', вечір: 'вечор', живіт: 'живот', міст: 'мост', кінь: 'кон', ніж: 'нож', біль: 'бол', гість: 'гост', дім: 'дом', лід: 'льод', бік: 'бок', кріт: 'крот', сокіл: 'сокол', вертоліт: 'вертольот', чобіт: 'чобот', федір: 'федор', лебідь: 'лебед', ведмідь: 'ведмед', камінь: 'камен', корінь: 'корен', ремінь: 'ремен', ячмінь: 'ячмен', попіл: 'попел', папір: 'папер', грім: 'гром', поріг: 'порог', пиріг: 'пирог', єдиноріг: 'єдинорог', тхір: 'тхор', кисіль: 'кисел', джміль: 'джмел', куліш: 'кулеш', хутір: 'хутор', кріп: 'кроп', віз: 'воз', небіж: 'небож', ірпінь: 'ірпен', колір: 'кольор', рів: 'ров', захід: 'заход', схід: 'сход', похід: 'поход',
	день: 'дн', тиждень: 'тижн', пень: 'пн', сон: 'сн', пес: 'пс', орел: 'орл', осел: 'осл', козел: 'козл', вітер: 'вітр', бобер: 'бобр', цукор: 'цукр', вогонь: 'вогн', лікоть: 'лікт', ніготь: 'нігт', човен: 'човн', бубон: 'бубн', кашель: 'кашл', вугор: 'вугр', дністер: 'дністр', перстень: 'персн', дятел: 'дятл', півень: 'півн', перевертень: 'перевертн', велетень: 'велетн', соловей: "солов'", єгипет: 'єгипт',
	січень: 'січн', березень: 'березн', квітень: 'квітн', травень: 'травн', червень: 'червн', липень: 'липн', серпень: 'серпн', вересень: 'вересн', жовтень: 'жовтн', грудень: 'грудн',
};
/** Feminine nouns of the third declension whose stem changes in the oblique cases: "ніч" → "ночі", "радість" → "радості". */
const FEMININE_STEMS: Record<string, string> = { ніч: 'ноч', піч: 'печ', сіль: 'сол', осінь: 'осен', річ: 'реч', вісь: 'ос', розкіш: 'розкош' };
/** Words in -ок/-ець that keep their vowel: "урок" → "уроку". */
const KEEP_VOWEL = set('урок, пророк, порок, бік, рок, строк, знак');
/** Masculine nouns in -р that decline as soft: "лікар" → "лікаря", "лікарем". */
const SOFT_R = set('лікар, пекар, кухар, перукар, кобзар, воротар, вратар, секретар, бібліотекар, школяр, пісняр, маляр, столяр, тесляр, бджоляр, гончар, лихвар, ліхтар, календар, вівтар, Ігор, буквар');
/** Inanimate masculine nouns with -а/-я in the genitive (concrete things, tools, fruit, vehicles, days, months). */
const GENITIVE_A = set(
	"стіл, ніж, ключ, м'яч, хліб, торт, пиріг, банан, апельсин, ананас, лимон, кавун, гарбуз, помідор, буряк, баклажан, абрикос, мандарин, гранат, кокос, гриб, горіх, автобус, трамвай, тролейбус, літак, велосипед, вертоліт, гелікоптер, потяг, човен, корабель, автомобіль, мотоцикл, трактор, самокат, скейтборд, віз, комп'ютер, телевізор, степлер, диван, комод, гамак, пуф, тапчан, буфет, шарф, светр, капелюх, чобіт, кожух, фартух, піджак, плащ, барабан, бубон, саксофон, баян, контрабас, синтезатор, акордеон, ксилофон, тромбон, рояль, рюкзак, зуб, ніс, лоб, живіт, язик, лікоть, ніготь, вус, кулак, меч, цвях, лист, зошит, олівець, понеділок, вівторок, четвер, день, тиждень, вечір, місяць, острів, маяк, хмарочос, млин, хлів, бутерброд, гамбургер, кекс, конструктор, калейдоскоп, пазл, робот, гребінець, стілець, пензель, змій, дриль, круасан, еклер, хутір, город, гараж",
);
/** Masculine nouns with -у/-ю in the genitive although a suffix suggests -а ("будинок" → "будинку"). */
const GENITIVE_U = set('будинок, ранок, пісок, замок, ринок, урок, відпочинок, порядок, ярмарок, горошок, часник, пластик, холодець, перець, шашлик, ріг, садок, ставок, сніжок, горщик, майданчик, вершок, рядок, натовп, світанок, сміх');
/** Masculine nouns with -у/-ю in the locative after у/в/на: "у саду", "на мосту", "у Криму". */
const LOCATIVE_U = set('сад, степ, крим, міст, лід, гай, рай, край, бій, дон, мох, дим, рід, пил, луг, шлях');
/** Masculine nouns in г/к/х with -і in the locative, and the consonant changed: "на березі", "у кожусі". Others in г/к/х take -у. */
const LOCATIVE_I = set('берег, кожух, ріг, поріг, вухо');
/** Vocatives that don't follow the rules. */
const VOCATIVES: Record<string, string> = { хлопець: 'хлопче', молодець: 'молодче', кравець: 'кравче', отець: 'отче', тато: 'тату', син: 'сину', дід: 'діду', батько: 'батьку', ілля: 'ілле', мати: 'мамо', бог: 'боже' };
/** Neuters for young animals and children: "кошеня" → "кошеняти", "курча" → "курчати". */
const YOUNG = set('кошеня, цуценя, курча, каченя, теля, лоша, ягня, гусеня, вовченя, дитя, слоненя, ведмежа, лисеня, зайченя, мишеня, порося, левеня, тигреня, жабеня, пташеня, дівча, козеня, гусеня, хлоп\'я');
/** Nouns with irregular singular forms. */
const IRREGULAR: Record<string, Partial<Record<Case, string>>> = {
	"ім'я": { gen: 'імені', dat: 'імені', acc: "ім'я", ins: "ім'ям", loc: 'імені', voc: "ім'я" },
	мати: { gen: 'матері', dat: 'матері', acc: 'матір', ins: "матір'ю", loc: 'матері', voc: 'мамо' },
	вухо: { loc: 'вусі' },
	молоко: { loc: 'молоці' },
	київ: { gen: 'києва', dat: 'києву', ins: 'києвом', loc: 'києві' },
};
/** Irregular plurals. */
const PLURALS: Record<string, string> = { друг: 'друзі', око: 'очі', вухо: 'вуха', людина: 'люди', дитина: 'діти', "ім'я": 'імена', мати: 'матері', курка: 'кури', хазяїн: 'хазяї', селянин: 'селяни', громадянин: 'громадяни', інопланетянин: 'інопланетяни', небо: 'небеса', чудо: 'чудеса', плече: 'плечі', дитя: 'діти', господар: 'господарі' };
/** Plurals whose oblique cases are irregular. */
const PLURAL_OBLIQUE: Record<string, Partial<Record<Case, string>>> = {
	діти: { dat: 'дітям', ins: 'дітьми', loc: 'дітях' },
	люди: { dat: 'людям', ins: 'людьми', loc: 'людях' },
	гроші: { ins: 'грошима' },
	двері: { ins: 'дверима' },
	очі: { ins: 'очима' },
	плечі: { ins: 'плечима' },
	коні: { ins: 'кіньми' },
};

/** Nouns that are only plural: "ножиці", "штани", "гроші". */
export const PLURAL_ONLY = set('ножиці, окуляри, штани, джинси, шорти, гроші, сани, двері, ворота, Карпати, Черкаси, Суми, Чернівці, Бровари, канікули, іменини, шахи, шашки, гойдалки, макарони, чипси, парфуми, вершки, дріжджі, терези, цимбали, граблі, вила, плоскогубці, кліщі, лижі, лінощі, деруни, вечорниці, Гаваї');

/** Nouns that are adjectives in form and decline like them: "поліцейський" → "поліцейським", "дитяча" → "дитячій". */
const SUBSTANTIVES = set('поліцейський, черговий, вартовий, лісничий, рульовий, вожатий, хрещена, хрещений, дитяча, гардеробна, вітальна, операційна, наречений, наречена, коханий, кохана, знайомий, знайома, лютий, учений, вчений');
export const isSubstantive = (word: string) => SUBSTANTIVES.has(norm(word)) || /^[А-ЯІЇЄҐ].*(ськ|цьк|зьк)(ий|е)$/.test(word);
/** The gender of a noun that is an adjective in form, from its ending. */
const substantiveGender = (word: string): Gender => (/[ая]$/.test(word) ? 'f' : /[еє]$/.test(word) ? 'n' : 'm');

/** Neuters in -я after a doubled consonant or an apostrophe: "весілля", "обличчя", "подвір'я". */
const isDoubledNeuter = (w: string) => (/([бвгґджзклмнпрстфхцчшщ])\1я$/.test(w) || /'я$/.test(w)) && !/^(стаття|суддя|ілля|рілля|сім'я|ім'я|мар'я)$/.test(w);
const isYoung = (w: string) => YOUNG.has(w) || /[^аеєиіїоуюя]еня$/.test(w);

/** The gender of a noun in the nominative singular, from its ending. Animate capitalized words in -о are masculine ("Петро"). */
export function genderOf(noun: string, animate = false): Gender {
	const w = norm(noun);
	if (isSubstantive(noun)) return substantiveGender(w);
	if (MASCULINE_A.has(w) || MASCULINE_O.has(w)) return 'm';
	if (w === "ім'я" || isYoung(w) || isDoubledNeuter(w)) return 'n';
	if (w === 'мати') return 'f';
	if (INDECLINABLE.has(w)) return animate ? 'm' : /[ая]$/.test(w) ? 'f' : 'n';
	if (/[ая]$/.test(w)) return 'f';
	if (/о$/.test(w)) return animate && isCapital(noun) ? 'm' : 'n';
	if (/[еєіїую]$/.test(w)) return 'n';
	if (FEMININE_SOFT.has(w) || (/сть$/.test(w) && !/^(гість|тесть)$/.test(w))) return 'f';
	return 'm';
}

/** Whether a typed word looks like a nominative plural ("коти", "книги", "коні") rather than a singular. */
export function looksPlural(noun: string): boolean {
	const w = norm(noun);
	if (PLURAL_ONLY.has(w) || Object.values(PLURALS).includes(w)) return true;
	return /[иії]$/.test(w) && !INDECLINABLE.has(w) && !/^(мати|пані)$/.test(w);
}

/** г к х → з ц с before -і: "рука" → "руц-", "нога" → "ноз-", "муха" → "мус-". */
const soften = (stem: string) => stem.replace(/[гґ]$/, 'з').replace(/к$/, 'ц').replace(/х$/, 'с');
/** The vocative ending before which г к х → ж ч ш: "друг" → "друже", "козак" → "козаче". */
const palatalize = (stem: string) => stem.replace(/г$/, 'ж').replace(/к$/, 'ч').replace(/х$/, 'ш');

/** First declension: feminine and masculine nouns in -а/-я ("рука", "земля", "історія", "Микола"). */
function firstDeclension(w: string, c: Case, form: NounForm, capital: boolean): string {
	const soft = w.endsWith('я');
	const stem = w.slice(0, -1);
	const last = stem.at(-1) ?? '#';
	const afterVowel = soft && (VOWELS.includes(last) || last === "'" || last === 'ь');
	const mixed = !soft && MIXED.includes(last);
	if (soft) {
		const i = afterVowel ? 'ї' : 'і';
		const voc = afterVowel ? `${stem}є` : form.animate ? `${stem}ю` : `${stem}е`;
		return { nom: w, gen: stem + i, dat: stem + i, acc: `${stem}ю`, ins: afterVowel ? `${stem}єю` : `${stem}ею`, loc: stem + i, voc }[c];
	}
	if (mixed) return { nom: w, gen: `${stem}і`, dat: `${stem}і`, acc: `${stem}у`, ins: `${stem}ею`, loc: `${stem}і`, voc: capital ? `${stem}о` : `${stem}е` }[c];
	return { nom: w, gen: `${stem}и`, dat: `${soften(stem)}і`, acc: `${stem}у`, ins: `${stem}ою`, loc: `${soften(stem)}і`, voc: `${stem}о` }[c];
}

/** Third declension: feminine nouns in -ь or a consonant ("ніч", "сіль", "радість", "любов"). */
function thirdDeclension(w: string, c: Case): string {
	const base = w.replace(/ь$/, '');
	const stem = FEMININE_STEMS[w] ?? (/ість$/.test(w) ? `${w.slice(0, -4)}ост` : base);
	const last = base.at(-1) ?? '#';
	const before = base.at(-2) ?? '#';
	// The instrumental keeps the nominative's vowel and doubles a single consonant after a vowel ("ніччю", "сіллю"), or takes ' after a labial or р ("любов'ю").
	const ins = /[бпвмфр]/.test(last) ? `${base}'ю` : VOWELS.includes(before) ? `${base}${last}ю` : `${base}ю`;
	return { nom: w, gen: `${stem}і`, dat: `${stem}і`, acc: w, ins, loc: `${stem}і`, voc: `${stem}е` }[c];
}

/** The stem a masculine noun declines from: "кіт" → "кот", "огірок" → "огірк", "олівець" → "олівц", "Львів" → "Львов", "кінь" → "кон". */
function masculineStem(w: string, capital: boolean): string {
	if (STEMS[w]) return STEMS[w];
	if (/піль$/.test(w)) return `${w.slice(0, -4)}пол`;
	if (/єць$/.test(w)) return `${w.slice(0, -3)}йц`;
	if (/ець$/.test(w) && syllables(w) > 1 && !KEEP_VOWEL.has(w)) return w.at(-4) === 'л' ? `${w.slice(0, -3)}ьц` : `${w.slice(0, -3)}ц`;
	if (/[ьй]$/.test(w)) return w.slice(0, -1);
	if (/ок$/.test(w) && syllables(w) > 1 && !KEEP_VOWEL.has(w)) return `${w.slice(0, -2)}к`;
	if (/їв$/.test(w) && (capital || syllables(w) > 1)) return `${w.slice(0, -2)}єв`;
	if (/[^аеєиіїоуюя]ів$/.test(w) && (capital || syllables(w) > 1)) return `${w.slice(0, -2)}ов`;
	return w;
}

/** Second declension masculine: nouns in a consonant, -ь or -й ("кіт", "кінь", "герой", "ніж"), and animates in -о ("Петро", "тато"). */
function secondDeclension(w: string, c: Case, form: NounForm, locative: boolean, capital: boolean): string {
	const inO = w.endsWith('о');
	const stem = inO ? w.slice(0, -1) : masculineStem(w, capital);
	const last = stem.at(-1) ?? '#';
	const yot = /й$/.test(w) || (w.endsWith('ь') && last === "'") || stem.endsWith("'");
	const soft = !inO && (yot || w.endsWith('ь') || /[еє]ць$/.test(w) || SOFT_R.has(w));
	const mixed = !soft && MIXED.includes(last);
	const a = form.animate || (form.place !== 'country' && (form.place === 'city' || capital || GENITIVE_A.has(w) || (/(ик|ок|ець)$/.test(w) && !GENITIVE_U.has(w))) && !GENITIVE_U.has(w));
	const gen = stem + (soft ? (a ? 'я' : 'ю') : a ? 'а' : 'у');
	const dat = form.animate ? stem + (yot ? 'єві' : soft || mixed ? 'еві' : 'ові') : stem + (soft ? 'ю' : 'у');
	const ins = stem + (yot ? 'єм' : soft || mixed ? 'ем' : 'ом');
	let loc: string;
	if (form.animate) loc = dat;
	else if (locative && LOCATIVE_U.has(w)) loc = stem + (soft ? 'ю' : 'у');
	else if (/бург$/.test(w) || LOCATIVE_I.has(w)) loc = `${soften(stem)}і`;
	else if (!soft && /[гкх]$/.test(stem)) loc = `${stem}у`;
	else loc = stem + (yot ? 'ї' : 'і');
	let voc: string;
	if (VOCATIVES[w]) voc = VOCATIVES[w];
	else if (soft) voc = `${stem}ю`;
	else if (mixed || /(ик|ок|ко|лог)$/.test(w)) voc = `${stem}у`;
	else voc = `${palatalize(stem)}е`;
	return { nom: w, gen, dat, acc: form.animate ? gen : w, ins, loc, voc }[c];
}

/** Second declension neuter: "вікно", "море", "серце", "весілля", and the young-animal neuters "кошеня". */
function neuter(w: string, c: Case): string {
	if (isYoung(w)) return { nom: w, gen: `${w}ти`, dat: `${w}ті`, acc: w, ins: `${w}м`, loc: `${w}ті`, voc: w }[c];
	if (w.endsWith('я')) {
		const stem = w.slice(0, -1);
		const i = stem.endsWith("'") ? 'ї' : 'і';
		return { nom: w, gen: w, dat: `${stem}ю`, acc: w, ins: `${stem}ям`, loc: stem + i, voc: w }[c];
	}
	const stem = w.slice(0, -1);
	const last = stem.at(-1) ?? '#';
	if (w.endsWith('е')) {
		const mixed = MIXED.includes(last);
		return { nom: w, gen: stem + (mixed ? 'а' : 'я'), dat: stem + (mixed ? 'у' : 'ю'), acc: w, ins: `${stem}ем`, loc: `${stem}і`, voc: w }[c];
	}
	return { nom: w, gen: `${stem}а`, dat: `${stem}у`, acc: w, ins: `${stem}ом`, loc: /[гкх]$/.test(last) ? `${stem}у` : `${stem}і`, voc: w }[c];
}

/** One noun (a single word) in a case, singular. */
function declineSingular(noun: string, c: Case, form: NounForm, locative: boolean): string {
	const w = norm(noun);
	if (c === 'nom' || INDECLINABLE.has(w)) return noun;
	if (/^[А-ЯІЇЄҐ]{2,}$/.test(noun) || !/^[а-яіїєґ'-]+$/.test(w)) return noun; // acronyms, Latin letters
	const irregular = IRREGULAR[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	// "лялька-мотанка": both halves of a compound of two nouns in -а/-я decline.
	const halves = noun.match(/^([^-\s]{3,}[ая])-([^-\s]{3,}[ая])$/i);
	if (halves) return `${declineSingular(halves[1], c, form, locative)}-${declineSingular(halves[2], c, form, locative)}`;
	const capital = isCapital(noun);
	let out: string;
	if (w === "ім'я" || isYoung(w) || isDoubledNeuter(w)) out = neuter(w, c);
	else if (/[ая]$/.test(w)) out = firstDeclension(w, c, form, capital);
	else if (/о$/.test(w)) out = form.gender === 'm' && form.animate ? secondDeclension(w, c, form, locative, capital) : neuter(w, c);
	else if (/е$/.test(w)) out = neuter(w, c);
	else if (/[бвгґджзклмнпрстфхцчшщь]$/.test(w) && genderOf(noun, form.animate) === 'f') out = thirdDeclension(w, c);
	else if (/[бвгґджзклмнпрстфхцчшщьй]$/.test(w)) out = secondDeclension(w, c, form, locative, capital);
	else return noun;
	return keepCase(out, noun);
}

/** A nominative plural in the dative, instrumental or locative: "кішки" → "кішкам/кішками/кішках", "коні" → "коням". */
function declinePlural(noun: string, c: Case): string {
	const w = norm(noun);
	if (c !== 'dat' && c !== 'ins' && c !== 'loc') return noun;
	if (INDECLINABLE.has(w) || !/^[а-яіїєґ'-]+$/.test(w)) return noun;
	const irregular = PLURAL_OBLIQUE[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	if (!/[иіїая]$/.test(w)) return noun;
	const stem = w.slice(0, -1);
	const last = stem.at(-1) ?? '#';
	const soft = /[їя]$/.test(w) || (w.endsWith('і') && !MIXED.includes(last));
	return keepCase(stem + { dat: soft ? 'ям' : 'ам', ins: soft ? 'ями' : 'ами', loc: soft ? 'ях' : 'ах' }[c], noun);
}

/** A noun, possibly several words ("білий ведмідь", "тітка Галя"), in a case. Adjectives in it agree with the last word. */
export function declineNoun(phrase: string, c: Case, form: NounForm, locative = false): string {
	const words = phrase.split(/(\s+)/);
	const nounIndex = words.length - 1;
	const lastCapital = isCapital(words[nounIndex] ?? '');
	return words
		.map((word, i) => {
			if (/^\s+$/.test(word) || !word) return word;
			if (isSubstantive(word) && (i === nounIndex || !isAdjective(word))) return declineAdjective(word, c, { ...form, gender: substantiveGender(norm(word)) });
			if (i === nounIndex) return form.plural ? declinePlural(word, c) : declineSingular(word, c, form, locative);
			if (isAdjective(word)) return declineAdjective(word, c, form);
			// "тітка Галя", "кіт Мурчик": a noun before a name declines too.
			if (lastCapital && !isCapital(word) && !form.plural) return declineSingular(word, c, { ...form, gender: genderOf(word, form.animate) }, locative);
			return word;
		})
		.join('');
}

// ----- Adjectives -----

const ADJECTIVE_END = /(ий|ій|а|я|е|є|і)$/;
/** Capitalized adjectives in place names: "Біла Церква", "Кривий Ріг" (those in -ий/-ій are always taken as adjectives). */
const CAPITAL_ADJECTIVES = set('Біла, Нова, Стара, Велика, Мала, Чорна, Червона, Золота, Зелена, Ясна, Свята, Широка, Висока');
/** Nouns in -а/-я that can stand before a name and aren't adjectives: "тітка Галя". */
const NOT_ADJECTIVES = set('мама, бабуся, баба, тітка, сестра, донька, дочка, кума, пані, сусідка, подруга, кішка, собака, корова, коза, качка, мавка, королева, принцеса, фея, відьма, учителька, вчителька');
/** Whether a word looks like a full adjective ("червоний", "синя", "велике"). */
export function isAdjective(word: string): boolean {
	const w = norm(word);
	if (w.length <= 3 || !ADJECTIVE_END.test(w) || INDECLINABLE.has(w) || NOT_ADJECTIVES.has(w)) return false;
	if (isCapital(word)) return /(ий|ій)$/.test(w) || CAPITAL_ADJECTIVES.has(w);
	return true;
}

/** An adjective (in any nominative form) in the form a noun asks for: "великий" + feminine locative → "великій", + plural instrumental → "великими". */
export function declineAdjective(adjective: string, c: Case, form: NounForm): string {
	const w = norm(adjective);
	const m = w.match(ADJECTIVE_END);
	if (!m || INDECLINABLE.has(w)) return adjective;
	const ending = m[1];
	const stem = w.slice(0, -ending.length);
	const soft = ending === 'ій' || ending === 'я' || ending === 'є';
	let out: string;
	if (soft) {
		const table = form.plural
			? { nom: 'і', gen: 'іх', dat: 'ім', acc: form.animate ? 'іх' : 'і', ins: 'іми', loc: 'іх', voc: 'і' }
			: form.gender === 'f'
				? { nom: 'я', gen: 'ьої', dat: 'ій', acc: 'ю', ins: 'ьою', loc: 'ій', voc: 'я' }
				: form.gender === 'n'
					? { nom: 'є', gen: 'ього', dat: 'ьому', acc: 'є', ins: 'ім', loc: 'ьому', voc: 'є' }
					: { nom: 'ій', gen: 'ього', dat: 'ьому', acc: form.animate ? 'ього' : 'ій', ins: 'ім', loc: 'ьому', voc: 'ій' };
		out = table[c];
		// After a vowel the soft sign is й and і is ї: "довгошиїй" → "довгошийого".
		if (VOWELS.includes(stem.at(-1) ?? '#')) out = out.replace(/^ь/, 'й').replace(/^і/, 'ї');
	} else {
		const table = form.plural
			? { nom: 'і', gen: 'их', dat: 'им', acc: form.animate ? 'их' : 'і', ins: 'ими', loc: 'их', voc: 'і' }
			: form.gender === 'f'
				? { nom: 'а', gen: 'ої', dat: 'ій', acc: 'у', ins: 'ою', loc: 'ій', voc: 'а' }
				: form.gender === 'n'
					? { nom: 'е', gen: 'ого', dat: 'ому', acc: 'е', ins: 'им', loc: 'ому', voc: 'е' }
					: { nom: 'ий', gen: 'ого', dat: 'ому', acc: form.animate ? 'ого' : 'ий', ins: 'им', loc: 'ому', voc: 'ий' };
		out = table[c];
	}
	return keepCase(stem + out, adjective);
}

/** The nominative plural of a noun: "кіт" → "коти", "книга" → "книги", "вікно" → "вікна", "кошеня" → "кошенята"; several words agree. */
export function pluralOf(phrase: string): string {
	const words = phrase.split(' ');
	const noun = words.at(-1)!;
	const w = norm(noun);
	const capital = isCapital(noun);
	let plural: string;
	const halves = noun.match(/^([^-\s]{3,}[ая])-([^-\s]{3,}[ая])$/i);
	if (halves) return [...words.slice(0, -1), `${pluralOf(halves[1])}-${pluralOf(halves[2])}`].join(' ');
	if (PLURALS[w]) plural = PLURALS[w];
	else if (INDECLINABLE.has(w) || PLURAL_ONLY.has(w) || isDoubledNeuter(w)) plural = w;
	else if (isSubstantive(noun)) plural = w.replace(ADJECTIVE_END, 'і');
	else if (isYoung(w)) plural = `${w}та`;
	else if (/я$/.test(w)) plural = /[аеєиіїоуюя'ь]я$/.test(w) ? `${w.slice(0, -1)}ї` : `${w.slice(0, -1)}і`;
	else if (/а$/.test(w)) plural = MIXED.includes(w.at(-2) ?? '#') ? `${w.slice(0, -1)}і` : `${w.slice(0, -1)}и`;
	else if (/о$/.test(w)) plural = MASCULINE_O.has(w) ? `${w.slice(0, -1)}и` : `${w.slice(0, -1)}а`;
	else if (/е$/.test(w)) plural = MIXED.includes(w.at(-2) ?? '#') ? `${w.slice(0, -1)}а` : `${w.slice(0, -1)}я`;
	else if (genderOf(noun) === 'f') plural = `${FEMININE_STEMS[w] ?? (/ість$/.test(w) ? `${w.slice(0, -4)}ост` : w.replace(/ь$/, ''))}і`;
	else {
		const stem = masculineStem(w, capital);
		const soft = /[ьй]$/.test(w) || /[еє]ць$/.test(w) || SOFT_R.has(w) || stem.endsWith("'");
		plural = /й$/.test(w) || stem.endsWith("'") ? `${stem}ї` : soft || MIXED.includes(stem.at(-1) ?? '#') ? `${stem}і` : `${stem}и`;
	}
	const form: NounForm = { gender: genderOf(noun), plural: true, animate: false };
	return [...words.slice(0, -1).map((a) => (isAdjective(a) ? declineAdjective(a, 'nom', form) : a)), keepCase(plural, noun)].join(' ');
}
