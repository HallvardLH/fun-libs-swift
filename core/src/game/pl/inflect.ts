// Polish word forms: nouns and adjectives declined from the form a player types (the nominative) into the case a sentence needs:
// "szkoła" → "szkole", "kot" → "kota", "pies" → "psem", "Kraków" → "Krakowie", "duży" with a feminine noun in the instrumental → "dużą".
// Covers the regular declensions with their consonant changes before -e (ręka → ręce, noga → nodze, siostra → siostrze, kot → kocie),
// fleeting e (pies → psa, ołówek → ołówka, palec → palca), ó → o (stół → stołu), -u or -a in the masculine genitive, -u in the locative
// after k g ch and soft consonants (w parku, w domu, na koniu), animacy in the accusative (widzę kota, widzę stół) and adjectives in every
// gender. Plurals are declined in the dative, instrumental and locative (regular); the accusative is the nominative except for male persons
// (widzę lekarzy), whose genitive is formed from the singular. Other genitive plurals are irregular: only a list of common ones is known.

export type Case = 'nom' | 'gen' | 'dat' | 'acc' | 'ins' | 'loc' | 'voc';
export type Gender = 'm' | 'f' | 'n';

export interface NounForm {
	gender: Gender;
	plural: boolean;
	/** Masculine animate: the accusative is the genitive (widzę kota). */
	animate: boolean;
	/** A person: masculine personal plurals ("lekarze") take the virile forms. */
	person: boolean;
	/** Masculine genitive in -a (true, cities: Krakowa), in -u (false, countries: Egiptu) or from the word (undefined). */
	genA?: boolean;
}

const VOWELS = 'aąeęioóuy';
const LETTERS = /^[a-ząćęłńóśźż-]+$/;
const syllables = (w: string) => [...w].filter((c) => VOWELS.includes(c)).length;
const set = (s: string) => new Set(s.split(', ').map((w) => w.toLowerCase()));
/** The case of the letters the word was typed in, where the declined form still has the same letters: "krakowie" like "Kraków". */
const keepCase = (word: string, like: string) =>
	[...word].map((ch, i) => (like[i] && like[i].toLowerCase() === ch && like[i] !== ch ? like[i] : ch)).join('');

/** Masculine nouns in -a (they decline like feminine ones but take masculine adjectives): "tata", "kierowca". Also every -ista/-ysta. */
export const MASCULINE_A = set('tata, kierowca, sprzedawca, mężczyzna, poeta, kolega, logopeda, Kuba, Barnaba, Kosma, Bonawentura, wojewoda, znawca, obrońca, zdrajca, władca, morderca, astronauta, kosmonauta, kosmita, satelita, tatuś, dziadzia, wujcio, starosta, sędzia, hrabia, książę, despota, idiota, pirata, fajtłapa, łamaga, niezdara, ciapa, sierota, gaduła');
/** Feminine nouns ending in a consonant (other than -ość, which always is): "noc", "mysz", "łódź". */
const FEMININE_CONSONANT = set('noc, mysz, rzecz, twarz, podróż, wieś, sól, krew, brew, marchew, cerkiew, jesień, pieśń, dłoń, gałąź, łódź, Łódź, odpowiedź, kość, nić, płeć, pomoc, moc, stal, sieć, chęć, śmierć, pamięć, myśl, pościel, kolej, zieleń, gołoledź, Wenus, przepaść, oś, gęś, maź, zamieć, jabłoń, pieczeń, przystań, broń, skroń, krtań, sień, pierś, Bydgoszcz, część, cześć, maść, pięść, wieść, opowieść, powieść, złość, sierść, biel, czerń, czerwień, głąb, budowla, brzoskwiń, mosiądz, Ruś, Białoruś, pierś, smycz, tęsknota, mysz, kiść, sól');
/** Masculine nouns in -ść: the others are feminine. */
const MASCULINE_SC = set('gość, liść, teść, chrzest, Gość');
/** Feminine nouns in -i: "pani", "bogini". */
const FEMININE_I = set('pani, bogini, gospodyni, monarchini, mistrzyni, sąsiadka');
/** Neuter nouns in -um, which don't decline in the singular: "muzeum", "akwarium". */
const NEUTER_UM = set('muzeum, liceum, akwarium, centrum, gimnazjum, planetarium, terrarium, technikum, laboratorium, studium, forum, stadium, kryterium, oceanarium, delfinarium, prezydium, audytorium, sympozjum');
/** Words that don't decline: "kakao", "zoo", "kiwi". Most words in -i, -u, -y from other languages don't either. */
const INDECLINABLE = set('jojo, jo-jo, kakao, kiwi, menu, taxi, emu, zoo, sushi, tofu, jury, alibi, boa, hobby, karaoke, Tokio, Chicago, Toronto, Kongo, Peru, Chile, Monako, Ohio, Wenus, zombie, spaghetti, salami, bikini, confetti, graffiti, sudoku, breakdance, disco, polo, karate, judo, rugby, kung-fu, show, safari, quiz, Miami, Hawaje, Tbilisi, Delhi, mango, avocado, latte, cappuccino, espresso, bistro, flamenco, tango-argentino, emoji, puzzle, ufo, UFO, kimono, Kilimandżaro, Ontario, Sapporo, Mississippi, macho, guru, kanoe');
/** Masculine nouns whose stem changes: "pies" → "ps-", "dzień" → "dni-", "ząb" → "zęb-". Stems ending in -i are soft ("dni" → "dnia"). */
const STEMS: Record<string, string> = { pies: 'ps', dzień: 'dni', sen: 'sn', łokieć: 'łokci', paznokieć: 'paznokci', kapeć: 'kapci', ogień: 'ogni', węgiel: 'węgl', orzeł: 'orł', osioł: 'osł', kozioł: 'kozł', kocioł: 'kotł', diabeł: 'diabł', paweł: 'pawł', pędzel: 'pędzl', wróbel: 'wróbl', sweter: 'swetr', cukier: 'cukr', szwagier: 'szwagr', bęben: 'bębn', ząb: 'zęb', dąb: 'dęb', gołąb: 'gołębi', mąż: 'męż', wąż: 'węż', lew: 'lw', mech: 'mch', pień: 'pni', bóbr: 'bobr', żółw: 'żółwi', paw: 'pawi', karp: 'karpi', gwóźdź: 'gwoździ', wrocław: 'wrocławi', radom: 'radomi', styczeń: 'styczni', kwiecień: 'kwietni', sierpień: 'sierpni', wrzesień: 'wrześni', grudzień: 'grudni', październik: 'październik', kaszel: 'kaszl', koniec: 'końc', taniec: 'tańc', budyń: 'budyni', marzec: 'marc', kciuk: 'kciuk', węzeł: 'węzł', kozieł: 'kozł', rożen: 'rożn', okoń: 'okoni', łabędź: 'łabędzi', jastrząb: 'jastrzębi', zając: 'zając', wiatr: 'wiatr', puchar: 'puchar', pociąg: 'pociąg', piec: 'piec', kiep: 'kp' };
/** Words in -ek/-ec that keep their e: "człowiek" → "człowieka". */
const KEEP_E = set('człowiek, wiek, lek, czek, bek, piec, kiec, sedes, Czech, Kopernik, Mielec');
/** Words whose ó stays: "król" → "króla". Others with ó before a last voiced consonant change it to o: "stół" → "stołu", "Kraków" → "Krakowa". */
const KEEP_O = set('chór, ból, król, mózg, zbój, skrót, wtór, Zbój');
/** Masculine inanimate nouns with -a in the genitive (the default is -u, and -a for -ek -ik -yk -ak -ec -acz and for cities). */
const GEN_A = set('ser, chleb, nos, ząb, brzuch, banan, pomidor, kotlet, hamburger, krokiet, arbuz, melon, ananas, brokuł, kalafior, por, seler, parasol, klucz, but, krawat, kapelusz, płaszcz, kalosz, sweter, talerz, korytarz, szpital, kościół, fotel, traktor, helikopter, motocykl, komputer, telewizor, zegar, kaloryfer, śrubokręt, pędzel, gwóźdź, trójkąt, bęben, księżyc, kamień, grzyb, ogień, dzień, mars, jowisz, saturn, uran, neptun, pluton, styczeń, kwiecień, maj, czerwiec, lipiec, sierpień, wrzesień, październik, listopad, grudzień, kapeć, łokieć, paznokieć, miecz, nóż, papieros, dolar, walc, polonez, mazur, tenis, hokej, golf, badminton, węgiel, kocioł, rogal, młot, kosz, koc, pas, orzech, migdał, pantofel, pieróg, maluch, młyn, kożuch, bakłażan, berek, ząbek, rożen, kabanos, kebab, gofr, precel, wafel, kartofel, oscypek, hot dog, tulipan, ogon, guzik, piórnik, scyzoryk, kapelusz, szalik, bałwan');
/** Exceptions with -u: "zamek" → "zamku", "Rzym" → "Rzymu". */
const GEN_U = set('statek, zamek, rynek, budynek, domek, piasek, przystanek, ganek, początek, wypadek, żurek, twarożek, czosnek, groszek, przymrozek, poniedziałek, wtorek, czwartek, piątek, plastik, Bałtyk, Meksyk, smalec, Rzym, Londyn, Madryt, Sopot, Pekin, Kair, Jork, Giewont, Hel, Egipt, Cypr, Irak, Iran, Wierch, smak, znak, przysmak, kiosk, ślub, Wawel, chrzan');
/** Masculine nouns with -u in the dative: "kot" → "kotu" (the others take -owi). */
const DAT_U = set('kot, pies, ojciec, brat, chłopiec, pan, świat, kwiat, chłop, lew, diabeł, osioł');
/** Inanimate masculine nouns whose accusative is the genitive: "zjadł banana", "tańczy walca", "gra w tenisa". */
export const ACC_AS_GEN = set('maluch, bakłażan, berek, banan, pomidor, ogórek, pączek, grzyb, ziemniak, cukierek, lizak, kotlet, hamburger, krokiet, obwarzanek, gołąbek, naleśnik, placek, oscypek, rogal, rogalik, piernik, batonik, wafelek, makowiec, pierniczek, arbuz, melon, ananas, burak, brokuł, kalafior, seler, schabowy, walc, polonez, krakowiak, mazur, oberek, kankan, twist, tenis, hokej, golf, badminton, brydż, papieros, dolar, miś, robot, sernik, kabanos, kartofel, pieróg, wafel, kebab, hot dog, gofr, precel, orzech, cukierek, pierożek');
/** Masculine and neuter nouns with -u in the locative where -e is the rule: "w domu", "o synu". */
const LOC_U = set('dom, syn, pan');
/** Locatives (and feminine datives) with a vowel change: "las" → "lesie", "miasto" → "mieście", "gwiazda" → "gwieździe". */
const LOC: Record<string, string> = { las: 'lesie', miasto: 'mieście', ciasto: 'cieście', lato: 'lecie', świat: 'świecie', obiad: 'obiedzie', kwiat: 'kwiecie', wiatr: 'wietrze', ciało: 'ciele', anioł: 'aniele', kościół: 'kościele', popiół: 'popiele', sąsiad: 'sąsiedzie', gwiazda: 'gwieździe', gniazdo: 'gnieździe', wiara: 'wierze', pizza: 'pizzy', biuro: 'biurze', lustro: 'lustrze', powietrze: 'powietrzu', jezioro: 'jeziorze', mięso: 'mięsie', kolano: 'kolanie' };
/** Nouns with irregular singular forms. */
const IRREGULAR: Record<string, Partial<Record<Case, string>>> = {
	wieś: { gen: 'wsi', dat: 'wsi', acc: 'wieś', ins: 'wsią', loc: 'wsi', voc: 'wsi' },
	krew: { gen: 'krwi', dat: 'krwi', acc: 'krew', ins: 'krwią', loc: 'krwi', voc: 'krwi' },
	brew: { gen: 'brwi', dat: 'brwi', acc: 'brew', ins: 'brwią', loc: 'brwi', voc: 'brwi' },
	marchew: { gen: 'marchwi', dat: 'marchwi', acc: 'marchew', ins: 'marchwią', loc: 'marchwi', voc: 'marchwi' },
	cerkiew: { gen: 'cerkwi', dat: 'cerkwi', acc: 'cerkiew', ins: 'cerkwią', loc: 'cerkwi', voc: 'cerkwi' },
	gałąź: { gen: 'gałęzi', dat: 'gałęzi', acc: 'gałąź', ins: 'gałęzią', loc: 'gałęzi', voc: 'gałęzi' },
	pani: { gen: 'pani', dat: 'pani', acc: 'panią', ins: 'panią', loc: 'pani', voc: 'pani' },
	tydzień: { gen: 'tygodnia', dat: 'tygodniowi', acc: 'tydzień', ins: 'tygodniem', loc: 'tygodniu', voc: 'tygodniu' },
	ksiądz: { gen: 'księdza', dat: 'księdzu', acc: 'księdza', ins: 'księdzem', loc: 'księdzu', voc: 'księże' },
	bóg: { gen: 'boga', dat: 'bogu', acc: 'boga', ins: 'bogiem', loc: 'bogu', voc: 'boże' },
	książę: { gen: 'księcia', dat: 'księciu', acc: 'księcia', ins: 'księciem', loc: 'księciu', voc: 'książę' },
	pan: { voc: 'panie' },
	ojciec: { voc: 'ojcze' },
	chłopiec: { voc: 'chłopcze' },
	człowiek: { voc: 'człowieku' },
	białystok: { gen: 'białegostoku', dat: 'białemustokowi', acc: 'białystok', ins: 'białymstokiem', loc: 'białymstoku', voc: 'białymstoku' },
	cukinia: { gen: 'cukinii', dat: 'cukinii', loc: 'cukinii' },
	ziemia: { gen: 'ziemi', dat: 'ziemi', loc: 'ziemi' },
};

/** Nouns that are only plural: "drzwi", "spodnie", "skrzypce", "Mazury". */
export const PLURAL_ONLY = set('drzwi, spodnie, okulary, nożyczki, sanki, skrzypce, urodziny, imieniny, wakacje, ferie, szachy, warcaby, lody, frytki, majtki, rajstopy, dżinsy, nosze, grabie, widły, plecy, usta, kombinerki, kluski, flaki, pierogi, faworki, kaczuchy, kręgle, organy, dudy, cymbałki, Katowice, Kielce, Gliwice, Tychy, Suwałki, Siedlce, Helsinki, Ateny, Węgry, Niemcy, Włochy, Czechy, Chiny, Indie, Filipiny, Bahamy, Malediwy, Mazury, Tatry, Bieszczady, Alpy, Karkonosze, Pieniny, Beskidy, góry, pieniądze, ludzie, dzieci, wąsy, kapcie, kalosze, pończochy, szelki, tarapaty, plotki, kopytka, placki ziemniaczane, bańki mydlane, skoki narciarskie, gry komputerowe, Stany Zjednoczone');
/** Plurals whose cases are irregular. */
const PLURAL_OBLIQUE: Record<string, Partial<Record<Case, string>>> = {
	ludzie: { gen: 'ludzi', dat: 'ludziom', acc: 'ludzi', ins: 'ludźmi', loc: 'ludziach' },
	dzieci: { gen: 'dzieci', dat: 'dzieciom', ins: 'dziećmi', loc: 'dzieciach' },
	bracia: { gen: 'braci', dat: 'braciom', acc: 'braci', ins: 'braćmi', loc: 'braciach' },
	przyjaciele: { gen: 'przyjaciół', dat: 'przyjaciołom', acc: 'przyjaciół', ins: 'przyjaciółmi', loc: 'przyjaciołach' },
	goście: { gen: 'gości', dat: 'gościom', acc: 'gości', ins: 'gośćmi', loc: 'gościach' },
	konie: { gen: 'koni', ins: 'końmi' },
	pieniądze: { gen: 'pieniędzy', dat: 'pieniądzom', ins: 'pieniędzmi', loc: 'pieniądzach' },
	liście: { gen: 'liści', ins: 'liśćmi' },
	kości: { gen: 'kości', ins: 'kośćmi' },
	oczy: { gen: 'oczu', dat: 'oczom', ins: 'oczami', loc: 'oczach' },
	uszy: { gen: 'uszu', dat: 'uszom', ins: 'uszami', loc: 'uszach' },
	ręce: { gen: 'rąk', dat: 'rękom', ins: 'rękami', loc: 'rękach' },
	niemcy: { gen: 'niemiec', dat: 'niemcom', ins: 'niemcami', loc: 'niemczech' },
	włochy: { gen: 'włoch', dat: 'włochom', ins: 'włochami', loc: 'włoszech' },
	węgry: { gen: 'węgier', dat: 'węgrom', ins: 'węgrami', loc: 'węgrzech' },
	czechy: { gen: 'czech', loc: 'czechach' },
	'stany zjednoczone': { gen: 'stanów zjednoczonych', dat: 'stanom zjednoczonym', ins: 'stanami zjednoczonymi', loc: 'stanach zjednoczonych' },
	'placki ziemniaczane': { gen: 'placków ziemniaczanych', dat: 'plackom ziemniaczanym', ins: 'plackami ziemniaczanymi', loc: 'plackach ziemniaczanych' },
	'bańki mydlane': { gen: 'baniek mydlanych', dat: 'bańkom mydlanym', ins: 'bańkami mydlanymi', loc: 'bańkach mydlanych' },
	'skoki narciarskie': { gen: 'skoków narciarskich', dat: 'skokom narciarskim', ins: 'skokami narciarskimi', loc: 'skokach narciarskich' },
	'gry komputerowe': { gen: 'gier komputerowych', dat: 'grom komputerowym', ins: 'grami komputerowymi', loc: 'grach komputerowych' },
};
/** Genitive plurals of common plural words (the others aren't known, and stories avoid them). */
const PLURAL_GEN: Record<string, string> = Object.fromEntries(
	'drzwi:drzwi, spodnie:spodni, okulary:okularów, nożyczki:nożyczek, sanki:sanek, skrzypce:skrzypiec, urodziny:urodzin, imieniny:imienin, wakacje:wakacji, ferie:ferii, szachy:szachów, warcaby:warcabów, lody:lodów, frytki:frytek, majtki:majtek, rajstopy:rajstop, dżinsy:dżinsów, plecy:pleców, usta:ust, kluski:klusek, flaki:flaków, pierogi:pierogów, faworki:faworków, kręgle:kręgli, organy:organów, katowice:katowic, kielce:kielc, gliwice:gliwic, tychy:tychów, suwałki:suwałk, siedlce:siedlec, helsinki:helsinek, ateny:aten, chiny:chin, indie:indii, filipiny:filipin, bahamy:bahamów, malediwy:malediwów, mazury:mazur, tatry:tatr, bieszczady:bieszczad, alpy:alp, karkonosze:karkonoszy, pieniny:pienin, beskidy:beskidów, góry:gór, koty:kotów, psy:psów, kapcie:kapci, kalosze:kaloszy, kopytka:kopytek, cukierki:cukierków, jabłka:jabłek, gofry:gofrów, dudy:dud, cymbałki:cymbałków, kombinerki:kombinerek, grabie:grabi, kaczuchy:kaczuch, łaskotki:łaskotek, sanki:sanek, puzzle:puzzli, ptaki:ptaków, kwiaty:kwiatów, grzyby:grzybów, pączki:pączków, książki:książek, zabawki:zabawek, misie:misiów, klocki:klocków, babeczki:babeczek, kanapki:kanapek, owoce:owoców, warzywa:warzyw, krowy:krów, kury:kur, dinozaury:dinozaurów, smoki:smoków, duchy:duchów, wampiry:wampirów, kanapy:kanap'
		.split(', ')
		.map((e) => e.split(':')),
);
/** Irregular nominative plurals. */
export const PLURALS: Record<string, string> = { człowiek: 'ludzie', dziecko: 'dzieci', brat: 'bracia', ksiądz: 'księża', przyjaciel: 'przyjaciele', oko: 'oczy', ucho: 'uszy', ręka: 'ręce', dzień: 'dni', tydzień: 'tygodnie', mysz: 'myszy', rzecz: 'rzeczy', niemiec: 'Niemcy', polak: 'Polacy', pan: 'panowie', chłopiec: 'chłopcy', chłopak: 'chłopaki', syn: 'synowie', tata: 'tatusiowie', mąż: 'mężowie', kolega: 'koledzy', mężczyzna: 'mężczyźni', książę: 'książęta', gość: 'goście', teść: 'teściowie', uczeń: 'uczniowie', sąsiad: 'sąsiedzi', czech: 'Czesi', włoch: 'Włosi', francuz: 'Francuzi', rok: 'lata', kość: 'kości', gęś: 'gęsi', nić: 'nici', wieś: 'wsie', liść: 'liście', król: 'królowie', dziadek: 'dziadkowie', wujek: 'wujkowie', ojciec: 'ojcowie', szwagier: 'szwagrowie', pradziadek: 'pradziadkowie', wnuk: 'wnukowie', kuzyn: 'kuzyni', klaun: 'klauni', profesor: 'profesorowie', inżynier: 'inżynierowie', leśniczy: 'leśniczowie', motorniczy: 'motorniczowie', strażak: 'strażacy', sędzia: 'sędziowie', bóg: 'bogowie', kapitan: 'kapitanowie', generał: 'generałowie', burmistrz: 'burmistrzowie', góral: 'górale', rycerz: 'rycerze', pirat: 'piraci', anioł: 'anioły', diabeł: 'diabły', zwierzę: 'zwierzęta', kosmita: 'kosmici', pizza: 'pizze' };
/** Masculine persons whose plural is in -owie (with the stem as declined). */
const OWIE = set('syn, pan, król, mąż, ojciec, dziadek, wujek, teść, szwagier, profesor, inżynier, kapitan, generał, burmistrz, sędzia, pradziadek, wnuk, tata, dziadzia, wujcio, biolog, geolog, archeolog, psycholog, astronom, chirurg, ekonomista');

/** Nouns that are adjectives in form and decline like them: "teściowa" → "teściowej", "Zakopane" → "w Zakopanem", "luty" → "w lutym". */
const SUBSTANTIVES = set('teściowa, bratowa, królowa, synowa, Zakopane, leśniczy, motorniczy, myśliwy, chory, znajomy, służący, luty, Merkury, schabowy, krewny, krewna, dyżurny, woźny, gajowy, Jerzy, Antoni, Ksawery, Ignacy, narzeczony, narzeczona, ukochany, ukochana');
export const isSubstantive = (word: string) => SUBSTANTIVES.has(word.toLowerCase());
const substantiveGender = (word: string): Gender => (/a$/.test(word) ? 'f' : /e$/.test(word) ? 'n' : 'm');

/** The gender of a noun in the nominative singular, from its ending. */
export function genderOf(noun: string): Gender {
	const w = noun.toLowerCase();
	if (isSubstantive(w)) return substantiveGender(w);
	if (MASCULINE_A.has(w) || /(ista|ysta)$/.test(w)) return 'm';
	if (/a$/.test(w)) return 'f';
	if (FEMININE_I.has(w) || /yni$/.test(w)) return 'f';
	if (NEUTER_UM.has(w)) return 'n';
	if (/[oeęiuy]$/.test(w)) return 'n';
	if (!MASCULINE_SC.has(w) && (FEMININE_CONSONANT.has(w) || /ść$/.test(w))) return 'f';
	return 'm';
}

/** Whether a typed word looks like a nominative plural ("koty", "psy", "pierogi") rather than a singular. */
export function looksPlural(noun: string): boolean {
	const w = noun.toLowerCase();
	if (PLURAL_ONLY.has(w) || PLURAL_OBLIQUE[w] || Object.values(PLURALS).some((p) => p.toLowerCase() === w)) return true;
	if (INDECLINABLE.has(w) || isSubstantive(w) || FEMININE_I.has(w) || /yni$/.test(w)) return false;
	return /[yi]$/.test(w) && w.length > 2 && LETTERS.test(w);
}

/** A masculine plural that is a group of men ("lekarze", "policjanci", "synowie") rather than women ("lekarki") or things. */
export function looksVirile(noun: string): boolean {
	const w = noun.toLowerCase();
	if (w === 'dzieci') return false;
	return /(owie|[^k]i|cy|dzy|rzy|arze|erze|orze|sze|cze|że|ele|ludzie|goście|bracia|księża)$/.test(w);
}

// ----- Stems -----

type StemKind = 'hard' | 'velar' | 'soft';

/** Soft final consonants spelled with an i before a vowel: "koń" → "koni-", "łoś" → "łosi-", "łabędź" → "łabędzi-". */
const soften = (stem: string) => stem.replace(/ń$/, 'ni').replace(/ć$/, 'ci').replace(/ś$/, 'si').replace(/ź$/, 'zi');

const kindOf = (stem: string): StemKind => {
	if (/(k|g|ch)$/.test(stem)) return 'velar';
	if (/([^aąeęioóuy]i|[lj]|cz|sz|rz|ż|c|dz|dż)$/.test(stem)) return 'soft';
	return 'hard';
};

/** Feminine nouns whose ó changes: "sól" → "soli", "łódź" → "łodzi". */
const OPEN_O_F = /^(sól|łódź|łódka)$/;
/** ó → o before a last voiced consonant: "stół" → "stoł", "Kraków" → "Krakow", "łódź" → "łodź". */
const openO = (w: string) => (KEEP_O.has(w) ? w : w.replace(/ó(dź|rz|[bdgjłrwzżl])$/, 'o$1'));

/** The stem a masculine noun declines from: "pies" → "ps", "ołówek" → "ołówk", "koń" → "koni", "stół" → "stoł". */
function mascStem(w: string): string {
	if (STEMS[w]) return STEMS[w];
	let stem = w;
	if (/ek$/.test(w) && syllables(w) > 1 && !KEEP_E.has(w)) stem = `${w.slice(0, -2)}k`;
	else if (/iec$/.test(w) && syllables(w) > 1 && !KEEP_E.has(w)) stem = `${w.slice(0, -3).replace(/n$/, 'ń')}c`;
	else if (/rzec$/.test(w) && syllables(w) > 1) stem = `${w.slice(0, -4)}rc`;
	else if (/ec$/.test(w) && syllables(w) > 1 && !KEEP_E.has(w)) stem = `${w.slice(0, -2)}c`;
	else stem = openO(w);
	return soften(stem);
}

/** Hard consonants before the -e of the locative and dative: "kot" → "koci", "ręka" → "ręc", "siostra" → "siostrz", "miasto" → "miaści". */
const BEFORE_E: [RegExp, string][] = [
	[/st$/, 'ści'],
	[/zd$/, 'ździ'],
	[/sn$/, 'śni'],
	[/zn$/, 'źni'],
	[/sł$/, 'śl'],
	[/zł$/, 'źl'],
	[/sm$/, 'śmi'],
	[/ch$/, 'sz'],
	[/k$/, 'c'],
	[/g$/, 'dz'],
	[/r$/, 'rz'],
	[/ł$/, 'l'],
	[/t$/, 'ci'],
	[/d$/, 'dzi'],
	[/s$/, 'si'],
	[/z$/, 'zi'],
	[/n$/, 'ni'],
	[/([mpbwf])$/, '$1i'],
];
const beforeE = (stem: string) => {
	const rule = BEFORE_E.find(([re]) => re.test(stem));
	return rule ? stem.replace(rule[0], rule[1]) : stem;
};

// ----- Singular -----

function masculine(w: string, c: Case, form: NounForm, typed: string): string {
	const stem = mascStem(w);
	const kind = kindOf(stem);
	const capital = /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(typed);
	const suffixA = /(ek|ik|yk|ak|ec|acz)$/.test(w);
	const genA = GEN_A.has(w) || ACC_AS_GEN.has(w) || (!GEN_U.has(w) && (form.genA ?? (suffixA || capital)));
	const gen = stem + (form.animate || genA ? 'a' : 'u');
	const loc = LOC[w] ?? (LOC_U.has(w) || kind !== 'hard' ? `${stem}u` : `${beforeE(stem)}e`);
	switch (c) {
		case 'gen':
			return gen;
		case 'dat':
			return stem + (DAT_U.has(w) ? 'u' : 'owi');
		case 'acc':
			return form.animate || ACC_AS_GEN.has(w) ? gen : w;
		case 'ins':
			return stem + (/[kg]$/.test(stem) ? 'iem' : 'em');
		case 'loc':
			return loc;
		case 'voc':
			return form.person && /c$/.test(stem) && /ec$/.test(w) ? `${stem.slice(0, -1)}cze` : loc;
		default:
			return w;
	}
}

/** -ia nouns with -ii in the genitive ("historii", "Hiszpanii") rather than -i ("babci", "kuchni"). */
const doubleI = (w: string) => /[^cnsz]ia$/.test(w) || (/[aou]nia$/.test(w) && w.length > 5);

/** Nouns in -a, feminine and masculine: "szkoła", "ręka", "babcia", "lekcja", "ulica", "tata". */
function inA(w: string, c: Case, typed: string): string {
	const stem = w.slice(0, -1);
	let gdl: [string, string];
	let voc = `${stem}o`;
	if (/ia$/.test(w)) {
		const form = doubleI(w) ? `${stem}i` : stem;
		gdl = [form, form];
		if (!doubleI(w)) voc = `${stem}u`;
	} else if (/ja$/.test(w)) {
		const form = /[aąeęioóuy]ja$/.test(w) ? `${w.slice(0, -2)}i` : `${stem}i`;
		gdl = [form, form];
	} else if (/[^ł]la$/.test(w) || w === 'la') {
		gdl = [`${stem}i`, `${stem}i`];
		if (/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(typed)) voc = `${stem}u`;
	} else if (/(c|cz|sz|rz|ż|dz|dż)$/.test(stem)) {
		gdl = [`${stem}y`, `${stem}y`];
	} else {
		const e = LOC[w] ?? `${beforeE(stem)}e`;
		gdl = [stem + (/[kg]$/.test(stem) ? 'i' : 'y'), e];
	}
	return { gen: gdl[0], dat: gdl[1], acc: `${stem}ę`, ins: `${stem}ą`, loc: gdl[1], voc, nom: w }[c];
}

/** Feminine nouns ending in a consonant: "noc", "kość", "mysz", "sól", "łódź". */
function femConsonant(w: string, c: Case): string {
	if (c === 'acc' || c === 'nom') return w;
	const stem = soften(OPEN_O_F.test(w) ? openO(w) : w);
	let gdl: string;
	let ins: string;
	if (/i$/.test(stem)) [gdl, ins] = [stem, `${stem}ą`];
	else if (/j$/.test(stem)) [gdl, ins] = [`${stem.slice(0, -1)}i`, `${stem}ą`];
	else if (/(c|cz|sz|rz|ż|dz)$/.test(stem)) [gdl, ins] = [`${stem}y`, `${stem}ą`];
	else [gdl, ins] = [`${stem}i`, `${stem}ą`];
	return c === 'ins' ? ins : gdl;
}

/** Neuter nouns: "okno", "pole", "zdanie", "imię", "zwierzę", "jabłko". */
function neuter(w: string, c: Case): string {
	if (c === 'nom' || c === 'acc' || c === 'voc') return w;
	let stem = w.slice(0, -1);
	if (/ę$/.test(w)) stem = /mię$/.test(w) ? `${w.slice(0, -1)}eni` : `${w.slice(0, -1)}ęci`;
	const kind = /ę$/.test(w) ? 'soft' : kindOf(stem);
	const loc = LOC[w] ?? (kind !== 'hard' ? `${stem}u` : `${beforeE(stem)}e`);
	return { gen: `${stem}a`, dat: `${stem}u`, ins: stem + (/[kg]$/.test(stem) ? 'iem' : 'em'), loc }[c];
}

/** One noun (a single word) in a case, singular. */
function declineSingular(noun: string, c: Case, form: NounForm): string {
	const w = noun.toLowerCase();
	if (c === 'nom' || INDECLINABLE.has(w) || NEUTER_UM.has(w)) return noun;
	if (/^[A-ZĄĆĘŁŃÓŚŹŻ]{2,}$/.test(noun) || !LETTERS.test(w) || /[qvx]/.test(w)) return noun; // acronyms, foreign words
	const irregular = IRREGULAR[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	let out: string;
	if (/a$/.test(w)) out = inA(w, c, noun);
	else if (form.gender === 'm' && /o$/.test(w)) out = masculine(w.slice(0, -1), c, form, noun); // Mieszko → Mieszka
	else if (form.gender === 'm' && /[^aąeęioóuy]$/.test(w)) out = masculine(w, c, form, noun);
	else if (form.gender === 'f' && /[^aąeęioóuy]$/.test(w)) out = FEMININE_CONSONANT.has(w) || /ść$/.test(w) || genderOf(w) === 'f' ? femConsonant(w, c) : w;
	else if (FEMININE_I.has(w) || /yni$/.test(w)) out = { gen: w, dat: w, acc: `${w}ę`, ins: `${w}ą`, loc: w, voc: w }[c];
	else if (/[oeę]$/.test(w)) out = neuter(w, c);
	else return noun;
	return keepCase(out, noun);
}

// ----- Plural -----

/** The stem the oblique plural cases are built on, from the nominative plural: "koty" → "kot", "konie" → "koni", "policjanci" → "policjant". */
function pluralStem(w: string, person: boolean): string {
	if (/owie$/.test(w)) return w.slice(0, -4);
	if (person) {
		const rules: [RegExp, string][] = [
			[/(i|y)ści$/, '$1st'],
			[/ści$/, 'st'],
			[/ci$/, 't'],
			[/dzi$/, 'd'],
			[/rzy$/, 'r'],
			[/([aiy])cy$/, '$1k'],
			[/cy$/, 'c'],
			[/dzy$/, 'g'],
			[/zi$/, 'z'],
			[/ni$/, 'n'],
			[/li$/, 'ł'],
			[/([wpbm])i$/, '$1'],
			[/si$/, 'ch'],
		];
		const rule = rules.find(([re]) => re.test(w));
		if (rule) return w.replace(rule[0], rule[1]);
	}
	if (/[eya]$/.test(w)) return w.slice(0, -1);
	if (/[kg]i$/.test(w)) return w.slice(0, -1);
	return w;
}

/** The genitive plural of a group of men, from its stem: "lekarz" → "lekarzy", "policjant" → "policjantów", "nauczyciel" → "nauczycieli". */
const virileGen = (stem: string) => (/l$/.test(stem) ? `${stem}i` : /(cz|sz|rz|ż)$/.test(stem) ? `${stem}y` : `${stem}ów`);

/** A nominative plural in a case: "koty" → "kotom/kotami/kotach", "konie" → "koniom", "lekarze" → "lekarzy" (accusative). */
function declinePlural(noun: string, c: Case, form: NounForm): string {
	const w = noun.toLowerCase();
	if (c === 'nom' || c === 'voc' || INDECLINABLE.has(w)) return noun;
	const virile = form.person && form.gender === 'm';
	const irregular = PLURAL_OBLIQUE[w]?.[c];
	if (irregular) return keepCase(irregular, noun);
	if (c === 'acc' && !virile) return noun;
	if (!LETTERS.test(w) || /^[A-ZĄĆĘŁŃÓŚŹŻ]{2,}$/.test(noun)) return noun;
	const stem = pluralStem(w, virile);
	if (c === 'gen' || c === 'acc') {
		if (PLURAL_GEN[w]) return keepCase(PLURAL_GEN[w], noun);
		return virile ? keepCase(virileGen(stem), noun) : noun;
	}
	return keepCase(stem + { dat: 'om', ins: 'ami', loc: 'ach' }[c], noun);
}

// ----- Phrases -----

/** Words that end the part of a phrase that declines: "pasta do zębów", "plac zabaw" stays after "do". */
const STOP = set('do, z, ze, w, we, na, od, dla, o, po, przy, bez, i, oraz, pod, nad, za, u');
/** Adjectives that can follow their noun: "świnka morska", "kotlet schabowy", "łódź podwodna", "wóz strażacki". */
const POSTPOSED = /((sk|ck|dzk|n|ąc|ęc)(i|y|a|e|ie)|\p{L}{3}ow[yae])$/u;

/** The index (in the words of a phrase) of the noun that the phrase declines around: "biały niedźwiedź" → 1, "świnka morska" → 0. */
function headIndex(words: string[]): { head: number; end: number } {
	// A preposition, a capitalized word after a lowercase one ("kostka Rubika") or a genitive ("słoik ogórków") ends the declining part.
	const lowerFirst = !/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(words[0] ?? '');
	let end = words.findIndex((word, i) => i > 0 && (STOP.has(word.toLowerCase()) || (lowerFirst && /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(word)) || /(ów|u)$/.test(word)));
	if (end < 0) end = words.length;
	// A first word that can't be an adjective is the noun, and what follows it is postposed adjectives or a genitive ("plac zabaw").
	if (!isAdjective(words[0] ?? '', true)) return { head: 0, end: words.slice(1, end).every((w) => POSTPOSED.test(w.toLowerCase())) ? end : 1 };
	let head = end - 1;
	while (head > 0 && POSTPOSED.test(words[head].toLowerCase()) && !POSTPOSED.test(words[head - 1].toLowerCase())) head--;
	return { head, end };
}

/** The noun of a phrase, which decides its gender: "biały niedźwiedź" → "niedźwiedź", "świnka morska" → "świnka". */
export function headWord(phrase: string): string {
	const words = phrase.trim().split(/\s+/);
	return words[headIndex(words).head] ?? '';
}

/** A noun, possibly several words ("biały niedźwiedź", "świnka morska"), in a case. The adjectives in it agree with the noun. */
export function declineNoun(phrase: string, c: Case, form: NounForm): string {
	const whole = PLURAL_OBLIQUE[phrase.trim().toLowerCase()]?.[c];
	if (whole) return keepCase(whole, phrase.trim());
	const tokens = phrase.split(/(\s+)/);
	const words = tokens.filter((t) => t && !/^\s+$/.test(t));
	const { head, end } = headIndex(words);
	let n = -1;
	return tokens
		.map((token) => {
			if (!token || /^\s+$/.test(token)) return token;
			n++;
			if (n >= end) return token;
			if (n === head) {
				if (isSubstantive(token)) {
					const gender = substantiveGender(token.toLowerCase());
					const out = declineAdjective(token, c, { ...form, gender });
					// Neuter place names keep the old -em: "w Zakopanem", "przed Zakopanem".
					return gender === 'n' && /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(token) ? out.replace(/[yi]m$/, 'em') : out;
				}
				return form.plural ? declinePlural(token, c, form) : declineSingular(token, c, form);
			}
			if (n < head ? isAdjective(token, true) : POSTPOSED.test(token.toLowerCase())) return declineAdjective(token, c, form);
			return token;
		})
		.join('');
}

// ----- Adjectives -----

/** Whether a word looks like an adjective in the nominative ("czerwony", "wielka", "duże"). Capitalized ones only inside names (Nowy Jork). */
export const isAdjective = (word: string, capitals = false) => /[yiae]$/.test(word.toLowerCase()) && word.length > 2 && LETTERS.test(word.toLowerCase()) && (capitals || !/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(word));

/** The stem of an adjective, from any nominative form: "duży/duża/duże" → "duż" (hard), "wielki" → "wielk" (velar), "tani" → "tani" (soft). */
function adjectiveStem(w: string): { stem: string; kind: StemKind } | null {
	let stem: string;
	if (/(y|a)$/.test(w)) stem = w.slice(0, -1);
	else if (/ie$/.test(w)) stem = w.slice(0, -1);
	else if (/i$/.test(w)) stem = w;
	else if (/e$/.test(w)) stem = w.slice(0, -1);
	else return null;
	if (/[kg]i$/.test(stem)) stem = stem.slice(0, -1);
	const kind: StemKind = /[kg]$/.test(stem) ? 'velar' : /i$/.test(stem) ? 'soft' : 'hard';
	return { stem, kind };
}

/** The nominative plural for a group of men: "duży" → "duzi", "dobry" → "dobrzy", "wielki" → "wielcy", "zmęczony" → "zmęczeni". */
function virileNom(stem: string, kind: StemKind): string {
	if (kind === 'soft') return stem;
	if (kind === 'velar') return stem.replace(/k$/, 'cy').replace(/g$/, 'dzy');
	const rules: [RegExp, string][] = [
		[/(cz|sz|ż|dz|rz|c)on$/, '$1eni'],
		[/([^e])lon$/, '$1leni'],
		[/sz$/, 'si'],
		[/ch$/, 'si'],
		[/st$/, 'ści'],
		[/sn$/, 'śni'],
		[/ż$/, 'zi'],
		[/rz$/, 'rzy'],
		[/cz$/, 'czy'],
		[/c$/, 'cy'],
		[/r$/, 'rzy'],
		[/ł$/, 'li'],
		[/t$/, 'ci'],
		[/d$/, 'dzi'],
		[/s$/, 'si'],
		[/z$/, 'zi'],
	];
	const rule = rules.find(([re]) => re.test(stem));
	return rule ? stem.replace(rule[0], rule[1]) : `${stem}i`;
}

/** An adjective (in any nominative form) in the form a noun asks for: "duży" + feminine instrumental → "dużą", + masculine locative → "dużym". */
export function declineAdjective(adjective: string, c: Case, form: NounForm): string {
	const w = adjective.toLowerCase();
	const parsed = adjectiveStem(w);
	if (!parsed || !LETTERS.test(w)) return adjective;
	const { stem, kind } = parsed;
	const I = kind === 'soft' ? '' : kind === 'velar' ? 'i' : 'y';
	const G = kind === 'velar' ? 'i' : '';
	let out: string;
	if (form.plural) {
		const virile = form.person && form.gender === 'm';
		const nom = virile ? (w === 'zielony' ? 'zieloni' : virileNom(stem, kind)) : `${stem}${G}e`;
		out = { nom, voc: nom, gen: `${stem}${I}ch`, loc: `${stem}${I}ch`, dat: `${stem}${I}m`, acc: virile ? `${stem}${I}ch` : nom, ins: `${stem}${I}mi` }[c];
	} else if (form.gender === 'f') {
		out = { nom: `${stem}a`, voc: `${stem}a`, gen: `${stem}${G}ej`, dat: `${stem}${G}ej`, loc: `${stem}${G}ej`, acc: `${stem}ą`, ins: `${stem}ą` }[c];
	} else {
		const nom = form.gender === 'n' ? `${stem}${G}e` : `${stem}${I}`;
		const gen = `${stem}${G}ego`;
		out = { nom, voc: nom, gen, dat: `${stem}${G}emu`, acc: form.gender === 'm' && form.animate ? gen : nom, ins: `${stem}${I}m`, loc: `${stem}${I}m` }[c];
	}
	return keepCase(out, adjective);
}

// ----- Plural of a typed singular -----

/** The nominative plural of a group of men: "policjant" → "policjanci", "lekarz" → "lekarze", "rolnik" → "rolnicy". */
function virilePlural(w: string): string {
	if (OWIE.has(w)) return `${/a$/.test(w) ? w.slice(0, -1) : mascStem(w)}owie`;
	if (/(ista|ysta)$/.test(w)) return `${w.slice(0, -3)}ści`;
	if (/nauta$/.test(w)) return `${w.slice(0, -2)}ci`;
	if (/ca$/.test(w)) return `${w.slice(0, -1)}y`;
	if (/a$/.test(w)) return `${w.slice(0, -1)}owie`;
	const stem = mascStem(w);
	if (/(ik|yk|ak)$/.test(stem)) return `${stem.slice(0, -1)}cy`;
	if (/(cz|sz|rz|ż|l|j|c)$/.test(stem) || /i$/.test(stem)) return `${stem}e`;
	const rules: [RegExp, string][] = [
		[/st$/, 'ści'],
		[/k$/, 'cy'],
		[/g$/, 'dzy'],
		[/ch$/, 'si'],
		[/r$/, 'rzy'],
		[/ł$/, 'li'],
		[/t$/, 'ci'],
		[/d$/, 'dzi'],
		[/s$/, 'si'],
		[/z$/, 'zi'],
	];
	const rule = rules.find(([re]) => re.test(stem));
	return rule ? stem.replace(rule[0], rule[1]) : `${stem}i`;
}

/** The nominative plural of one noun. */
function pluralWord(noun: string, person: boolean): string {
	const w = noun.toLowerCase();
	if (PLURALS[w]) return PLURALS[w];
	if (INDECLINABLE.has(w) || PLURAL_ONLY.has(w) || looksPlural(w) || /^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(noun)) return w;
	const gender = genderOf(w);
	if (isSubstantive(w)) return declineAdjective(w, 'nom', { gender: person && gender === 'm' ? 'm' : 'f', plural: true, animate: false, person });
	if (person && gender === 'm') return virilePlural(w);
	if (NEUTER_UM.has(w)) return `${w.slice(0, -2)}a`;
	if (/ę$/.test(w)) return /mię$/.test(w) ? `${w.slice(0, -3)}miona` : `${w.slice(0, -1)}ęta`;
	if (/[oe]$/.test(w)) return `${w.slice(0, -1)}a`;
	if (/a$/.test(w)) {
		const stem = w.slice(0, -1);
		if (/ia$/.test(w) || /ja$/.test(w) || /[^ł]la$/.test(w) || /(c|cz|sz|rz|ż|dz|dż)$/.test(stem)) return `${stem}e`;
		return stem + (/[kg]$/.test(stem) ? 'i' : 'y');
	}
	if (gender === 'f') {
		const stem = soften(OPEN_O_F.test(w) ? openO(w) : w);
		return /[cs]i$/.test(stem) ? stem : `${stem}e`;
	}
	const stem = mascStem(w);
	const kind = kindOf(stem);
	if (kind === 'soft') return `${stem}e`;
	return stem + (/[kg]$/.test(stem) ? 'i' : 'y');
}

/** The nominative plural of a noun: "kot" → "koty", "pies" → "psy", "krzesło" → "krzesła", "złota rybka" → "złote rybki". */
export function pluralOf(phrase: string, person = false): string {
	const words = phrase.split(' ');
	const { head, end } = headIndex(words);
	const noun = words[head];
	if (/^[A-ZĄĆĘŁŃÓŚŹŻ]/.test(noun)) return phrase; // names of places: "Zakopane", "Nowy Jork"
	const plural = keepCase(pluralWord(noun, person), noun);
	const form: NounForm = { gender: person && genderOf(noun) === 'm' ? 'm' : 'f', plural: true, animate: false, person };
	return words
		.map((word, i) => {
			if (i === head) return plural;
			if (i >= end) return word;
			return (i < head ? isAdjective(word, true) : POSTPOSED.test(word.toLowerCase())) ? declineAdjective(word, 'nom', form) : word;
		})
		.join(' ');
}
