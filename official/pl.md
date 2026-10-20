# Oficjalne historie Fun Libs po polsku

Każda historia zaczyna się od „## Tytuł” (nowa) albo „## [id] Tytuł” (aktualizuje ten wiersz), potem linia „tags:” (tematy aplikacji
po angielsku i, jeśli trzeba, „; dla dzieci”), potem tekst z lukami, jak w edytorze: (Przymiotnik), (Imię 1). SQL tworzy polecenie
`node scripts/official-sql.mjs out.sql pl`. Luki muszą być typami słów, które zna gra (src/game/pl/words.ts); sprawdza to test
src/game/__tests__/official.test.ts.

Zasady (gracze wpisują rzeczowniki i przymiotniki w mianowniku, a gra sama je odmienia):
- Przypadek gra odczytuje z przyimka tuż przed luką: w, na, o, przy, po — miejscownik („w (Miejsce)” → „w szkole”); z, nad, pod, przed,
  między, za — narzędnik („z (Zwierzę)” → „z kotem”); do, od, bez, dla, u, obok, koło, około, podczas, zamiast, oprócz, wśród — dopełniacz;
  ku, dzięki, przeciw — celownik; przez — biernik. Pisz „w” i „z”: gra sama zmienia je na „we”, „ze” („we Wrocławiu”, „ze szkoły”), a „w”
  i „do” na „na” przy miejscach takich jak plaża, działka, Mazury („na plaży”, „na działkę”).
- Gdzie przyimek nie wystarcza, przed luką stawia się znacznik, którego gracz nie widzi: {b} biernik (dopełnienie: „zjadł {b}(Jedzenie)”,
  „zobaczył {b}(Zwierzę)”, ruch: „pojechał w {b}(Miejsce)”, „w {b}(Dzień tygodnia)”), {d} dopełniacz („nie ma {d}(Rzeczownik)”,
  „z {d}(Miasto)” = skąd), {c} celownik („dał {c}(Imię męskie) prezent”), {n} narzędnik („został {n}(Zawód)”), {ms} miejscownik,
  {w} wołacz („Cześć, {w}(Imię)!”), {m} mianownik. Bez przyimka i znacznika zostaje mianownik.
- Czasownik w czasie przeszłym zgadza się z rodzajem podmiotu, a gracz go nie widzi: luka-rzeczownik ani zwykłe (Imię) nie mogą być
  podmiotem czasownika w czasie przeszłym („(Zwierzę) skoczył” nie wolno). Takie miejsca pisz w czasie teraźniejszym („Nagle wchodzi
  (Zwierzę)”) albo podmiotem niech będzie bohater z tekstu lub (Imię męskie 1)/(Imię żeńskie 1). To samo dotyczy przymiotników
  pisanych ręcznie przy luce.
- Luka w liczbie mnogiej, np. (Zwierzę w l.mn.), tylko w mianowniku, jako dopełnienie z {b} albo po przyimkach z miejscownikiem,
  narzędnikiem lub celownikiem (w, na, o, przy, z, nad, pod, za, dzięki). Nigdy w dopełniaczu (po do, od, bez, dla, u, „nie ma”),
  po liczebnikach ani po „dużo”.
- Luka-przymiotnik stoi tuż przed luką-rzeczownikiem („o (Przymiotnik) (Zwierzę)”, „{b}(Przymiotnik) (Jedzenie)” — znacznik przed
  przymiotnikiem) albo po „(Rzeczownik) jest bardzo”. Gra odmienia i ją. Nie pisz ręcznie przymiotników ani zaimków przy luce-rzeczowniku.
- Nigdy nie stawiaj luki-rzeczownika po liczbie („trzy (Zwierzę)” jest źle).
- (Czasownik) to bezokolicznik: po „chce”, „zaczął”, „lubi”, „umie”, „musi”, „pora”. Innych form czasownika nie proś.
- (Okrzyk) przychodzi z własnym „!”, (Piosenka), (Film) i (Program telewizyjny) — z cudzysłowem „”. (Nazwisko), (Sławna osoba),
  (Superbohater) i (Postać historyczna) się nie odmieniają — stawiaj je tylko w mianowniku.

## Urodziny brata
tags: Kids, Funny; dla dzieci

Dziś są urodziny mojego młodszego brata. Mama od rana piecze tort w kształcie {d}(Zwierzę 1), a tata nadmuchał już (Liczba) balonów i teraz mówi cienkim głosem.

O piętnastej przychodzą goście. Ciocia przynosi {b}(Przymiotnik) (Zabawka), a wujek {b}(Rzeczownik) w papierze w kropki. Brat najbardziej cieszy się z papieru i jest tak (Uczucie), że chowa się pod (Mebel).

Kiedy gasimy światło, wszyscy śpiewają (Piosenka). Brat dmucha tak mocno, że świeczki lądują wujkowi na (Część ciała). Wujek woła: «(Okrzyk)», a pies zjada pod stołem kawałek {d}(Deser).

Wieczorem brat ogłasza, że następne urodziny chce mieć w (Miejsce), razem z (Zwierzę 1). Tata już sprawdza w internecie, ile to kosztuje.

## Wycieczka szkolna
tags: School, Adventure, Kids; dla dzieci

Nasza klasa jedzie autokarem na wycieczkę do (Miasto). Pani (Nazwisko 1) liczy dzieci co pięć minut i za każdym razem wychodzi jej (Liczba). Kierowca puszcza (Piosenka) i udaje, że nic nie słyszy.

W muzeum przewodnik pokazuje wielki portret i mówi: „To jest (Postać historyczna). Proszę niczego nie dotykać!”. Oczywiście (Imię męskie 1) od razu dotyka, a z ramy wypada (Rzeczownik) i ląduje na (Mebel).

Na obiad dostajemy {b}(Jedzenie) i kompot o smaku {d}(Owoc). Potem w parku (Imię męskie 1) karmi {b}(Ptak w l.mn.) resztkami obiadu, a pani (Nazwisko 1) udaje, że tego nie widzi.

W drodze powrotnej pani śpi z głową na plecaku, a (Imię męskie 1) ogłasza, że to najlepsza wycieczka w życiu, bo nauczył się (Czasownik) jak (Przymiotnik) (Zawód).

## Wesele z poprawinami
tags: Romance, Funny

W sobotę jest wesele {d}(Imię żeńskie 1) i {d}(Imię męskie 1). Sala weselna stoi w lesie pod (Miasto), a przed wejściem gości witają (Zwierzę w l.mn.) w muszkach.

Orkiestra gra na (Instrument muzyczny) tak głośno, że babcia wyjmuje aparat słuchowy. Wujek (Imię męskie 2) tańczy {b}(Taniec) z panną młodą, a potem z (Członek rodziny) pana młodego. Na stołach nie brakuje {d}(Jedzenie) ani {d}(Deser).

O północy są oczepiny. (Imię żeńskie 1) rzuca welonem, a welon ląduje prosto na (Zawód) z tortem w rękach.

Poprawiny trwają (Okres czasu). (Imię męskie 1) zasypia w (Pomieszczenie) z (Rzeczownik) na głowie, a goście śpiewają mu (Piosenka). Rano wujek (Imię męskie 2) mówi tylko: «(Okrzyk)» i prosi o {b}(Napój).

## Karp w wannie
tags: Holiday, Food, Funny

Od trzech dni w naszej wannie pływa karp. Brat nazwał go {n}(Imię męskie 1) i co wieczór śpiewa mu (Piosenka). Cała rodzina myje się teraz w (Pomieszczenie).

W Wigilię babcia lepi pierogi z (Jedzenie), a barszcz pachnie aż na klatce schodowej. Dziadek wypatruje pierwszej gwiazdki przez (Rzeczownik 1) i trzy razy myli ją z (Pojazd).

Wreszcie dzielimy się opłatkiem. Wujek życzy wszystkim zdrowia i {d}(Przymiotnik) (Rzeczownik 2), a ciocia życzy sobie, żeby ktoś wreszcie się ożenił. Przy stole czeka jedno wolne miejsce dla wędrowca. W tym roku siada na nim (Zwierzę) i nikt nie ma odwagi nic powiedzieć.

Po kolacji tata gra kolędy na (Instrument muzyczny), a prezenty przynosi (Sławna osoba) w (Ubranie). A karp (Imię męskie 1)? Został z nami. Mieszka w akwarium, je {b}(Deser) i ma więcej fanów niż (Superbohater).

## Lany poniedziałek
tags: Holiday, Funny, Kids; dla dzieci

W Wielką Sobotę niesiemy koszyczek ze święconką. Mamy w nim jajka, chleb, sól, cukrowego baranka i {b}(Jedzenie). Babcia twierdzi, że nasze pisanki wyglądają jak (Owoc w l.mn.).

W niedzielę szukamy w ogrodzie zajączka. Zamiast zajączka znajdujemy pod krzakiem {b}(Zwierzę) z (Rzeczownik) w zębach.

Ale prawdziwa zabawa zaczyna się w poniedziałek. O szóstej rano budzi mnie (Dźwięk). To dziadek z wiadrem! Leje mi wodę prosto na {b}(Część ciała) i woła: «(Okrzyk)».

Uciekam do (Pomieszczenie), ale tam czeka siostra z (Narzędzie) i garnkiem wody. Lejemy się przez (Okres czasu). Mokre są firanki, dywan, dziadek, a nawet (Zwierzę domowe). Babcia mówi, że w jej czasach było jeszcze gorzej, i wylewa na dziadka cały dzbanek {d}(Napój).

## Imieniny cioci
tags: Funny, Food

W sobotę ciocia (Imię żeńskie 1) ma imieniny i jak co roku zaprasza całą rodzinę. Na stole stoją sałatka jarzynowa, śledzie w oleju i (Jedzenie 1).

Przynosimy cioci kwiaty, bombonierkę i {b}(Rzeczownik). Ciocia mówi: „Po co się wykosztowaliście!” i od razu chowa prezent do (Mebel).

Wujek (Imię męskie 1) wznosi toast i opowiada historię o (Zwierzę) i {ms}(Pojazd), którą słyszeliśmy już (Liczba) razy. Kuzynka (Imię żeńskie 2) chwali się, że została {n}(Zawód), a ciotka z {d}(Miasto) pyta mnie, kiedy wreszcie ślub.

Potem śpiewamy (Piosenka), a ciocia (Imię żeńskie 1) tańczy {b}(Taniec) z (Członek rodziny). Na pożegnanie każdy dostaje słoik {d}(Jedzenie 1) i kawałek {d}(Deser) na drogę.

## Na działce u dziadka
tags: Funny, Food, Kids; dla dzieci

W sobotę jedziemy na działkę dziadka. Dziadek dumnie pokazuje nam {b}(Warzywo 1) wielkości {d}(Pojazd). Sąsiad zza płotu, pan (Nazwisko), twierdzi, że u niego wszystko rośnie dwa razy większe, ale nikt mu nie wierzy.

Babcia siedzi w altance i pije {b}(Napój), a dziadek kładzie na grill kiełbaski i {b}(Jedzenie).

Nagle spod krzaka porzeczek wybiega (Zwierzę) i porywa {b}(Warzywo 1)! Dziadek rusza w pogoń z (Narzędzie) w ręce, potyka się o konewkę i ląduje w kompostowniku. Wszyscy wołamy: «(Okrzyk)».

Wieczorem siedzimy przy ognisku i śpiewamy (Piosenka). Dziadek mówi, że w przyszłym roku posadzi {b}(Owoc) i kupi psa obronnego. Albo od razu {b}(Baśniowe stworzenie).

## Ferie w Zakopanem
tags: Adventure, Funny

Na ferie jedziemy pociągiem do Zakopanego. W przedziale wujek (Imię męskie 1) zjada {b}(Jedzenie) i zapowiada, że jutro wejdzie na Giewont w (Ubranie 1). Ciocia tylko przewraca oczami.

Na Krupówkach kupujemy oscypki, ciupagę i {b}(Rzeczownik). Góral robi nam zdjęcie z (Zwierzę) w stroju białego misia.

Rano ruszamy na szlak. Jest (Pogoda) i zimno jak w (Miejsce). Na szlaku mijamy {b}(Baśniowe stworzenie) w (Kolor) (Ubranie 2). Pozdrawia nas uprzejmie i idzie dalej.

Wujek (Imię męskie 1) dotarł na szczyt jako ostatni, zmęczony i (Uczucie). Na dół zjechał {n}(Pojazd) i krzyczał «(Okrzyk)» przez (Okres czasu). Teraz mówi, że w góry pojedzie znowu w (Miesiąc).

## Pod żaglami na Mazurach
tags: Adventure, Animals

W lipcu płyniemy żaglówką po Mazurach. Kapitanem jest wujek (Imię męskie 1), który przez cały rok oglądał filmy o (Zawód w l.mn.). Nasza łódka nazywa się „(Śmieszne słowo)”.

Pierwszego dnia przychodzi (Pogoda) i łódka kołysze się jak (Mebel). Wujek krzyczy: „Refuj żagle!”, ale nikt nie wie, co to znaczy, więc wszyscy zaczynamy (Czasownik).

Nagle z wody wyskakuje (Ryba) i ląduje prosto w (Ubranie) wujka. Wujek z wrażenia wypada za burtę. Wyciągamy go {n}(Narzędzie).

Wieczorem w porcie śpiewamy szanty, a (Owad w l.mn.) gryzą nas bez litości. Ciocia gra na (Instrument muzyczny), a wujek opowiada o (Baśniowe stworzenie) z dna jeziora. Nikt nie śpi aż do rana.

## Noc w nawiedzonym zamku
tags: Spooky, Adventure

Nasza klasa nocuje w starym zamku nad (Miejsce). Przewodnik, pan (Nazwisko 1), szepcze, że po północy po korytarzach chodzi Biała Dama z (Zwierzę) na smyczy. W lochu pachnie {n}(Jedzenie) i nikt nie chce wiedzieć dlaczego.

Dokładnie o północy słychać (Dźwięk). Drzwi otwierają się same i do sali wchodzi (Baśniowe stworzenie) w (Ubranie). Gra na (Instrument muzyczny) i tańczy {b}(Taniec).

(Imię męskie 1) chowa się pod (Mebel), a (Imię żeńskie 1) woła: «(Okrzyk)» i rzuca w zjawę {n}(Rzeczownik).

Rano okazuje się, że to był pan (Nazwisko 1) w prześcieradle. Tylko nikt nie umie wytłumaczyć, skąd na schodach są ślady {d}(Ptak).

## Niedzielny obiad u babci
tags: Food, Funny, Kids; dla dzieci

W każdą niedzielę jemy obiad u babci. Już na klatce schodowej pachnie rosołem i {n}(Jedzenie 1). Babcia otwiera drzwi w fartuchu w kwiatki i woła: „Jak wy schudliście!”

Najpierw jest rosół z makaronem, potem schabowy z ziemniakami i {n}(Warzywo). Na środku stołu stoi wielka miska {d}(Jedzenie 1). Dziadek siada najbliżej i udaje, że czyta gazetę.

Kiedy mówię, że już nie mogę, babcia nakłada mi jeszcze kawałek {d}(Przymiotnik) (Deser). „Dziecko, ty nic nie jesz! Chude jak (Narzędzie)!” Pod stołem (Zwierzę domowe) babci dostaje resztki i mruga do mnie porozumiewawczo.

Po obiedzie dziadek zasypia, kiedy w telewizji leci (Program telewizyjny). Na drogę babcia pakuje nam słoik bigosu, pół sernika i {b}(Rzeczownik). W drzwiach wołamy: «(Okrzyk)», a babcia już planuje menu na przyszłą niedzielę.

## Smok wawelski
tags: History, Animals, Kids; dla dzieci

Dawno temu w jamie pod Wawelem mieszkał smok. Był wielki, zielony i bardzo (Przymiotnik). Codziennie zjadał {b}(Zwierzę), dwie owce i {b}(Deser) na deser.

Król Krak był (Uczucie). Ogłosił, że kto pokona smoka, dostanie rękę królewny i {b}(Rzeczownik) na dokładkę. Przyszedł rycerz z (Narzędzie), ale smok kichnął i rycerz uciekł aż do (Miasto). Przyjechał drugi rycerz na (Pojazd), ale i on uciekał przez (Okres czasu).

Wtedy szewc Skuba wpadł na pomysł. Wypchał barana siarką i {n}(Jedzenie) i zostawił go przed jamą. Smok połknął barana w całości i poczuł ogień w (Część ciała).

Pobiegł do Wisły i pił, i pił, aż zrobił się wielki jak (Budynek). A potem: (Dźwięk)! Smoka nie było. Skuba ożenił się z królewną, a na weselu cały Kraków tańczył {b}(Taniec).

## Tajemnice dworu Mieszka
tags: History, Funny

Rok 966. Książę Mieszko budzi się w Gnieźnie i postanawia, że od dziś wszystko będzie jak w (Kraj). Każe zbudować gród z {d}(Materiał) i wysyła posłańca na (Pojazd), żeby rozgłosił nowinę.

Wkrótce do Gniezna przyjeżdża Dobrawa z posagiem: dwie skrzynie złota, (Liczba) beczek miodu i (Przymiotnik) (Rzeczownik). Mieszko zakochuje się od pierwszego wejrzenia, ale najbardziej w posagu.

Ich syn Bolesław już w kołysce wymachuje {n}(Narzędzie) i mówi, że chce (Czasownik). Lata później zostaje królem i dostaje przydomek Chrobry, bo podobno jednym ciosem pokonał {b}(Baśniowe stworzenie).

Kiedy w odwiedziny przyjeżdża cesarz Otto, Bolesław podaje mu {b}(Jedzenie), tańczy {b}(Taniec) i gra na (Instrument muzyczny). Kronikarz zapisuje wszystko, ale gubi notatki w (Pomieszczenie). Dlatego do dziś nikt nie wie, co tam się naprawdę działo. Ja podejrzewam, że stoi za tym (Sławna osoba).

## Miłość w tramwaju
tags: Romance, Funny

Codziennie rano (Imię męskie 1) jedzie tramwajem do pracy. I codziennie na przystanku przy (Budynek) wsiada ona: (Imię żeńskie 1), w (Kolor) (Ubranie), z (Zwierzę domowe 1) w koszyku.

(Imię męskie 1) jest zbyt (Uczucie), żeby się odezwać. Przez (Okres czasu) tylko na nią patrzy. Wreszcie postanawia działać: kupuje {b}(Deser), pisze wiersz o (Owoc) i (Przysłówek) ćwiczy przed lustrem.

We wtorek tramwaj gwałtownie hamuje. (Imię męskie 1) traci równowagę i ląduje prosto na kolanach {d}(Imię żeńskie 1), a deser ląduje na (Część ciała) motorniczego.

(Imię żeńskie 1) śmieje się i mówi: «(Okrzyk)». Okazuje się, że od miesiąca czekała, aż on się odezwie. Dziś jeżdżą razem, a (Zwierzę domowe 1) ma własny bilet miesięczny.

## Sobota na bazarku
tags: Food, Funny

W sobotę rano idę z babcią na bazarek. Babcia ma listę zakupów długą jak (Pojazd). Pierwsza jest pani (Nazwisko) od jajek, która sprzedaje też {b}(Rzeczownik) i najświeższe plotki z osiedla.

Pan od warzyw zachwala: „Pomidory jak (Owoc w l.mn.)! Ogórki prosto z {d}(Miejsce)!”. Babcia ogląda każdą marchewkę jak (Zawód) i targuje się przez (Okres czasu).

Nagle z budki z rybami ucieka (Ryba) i skacze między skrzynkami. Wszyscy wołają: «(Okrzyk)», a (Zwierzę) z sąsiedniego stoiska rusza w pogoń.

Wracamy z siatkami, w których są ziemniaki, kiszona kapusta i (Przymiotnik) (Warzywo). Babcia mówi, że w przyszłą sobotę kupi jeszcze {b}(Zwierzę domowe). Dziadek jeszcze o tym nie wie.

## Matura z matematyki
tags: School, Funny

Jest maj i dziś piszemy maturę. Na sali gimnastycznej stoi (Liczba 1) ławek. Mam ze sobą trzy długopisy, kanapkę z (Jedzenie) i maskotkę na szczęście.

Pani (Nazwisko) chodzi między ławkami jak (Zwierzę) na polowaniu. Pierwsze zadanie brzmi: „Oblicz, ile waży (Rzeczownik), jeśli pociąg jedzie z prędkością (Liczba 2) km/h z {d}(Miasto 1) do (Miasto 2)”.

Drugie zadanie jest o (Planeta) i {ms}(Owoc). Kolega z ławki obok, (Imię męskie 1), pisze coś (Przysłówek) i co chwilę szepcze: «(Okrzyk)».

Po trzech godzinach oddaję pracę. Nie pamiętam ani jednego wzoru, ale na marginesie jest piękny rysunek {d}(Baśniowe stworzenie). Wyniki będą w lipcu. Do tego czasu zamierzam tylko (Czasownik).

## Na planie filmowym
tags: Funny, Adventure

Mój wujek dostał rolę statysty w nowym filmie, w którym gra (Sławna osoba). Ma to być nowa wersja filmu (Film), tylko dłuższa i z większą liczbą wybuchów.

Reżyser, pan (Nazwisko), woła przez megafon: „Akcja!”. Wujek ma tylko przejść przez ulicę z (Zwierzę 1) na smyczy. Niestety (Zwierzę 1) od razu ucieka do (Budynek).

Ujęcie powtarzają (Liczba) razy. Za każdym razem coś się psuje: raz pada (Pogoda), raz wujek potyka się o {b}(Rzeczownik), a raz charakteryzatorka przykleja mu wąsy na {b}(Część ciała).

W końcu reżyser jest tak (Uczucie), że zmienia scenariusz. Teraz wujek gra główną rolę jako (Zawód). Premiera jest w (Miesiąc), a wujek już ćwiczy, jak (Czasownik) na czerwonym dywanie.

## Wakacje nad Bałtykiem
tags: Funny, Food, Kids; dla dzieci

W sierpniu jedziemy nad morze, do (Miasto). Pociąg jest tak pełny, że całą drogę stoję na korytarzu obok (Członek rodziny) i walizki.

Na plaży tata od rana rozstawia parawan. Rozstawia go (Okres czasu), ale za to mamy własne królestwo. Woda ma dwanaście stopni. Brat wchodzi do morza (Przysłówek), woła: «(Okrzyk)» i wraca na brzeg w rekordowym czasie. Mama smaruje nas kremem o zapachu {d}(Owoc).

Potem idziemy na gofry z bitą śmietaną i {n}(Deser). Nagle nadlatuje (Ptak) i porywa mi gofra prosto z {d}(Część ciała).

Na deptaku kupujemy {b}(Przymiotnik) (Rzeczownik) z napisem „Pozdrowienia znad morza”. Wieczorem na plaży spotykamy {b}(Baśniowe stworzenie) i razem puszczamy latawce do zachodu słońca.

## Szkolne jasełka
tags: Holiday, School, Kids; dla dzieci

W grudniu nasza klasa przygotowuje jasełka. Pani (Nazwisko 1) rozdaje role: (Imię męskie 1) jest pastuszkiem, (Imię żeńskie 1) aniołem, a ja gram osiołka. Kostium robię z kartonu i {d}(Materiał).

Na próbach wszystko idzie (Przysłówek). Ale w dniu przedstawienia (Imię męskie 1) zapomina tekstu i zamiast kolędy śpiewa (Piosenka). Potem (Imię żeńskie 1) zaczepia skrzydłem o {b}(Rzeczownik) i spada z nieba prosto na {b}(Mebel).

Trzej królowie przynoszą w darze złoto, kadzidło i {b}(Jedzenie). Do szopki wchodzi (Zwierzę) z gospodarstwa obok i zjada całe siano.

Na widowni babcia płacze ze wzruszenia, a dziadek nagrywa wszystko telefonem do góry nogami. Pani (Nazwisko 1) woła na koniec: «(Okrzyk)» i obiecuje, że w przyszłym roku zrobimy musical na podstawie filmu (Film).

## Dzień w zoo
tags: Animals, Kids, Funny; dla dzieci

W niedzielę idziemy z tatą do zoo. Pani w kasie daje nam mapę i ostrzega, żeby nie karmić {d}(Zwierzę 1).

Najpierw idziemy do słoni. Słoń akurat się kąpie i oblewa tatę {n}(Napój). Potem oglądamy małpy, które jedzą {b}(Jedzenie) i robią miny do (Członek rodziny) z innej wycieczki. W terrarium mieszka (Przymiotnik) (Zwierzę 2) o imieniu (Imię).

Najdłużej stoimy przy wybiegu {d}(Zwierzę 1). Akurat jest pora karmienia i opiekun tańczy przed wybiegiem {b}(Taniec). Wszyscy klaszczą, a tata mówi, że to najlepszy występ w (Miasto).

Na koniec kupujemy lody o smaku {d}(Warzywo) i pluszaka, który wygląda jak (Zwierzę 1). W drodze powrotnej tata jest tak (Uczucie), że chce zostać {n}(Zawód) w zoo.
