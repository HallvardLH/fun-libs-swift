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
