// Polish word types for blanks: a hint for each and wand words in the nominative, which the finished story declines into the case the
// sentence needs. `animate` matters for the masculine accusative ("widzę kota" but "widzę stół"), `person` for masculine plurals
// ("lekarze" take "dobrzy", not "dobre"); kind 'other' is for types whose answers stay as typed (surnames, titles, famous people, made-up words).

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	animate?: boolean;
	person?: boolean;
	words: string[];
}

const make =
	(kind: Kind, animate = false, person = false) =>
	(hint: string, words: string): Category => ({ hint, kind, animate, person, words: words.split(/,\s*(?![^„]*”)/) });
// (Commas inside „” belong to a title: „Jadą, jadą misie”.)
const noun = make('noun');
const being = make('noun', true);
const person = make('noun', true, true);
const adjective = make('adjective');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	przymiotnik: adjective('Słowo, które coś opisuje: duży, dziwny, lepki.', 'duży, mały, dziwny, lepki, puszysty, śmierdzący, słodki, straszny, nieśmiały, leniwy, gruby, chudy, błyszczący, mokry, suchy, zimny, gorący, stary, nowy, tajemniczy, magiczny, miękki, twardy, głośny, głodny, okrągły, płaski, kudłaty, elegancki, nudny, fajny, głupiutki, ogromny, malutki, wesoły, kolczasty, śliski, pachnący, szalony, kochany, pomarszczony, wściekły'),
	kolor: adjective('Kolor: czerwony, zielony, fioletowy.', 'czerwony, niebieski, zielony, żółty, różowy, fioletowy, pomarańczowy, czarny, biały, brązowy, szary, złoty, srebrny, turkusowy, błękitny, granatowy, bordowy'),
	uczucie: adjective('Jak ktoś się czuje: szczęśliwy, smutny, zdezorientowany.', 'szczęśliwy, smutny, zły, przestraszony, zdezorientowany, dumny, zazdrosny, zawstydzony, zdenerwowany, zachwycony, rozczarowany, samotny, znudzony, zaskoczony, wzruszony, śpiący, obrażony'),

	rzeczownik: noun('Rzecz, którą można zobaczyć albo dotknąć: skarpetka, parasol, jajko.', 'skarpetka, parasol, szczoteczka do zębów, ser, rower, lampa, balon, poduszka, kubek, widelec, czapka, krzesło, klucz, łyżka, szalik, czajnik, telefon, lustro, jajko, mapa, but, budzik, miotła, patelnia, plecak, piłka, kiełbaska, książka, garnek, kalosz, sweter, odkurzacz, ołówek, pilot do telewizora, doniczka, słoik ogórków'),
	zwierzę: being('Zwierzę: słoń, żyrafa, jeż.', 'słoń, żyrafa, panda, małpa, tygrys, lew, krowa, koń, świnia, kot, pies, owca, wilk, niedźwiedź, pingwin, krokodyl, lis, wiewiórka, żaba, hipopotam, wieloryb, wielbłąd, kangur, delfin, ośmiornica, żółw, jeż, zając, żubr, bóbr, łoś, dzik, borsuk, kret, foka, koza'),
	'zwierzę domowe': being('Zwierzę, które mieszka w domu: chomik, złota rybka, papuga.', 'chomik, złota rybka, papuga, królik, kot, pies, żółw, świnka morska, jaszczurka, fretka, kanarek, szczur, kotek, piesek'),
	ptak: being('Ptak: papuga, sowa, paw.', 'papuga, sowa, paw, wrona, wróbel, gołąb, orzeł, struś, flaming, kaczka, łabędź, kogut, bocian, sikorka, dzięcioł, kura, gęś, indyk, jaskółka, mewa'),
	ryba: being('Ryba: rekin, szczupak, karp.', 'rekin, szczupak, karp, łosoś, węgorz, flądra, okoń, sum, śledź, pstrąg, sardynka, dorsz, złota rybka, płotka'),
	owad: being('Mały owad: komar, mrówka, motyl.', 'komar, mucha, mrówka, pszczoła, motyl, pająk, chrząszcz, konik polny, karaluch, świetlik, ważka, gąsienica, biedronka, osa, trzmiel, ćma, kleszcz, pchła'),
	'baśniowe stworzenie': being('Stworzenie z bajek albo fantazji: smok, jednorożec, wilkołak.', 'smok, jednorożec, duch, wampir, zombie, syrena, wilkołak, wróżka, olbrzym, czarownica, kosmita, krasnoludek, skrzat, utopiec, robot, troll, bazyliszek, rusałka'),
	jedzenie: noun('Coś do jedzenia: pierogi, bigos, zapiekanka.', 'pierogi, bigos, żurek, kotlet schabowy, gołąbek, kiełbasa, rosół, barszcz, oscypek, zapiekanka, naleśnik, placek ziemniaczany, pizza, hamburger, frytki, kanapka, jajecznica, mizeria, pasztet, galaretka, kluski, krokiet, kaszanka, obwarzanek, twarożek, kebab'),
	deser: noun('Coś słodkiego: pączek, sernik, lody.', 'pączek, sernik, lody, tort, makowiec, piernik, szarlotka, cukierek, czekolada, lizak, budyń, krówka, wafelek, faworki, chałwa, ptasie mleczko, beza, drożdżówka, kremówka, babeczka'),
	napój: noun('Coś do picia: kompot, kefir, herbata.', 'kompot, kefir, herbata, kawa, mleko, sok pomarańczowy, oranżada, lemoniada, woda, kakao, kisiel, maślanka, cola, woda gazowana, gorąca czekolada, sok z buraków'),
	owoc: noun('Owoc: jabłko, banan, arbuz.', 'jabłko, banan, arbuz, pomarańcza, gruszka, winogrono, truskawka, wiśnia, brzoskwinia, melon, cytryna, kiwi, ananas, śliwka, malina, jagoda, czereśnia, porzeczka'),
	warzywo: noun('Warzywo: marchewka, burak, ogórek.', 'marchewka, burak, cukinia, ziemniak, kapusta, brokuł, ogórek, pomidor, cebula, dynia, papryka, kukurydza, rzodkiewka, bakłażan, kalafior, czosnek, groszek, seler, kalarepa'),
	zawód: person('Praca: lekarz, nauczycielka, strażak.', 'lekarz, nauczyciel, nauczycielka, strażak, policjant, policjantka, rolnik, kucharz, kosmonauta, fryzjer, fryzjerka, pilot, kierowca, kurier, programista, magik, klaun, detektyw, weterynarz, kelner, kelnerka, listonosz, piekarz, górnik, ratownik, sprzedawca, dentysta, aktor, aktorka, piosenkarz, piosenkarka, hydraulik'),
	ubranie: noun('Coś do ubrania: sweter, czapka, krawat.', 'sweter, czapka, skarpetka, szalik, kurtka, spódnica, rękawiczka, kalosz, kostium kąpielowy, krawat, piżama, płaszcz, kapeć, kożuch, kapelusz, marynarka, beret, sukienka, bluza, spodnie, podkoszulek'),
	'część ciała': noun('Część ciała: nos, łokieć, kolano.', 'nos, łokieć, palec, kolano, ucho, broda, pępek, brzuch, język, głowa, pięta, pacha, ręka, noga, czoło, ząb, szyja, policzek, paznokieć, plecy, oko, pupa'),
	'instrument muzyczny': noun('Instrument muzyczny: gitara, skrzypce, bęben.', 'gitara, skrzypce, bęben, pianino, flet, akordeon, harmonijka, saksofon, trąbka, trójkąt, perkusja, harfa, kontrabas, dudy, ksylofon, tuba, organy, cymbałki'),
	materiał: noun('Z czego coś jest zrobione: drewno, plastik, złoto.', 'drewno, plastik, złoto, szkło, wełna, karton, kamień, guma, czekolada, papier, galaretka, żelazo, skóra, plastelina, srebro, piasek, lód, ser, budyń'),
	pogoda: noun('Jaka pogoda: deszcz, mgła, zamieć.', 'deszcz, śnieg, słońce, mgła, grad, burza, grzmot, wiatr, mżawka, tęcza, huragan, zamieć, upał, przymrozek, ulewa, wichura, gołoledź'),
	pojazd: noun('Czym się jeździ: tramwaj, traktor, łódź podwodna.', 'samochód, autobus, traktor, rower, łódka, samolot, pociąg, helikopter, łódź podwodna, rakieta, tramwaj, trolejbus, metro, hulajnoga, motocykl, kajak, maluch, syrenka, balon, wóz strażacki, sanki, kolejka górska'),
	mebel: noun('Mebel: kanapa, szafa, fotel bujany.', 'kanapa, krzesło, stół, łóżko, szafa, półka, fotel bujany, biurko, taboret, komoda, wersalka, szafka, ława, kredens, hamak, tapczan'),
	zabawka: noun('Czym się bawi: pluszowy miś, latawiec, klocki.', 'pluszowy miś, piłka, lalka, latawiec, jojo, puzzle, samochodzik, klocki, bączek, robot, skakanka, kolejka, hulajnoga, pacynka, gumowa kaczka, bańki mydlane, kostka Rubika'),
	narzędzie: noun('Narzędzie: młotek, piła, śrubokręt.', 'młotek, piła, śrubokręt, wiertarka, kombinerki, siekiera, miarka, łopata, klucz francuski, grabie, pędzel, nożyczki, taśma klejąca, kielnia, gwóźdź, latarka'),
	pomieszczenie: noun('Miejsce w domu: kuchnia, łazienka, strych.', 'kuchnia, łazienka, salon, sypialnia, piwnica, strych, korytarz, garaż, balkon, spiżarnia, przedpokój, toaleta, jadalnia, gabinet, pralnia'),
	budynek: noun('Budynek: zamek, latarnia morska, kościół.', 'szkoła, kościół, zamek, latarnia morska, szpital, wieżowiec, wieża, muzeum, stadion, dworzec, pałac, chatka, bar mleczny, kino, teatr, biblioteka, blok, schronisko, młyn'),
	miejsce: noun('Miejsce: biblioteka, plaża, zoo.', 'biblioteka, sklep, park, plaża, galeria handlowa, Księżyc, las, kino, basen, zoo, lotnisko, piekarnia, targ, działka, lodowisko, Zakopane, Mazury, Bałtyk, góry, jezioro, plac zabaw, przystanek, apteka, poczta, dworzec, ogród, Wawel'),
	sport: noun('Sport albo gra: piłka nożna, siatkówka, szachy.', 'piłka nożna, siatkówka, koszykówka, tenis, hokej, szachy, warcaby, golf, badminton, boks, pływanie, narciarstwo, łyżwiarstwo, kręgle, skoki narciarskie, ping-pong, zośka, berek'),
	choroba: noun('Na co można zachorować: czkawka, katar, grypa.', 'czkawka, katar, grypa, kaszel, gorączka, ospa, świnka, alergia, ból zęba, ból brzucha, angina, zatrucie, łaskotki, czerwonka, wysypka'),
	'członek rodziny': person('Ktoś z rodziny: ciocia, wujek, babcia.', 'mama, tata, ciocia, wujek, babcia, dziadek, kuzyn, kuzynka, brat, siostra, prababcia, pradziadek, teściowa, szwagier, wnuczka, wnuk, córka, syn, mąż, żona'),

	czasownik: other('Co się robi (bezokolicznik): tańczyć, śpiewać, chrapać.', 'jeść, skakać, tańczyć, śpiewać, biegać, spać, pływać, wspinać się, krzyczeć, szeptać, kichać, kopać, rzucać, chrapać, płakać, śmiać się, latać, jeździć na rowerze, czołgać się, bekać, ziewać, szczekać, mruczeć, machać rękami, ślizgać się, gwizdać, klaskać, przytulać się, łaskotać, kręcić się, gotować'),
	przysłówek: other('Jak coś się robi: powoli, cichutko, nagle.', 'powoli, cichutko, nagle, z całej siły, ostrożnie, radośnie, dumnie, nerwowo, elegancko, niezgrabnie, tyłem, w podskokach, uroczyście, głośno, szybko, leniwie, tanecznym krokiem'),

	imię: person('Imię: Kasia, Kuba, Burek.', 'Kasia, Kuba, Ania, Bartek, Ola, Michał, Zosia, Jaś, Basia, Tomek, Burek, Mruczek, Krzyś, Gosia, Filemon'),
	'imię męskie': person('Imię chłopca albo mężczyzny: Kuba, Bartek, Michał.', 'Kuba, Bartek, Michał, Tomek, Jan, Piotr, Krzysztof, Paweł, Marek, Jacek, Antek, Staś, Franek, Wojtek, Zbyszek, Adam, Janusz, Mirek'),
	'imię żeńskie': person('Imię dziewczynki albo kobiety: Kasia, Zosia, Ola.', 'Kasia, Ania, Ola, Zosia, Basia, Gosia, Marta, Agnieszka, Magda, Ewa, Ela, Joanna, Monika, Halina, Krystyna, Julia, Grażyna'),
	nazwisko: other('Nazwisko: Kowalski, Nowak, Wiśniewska.', 'Kowalski, Nowak, Wiśniewski, Wójcik, Kowalczyk, Kamiński, Lewandowski, Zieliński, Szymański, Woźniak, Dąbrowski, Mazur, Pączek, Kiełbasa'),
	miasto: noun('Miasto: Kraków, Gdańsk, Zakopane.', 'Warszawa, Kraków, Gdańsk, Wrocław, Poznań, Łódź, Zakopane, Lublin, Toruń, Sopot, Szczecin, Katowice, Paryż, Rzym, Londyn, Berlin, Nowy Jork, Tokio'),
	kraj: noun('Kraj: Polska, Brazylia, Egipt.', 'Polska, Niemcy, Włochy, Francja, Hiszpania, Japonia, Brazylia, Egipt, Kanada, Meksyk, Australia, Islandia, Grecja, Norwegia, Chiny, Czechy, Węgry, Szwecja'),
	liczba: other('Liczba: 7, 42, milion.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, milion'),
	dźwięk: other('Dźwięk: bum, miau, plusk.', 'bum, miau, hau, plusk, bach, chrup, kwa, pi-pi, wziuuu, muu, mniam, apsik, chlup, brzdęk, kukuryku'),
	okrzyk: other('Coś, co się wykrzykuje: Ojej!, Hurra!, Jejku!', 'Ojej!, Hurra!, Jejku!, O rety!, Auć!, Kurczę blade!, Ratunku!, No nie!, Fuj!, Łał!, Ja cię kręcę!, O matko!, Jupi!, O kurczę!'),
	'śmieszne słowo': other('Śmieszne słowo, może być wymyślone: fiku-miku, bęc.', 'bęc, fiku-miku, pitu-pitu, hokus-pokus, trututu, dyrdymałki, ciapciak, bzdurka, gilgotek, szuru-buru, kukuryku, tralala'),
	superbohater: other('Bohater z supermocami: Superman, Spider-Man, Pan Kleks.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Kapitan Ameryka, Thor, Czarna Pantera, Pan Kleks, Supergirl'),
	'postać historyczna': other('Ktoś z historii: Mikołaj Kopernik, Maria Skłodowska-Curie, Fryderyk Chopin.', 'Mikołaj Kopernik, Maria Skłodowska-Curie, Fryderyk Chopin, Mieszko I, Bolesław Chrobry, Kazimierz Wielki, Tadeusz Kościuszko, królowa Jadwiga, Jan III Sobieski, Adam Mickiewicz, Napoleon, Kleopatra, Albert Einstein, Leonardo da Vinci, Juliusz Cezar'),
	'sławna osoba': other('Ktoś sławny: Robert Lewandowski, Iga Świątek, Adam Małysz.', 'Robert Lewandowski, Iga Świątek, Adam Małysz, Dawid Podsiadło, Sanah, Doda, Magda Gessler, Krzysztof Ibisz, Taylor Swift, Kamil Stoch, Święty Mikołaj'),
	'okres czasu': other('Ile czasu: trzy godziny, pół sekundy, sto lat.', 'trzy godziny, dwa tygodnie, rok, pięć minut, tysiąc lat, pół sekundy, sto lat, dwa dni, całą noc, cały dzień, tydzień'),
	'dzień tygodnia': noun('Dzień tygodnia: poniedziałek, środa.', 'poniedziałek, wtorek, środa, czwartek, piątek, sobota, niedziela'),
	miesiąc: noun('Miesiąc: styczeń, lipiec.', 'styczeń, luty, marzec, kwiecień, maj, czerwiec, lipiec, sierpień, wrzesień, październik, listopad, grudzień'),
	planeta: noun('Planeta: Mars, Jowisz, Saturn.', 'Merkury, Wenus, Ziemia, Mars, Jowisz, Saturn, Uran, Neptun, Pluton'),
	film: other('Film: „Kevin sam w domu”, „Shrek”, „Kraina lodu”.', '„Kevin sam w domu”, „Shrek”, „Titanic”, „Król Lew”, „Kraina lodu”, „Harry Potter”, „Gwiezdne wojny”, „Miś”, „Akademia Pana Kleksa”, „Sami swoi”, „Krzyżacy”, „Kogel-mogel”'),
	piosenka: other('Piosenka: „Sto lat”, „Wlazł kotek na płotek”.', '„Sto lat”, „Wlazł kotek na płotek”, „Pada śnieg”, „Jadą, jadą misie”, „Panie Janie”, „Przybieżeli do Betlejem”, „Szła dzieweczka do laseczka”, „Kolorowe jarmarki”, „Płonie ognisko”, „Jesteś szalona”, „Happy Birthday”'),
	'program telewizyjny': other('Program w telewizji: „Familiada”, „Jaka to melodia?”, „Dobranocka”.', '„Familiada”, „Jaka to melodia?”, „Dobranocka”, „Milionerzy”, „M jak miłość”, „Teleexpress”, „Bolek i Lolek”, „Miś Uszatek”, „Reksio”, „Ranczo”, „Taniec z gwiazdami”, prognoza pogody'),
	marka: other('Marka albo firma: Wedel, Tymbark, Lego.', 'Wedel, Tymbark, Prince Polo, Grześki, Żabka, Biedronka, InPost, Allegro, PKP, LOT, Lego, Apple'),
	'przedmiot szkolny': other('Przedmiot w szkole: matematyka, WF, plastyka.', 'matematyka, język polski, angielski, WF, muzyka, plastyka, historia, geografia, biologia, chemia, fizyka, technika, przyroda, informatyka'),
	litera: other('Litera: Ą, Ł, Ż.', 'A, Ą, Ć, Ę, Ł, Ń, Ó, Ś, Ź, Ż, Z, X'),
	słowo: other('Dowolne słowo.', 'banan, nagle, skarpetka, ogromny, bęc, apsik, pierogi, tak, fiku-miku'),
	taniec: noun('Taniec: polonez, krakowiak, walc.', 'walc, polonez, krakowiak, mazur, oberek, tango, kankan, breakdance, macarena, kaczuchy, salsa, twist, zumba, belgijka'),
	hobby: other('Co się robi w wolnym czasie: wędkowanie, gry komputerowe, grzybobranie.', 'wędkowanie, robienie na drutach, gry komputerowe, rysowanie, zbieranie znaczków, ogrodnictwo, gotowanie, jazda na deskorolce, karaoke, wędrówki górskie, grzybobranie, sudoku'),
};
