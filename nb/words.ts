// Norwegian (Bokmål) word types for blanks: a hint for each and wand words in the form the blank asks for.
// Nouns are written "word:gender" (m, f or n) in their singular indefinite form; the gender lets the finished
// story fix "en"/"ei"/"et" before them and lets the wand give plural and definite forms ("hund" → "hunder", "hunden").
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	/** What kind of word the answer is, so the story can agree with it. */
	kind: Kind;
	/** Wand words. Nouns carry their gender: "hund:m". */
	words: string[];
}

// Commas inside «song titles» don't split the list: «Ja, vi elsker» is one wand word.
const list = (words: string) => words.split(/,\s*(?![^«»]*»)/);
const noun = (hint: string, words: string): Category => ({ hint, kind: 'noun', words: list(words) });
const adjective = (hint: string, words: string): Category => ({ hint, kind: 'adjective', words: list(words) });
const other = (hint: string, words: string): Category => ({ hint, kind: 'other', words: list(words) });

/** Keys are lowercase, as written in a story's blanks after tidying ("Substantiv" → "substantiv"). */
export const CATEGORIES: Record<string, Category> = {
	adjektiv: adjective('Et ord som beskriver noe: stor, rar, klissete.', 'stor, liten, rar, sint, søt, ekkel, deilig, skummel, vakker, sur, sjenert, lat, rask, treg, klissete, slimete, fjollete, gigantisk, bitteliten, morsom, fantastisk, våt, tørr, varm, kald, gammel, ny, hemmelig, magisk, skitten, myk, hard, høylytt, sulten, trøtt, stinkende, glitrende, rund, flat, pjuskete, sjarmerende, kjedelig'),
	komparativ: other('Et beskrivende ord som sammenligner: større, raskere, rarere.', 'større, mindre, rarere, raskere, kulere, tregere, morsommere, eldre, skumlere, søtere, verre, bedre'),
	superlativ: other('Et beskrivende ord i superlativ: størst, raskest, rarest.', 'størst, minst, rarest, raskest, kulest, tregest, morsomst, eldst, skumlest, søtest, verst, best'),
	farge: adjective('En farge: rød, grønn, lilla.', 'rød, blå, grønn, gul, rosa, lilla, oransje, svart, hvit, turkis, brun, grå'),
	følelse: adjective('Hvordan noen har det: glad, sint, forvirret.', 'glad, trist, sint, redd, forvirret, stolt, sjalu, flau, nervøs, forelsket, lykkelig, skuffet'),

	substantiv: noun('En ting, noe du kan se eller ta på: sokk, sykkel, eple.', 'sokk:m, paraply:m, tannbørste:m, ost:m, sykkel:m, lampe:f, ballong:m, pute:f, kopp:m, gaffel:m, hatt:m, stol:m, nøkkel:m, brødskive:f, skje:f, dorull:m, tekanne:f, telefon:m, bøtte:f, matboks:m, eple:n, hus:n, kart:n, speil:n, egg:n, bilde:n, vindu:n, troll:n, kjeks:m, pølse:f'),
	dyr: noun('Et dyr: elg, giraff, ekorn.', 'elg:m, ku:f, hest:m, gris:m, katt:m, hund:m, sau:m, ulv:m, isbjørn:m, pingvin:m, giraff:m, krokodille:m, rev:m, ekorn:n, gås:f, høne:f, frosk:m, lemen:n, flodhest:m, sjøløve:m, hval:m, lama:m, dovendyr:n, kamel:m'),
	kjæledyr: noun('Et dyr man kan ha hjemme: hamster, gullfisk, kanin.', 'hamster:m, marsvin:n, gullfisk:m, undulat:m, kanin:m, katt:m, hund:m, skilpadde:f'),
	fugl: noun('En fugl: måke, ugle, papegøye.', 'måke:f, kråke:f, ugle:f, papegøye:m, pingvin:m, spurv:m, ørn:m, struts:m, flamingo:m, høne:f'),
	fisk: noun('En fisk: laks, torsk, hai.', 'laks:m, torsk:m, makrell:m, hai:m, sei:m, ål:m, gullfisk:m, sild:f, kveite:f'),
	insekt: noun('Et lite kryp: mygg, flue, marihøne.', 'mygg:m, flue:f, maur:m, bie:f, sommerfugl:m, edderkopp:m, marihøne:f, gresshoppe:f, veps:m, kakerlakk:m'),
	fantasivesen: noun('Et vesen fra eventyr eller fantasien: troll, drage, enhjørning.', 'troll:n, nisse:m, drage:m, enhjørning:m, hulder:f, spøkelse:n, vampyr:m, zombie:m, havfrue:f, varulv:m, romvesen:n'),
	mat: noun('Noe å spise: pizza, brunost, vaffel.', 'taco:m, pizza:m, pølse:f, brunost:m, lapskaus:m, fiskekake:f, kjøttkake:f, vaffel:m, pannekake:f, lefse:f, laks:m, banan:m, gulrot:f, rømmegrøt:m, hamburger:m, sushi:m, potet:m, smørbrød:n'),
	dessert: noun('Noe søtt etter middagen: is, bløtkake, pudding.', 'is:m, kake:f, sjokolademousse:m, riskrem:m, vaffel:m, pudding:m, karamellpudding:m, bløtkake:f, eplekake:f'),
	drikke: noun('Noe å drikke: melk, brus, kakao.', 'melk:f, brus:m, kakao:m, saft:f, juice:m, kaffe:m, te:m, vann:n, smoothie:m, iste:m, eplemost:m'),
	frukt: noun('En frukt eller et bær: eple, banan, jordbær.', 'eple:n, banan:m, appelsin:m, pære:f, kiwi:m, ananas:m, jordbær:n, plomme:f, drue:f, melon:m, sitron:m, blåbær:n'),
	grønnsak: noun('En grønnsak: gulrot, brokkoli, løk.', 'gulrot:f, brokkoli:m, potet:m, løk:m, agurk:m, tomat:m, kålrot:f, ert:f, mais:m, paprika:m, squash:m, purre:m'),
	yrke: noun('En jobb: lege, lærer, astronaut.', 'lege:m, lærer:m, brannmann:m, politibetjent:m, bonde:m, rørlegger:m, astronaut:m, frisør:m, kokk:m, pilot:m, tannlege:m, bussjåfør:m, prest:m, klovn:m, bibliotekar:m, dyrlege:m, snekker:m'),
	klesplagg: noun('Noe man har på seg: genser, lue, slips.', 'genser:m, bukse:f, sokk:m, lue:f, skjerf:n, jakke:f, kjole:m, vott:m, støvel:m, badebukse:f, slips:n, joggebukse:f, regnfrakk:m, tøffel:m, bunad:m'),
	kroppsdel: noun('En del av kroppen: nese, albue, kne.', 'nese:f, albue:m, tå:f, kne:n, øre:n, hake:f, navle:m, rumpe:f, mage:m, tunge:f, finger:m, hode:n, øyenbryn:n, ankel:m, nesebor:n, armhule:f'),
	instrument: noun('Et musikkinstrument: gitar, tuba, hardingfele.', 'gitar:m, fiolin:m, tromme:f, piano:n, fløyte:f, hardingfele:f, tuba:m, triangel:m, munnspill:n, saksofon:m, trompet:m, banjo:m, trekkspill:n'),
	materiale: noun('Det noe er laget av: tre, plast, gull.', 'tre:n, plast:m, gull:n, glass:n, ull:f, papp:m, stein:m, gelé:m, sjokolade:m, gummi:m, sølvpapir:n, slim:n, marsipan:m'),
	vær: noun('Hvordan været er: regn, tåke, storm.', 'regn:n, snø:m, sol:f, tåke:f, hagl:n, storm:m, sludd:n, torden:m, vind:m, yr:n, regnbue:m, orkan:m'),
	kjøretøy: noun('Noe man kan kjøre eller reise med: traktor, trikk, ubåt.', 'bil:m, buss:m, traktor:m, sykkel:m, båt:m, fly:n, tog:n, sparkesykkel:m, helikopter:n, ubåt:m, rakett:m, trikk:m, gravemaskin:m, moped:m'),
	møbel: noun('Et møbel: sofa, kommode, gyngestol.', 'sofa:m, stol:m, bord:n, seng:f, lampe:f, skap:n, hylle:f, kommode:m, lenestol:m, gyngestol:m'),
	leke: noun('Noe å leke med: bamse, jojo, puslespill.', 'bamse:m, ball:m, dukke:f, drage:m, jojo:m, puslespill:n, sprettball:m, gummiand:f, lekebil:m, kortstokk:m'),
	verktøy: noun('Et verktøy: hammer, sag, skrutrekker.', 'hammer:m, sag:f, skrutrekker:m, drill:m, tang:f, øks:f, målebånd:n, spade:m'),
	rom: noun('Et rom i et hus: kjøkken, loft, kjeller.', 'kjøkken:n, bad:n, stue:f, soverom:n, kjeller:m, loft:n, gang:m, garasje:m, vaskerom:n, bod:f'),
	bygning: noun('En bygning: slott, fyrtårn, hytte.', 'skole:m, kirke:f, slott:n, hytte:f, fyrtårn:n, sykehus:n, stavkirke:f, fjøs:n, skyskraper:m, tårn:n'),
	sport: noun('En idrett eller et spill: fotball, curling, sjakk.', 'fotball:m, langrenn:n, håndball:m, curling:m, bowling:m, sjakk:m, golf:m, skihopp:n, tennis:m'),
	sykdom: noun('Noe man kan bli syk av: hikke, forkjølelse, influensa.', 'forkjølelse:m, hikke:m, influensa:m, hodepine:m, omgangssyke:m, mageknip:n'),
	familiemedlem: noun('Noen i familien: tante, bestefar, lillebror.', 'mamma:f, pappa:m, onkel:m, tante:f, bestemor:f, bestefar:m, fetter:m, kusine:f, lillebror:m, storesøster:f'),

	verb: other('Noe man gjør, slik det står etter «å»: hoppe, synge, snorke.', 'spise, hoppe, danse, synge, løpe, sove, svømme, klatre, rope, hviske, nyse, kile, sparke, kaste, snorke, gråte, le, fly, sykle, krype, vralte, gnage, rape, plaske, jodle, trampe, slikke, vinke, skli, gjespe, bjeffe, mumle'),
	'verb i presens': other('Noe man gjør nå, som slutter på -r: hopper, synger, snorker.', 'spiser, hopper, danser, synger, løper, sover, svømmer, klatrer, roper, hvisker, nyser, kiler, sparker, kaster, snorker, gråter, ler, flyr, sykler, kryper, vralter, gnager, raper, plasker, jodler, tramper, slikker, vinker, sklir, gjesper, bjeffer, mumler'),
	'verb i fortid': other('Noe man gjorde, i fortid: hoppet, sang, snorket.', 'spiste, hoppet, danset, sang, løp, sov, svømte, klatret, ropte, hvisket, nøs, kilte, sparket, kastet, snorket, gråt, lo, fløy, syklet, krøp, vraltet, gnagde, rapte, plasket, jodlet, trampet, slikket, vinket, skled, gjespet, bjeffet, mumlet'),
	'verb i perfektum': other('Noe man har gjort, slik det står etter «har»: hoppet, sunget, snorket.', 'spist, hoppet, danset, sunget, løpt, sovet, svømt, klatret, ropt, hvisket, nyst, kilt, sparket, kastet, snorket, grått, ledd, fløyet, syklet, krøpet, vraltet, gnagd, rapt, plasket, jodlet, trampet, slikket, vinket, sklidd, gjespet, bjeffet, mumlet'),
	'verb -ende': other('Noe som skjer akkurat nå, som slutter på -ende: hoppende, syngende.', 'spisende, hoppende, dansende, syngende, løpende, sovende, svømmende, klatrende, ropende, hviskende, nysende, sparkende, snorkende, gråtende, leende, flyvende, krypende, vraltende, plaskende, jodlende, trampende, vinkende, gjespende, bjeffende, mumlende'),
	adverb: other('Hvordan noe skjer: fort, forsiktig, dramatisk.', 'fort, sakte, forsiktig, plutselig, høylytt, stille, lykkelig, dramatisk, klønete, elegant, hemmelighetsfullt, kjempefort, baklengs, søvnig, nervøst, stolt, motvillig'),

	navn: other('Et navn: Ola, Kari, Sniffen.', 'Ola, Kari, Per, Lise, Sindre, Ingrid, Jonas, Emma, Nora, Magnus, Sofie, Henrik, Thea, Lars, Mia, Sniffen, Bobbo'),
	guttenavn: other('Et guttenavn: Ola, Magnus, Henrik.', 'Ola, Per, Sindre, Jonas, Magnus, Henrik, Lars, Kristian, Emil, Oskar, Aksel, Tobias'),
	jentenavn: other('Et jentenavn: Kari, Nora, Thea.', 'Kari, Lise, Ingrid, Emma, Nora, Sofie, Thea, Mia, Sigrid, Maja, Ella, Hedda'),
	etternavn: other('Et etternavn: Hansen, Olsen, Haugen.', 'Hansen, Johansen, Olsen, Larsen, Andersen, Pedersen, Nilsen, Berg, Haugen, Bakken, Fjellheim, Pølsestad'),
	sted: other('Et sted, i bestemt form: biblioteket, stranda, månen.', 'biblioteket, butikken, fjellet, stranda, kjøpesenteret, badeland, toalettet, månen, hytta, bussen, kjelleren, skogen, tannlegen, rommet'),
	by: other('En by: Bergen, Tromsø, Paris.', 'Oslo, Bergen, Trondheim, Stavanger, Tromsø, Paris, Tokyo, Hamar, Kristiansand, Bodø, Lillehammer, Ålesund, Hønefoss, Kautokeino'),
	land: other('Et land: Sverige, Japan, Brasil.', 'Norge, Sverige, Danmark, Island, Finland, Japan, Brasil, Egypt, Australia, Mexico, Italia, Canada'),
	tall: other('Et tall: 7, 42, en million.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1 000 000'),
	lyd: other('En lyd: pang, mjau, plask.', 'pang, mjau, voff, plask, bang, knirk, kvekk, pip, svisj, dunk, bø, prutt, tut'),
	utropsord: other('Noe man roper ut: Huff!, Jøss!, Jippi!', 'Huff!, Jøss!, Oi!, Hurra!, Uff da!, Æsj!, Jippi!, Neimen!, Fy søren!, Wow!, Jaså!, Aiai!'),
	tulleord: other('Et tullete ord, gjerne et du finner på: snurrepipperi, svisjbom.', 'snurrepipperi, tjohei, svisjbom, fnisefnis, bobbelibob, tullball, sprellemann, dingeling'),
	superhelt: other('En helt med superkrefter: Supermann, Spider-Man, Hulken.', 'Supermann, Batman, Spider-Man, Wonder Woman, Hulken, Iron Man, Kaptein Sabeltann, Black Widow'),
	'historisk person': other('Noen fra historien: Roald Amundsen, Kleopatra, Napoleon.', 'Harald Hårfagre, Roald Amundsen, Fridtjof Nansen, Henrik Ibsen, Edvard Munch, Napoleon, Kleopatra, Albert Einstein, Leif Eriksson, Olav den hellige'),
	kjendis: other('En kjent person: Aurora, Kygo, Erling Haaland.', 'Aurora, Kygo, Erling Haaland, Kong Harald, Ylvis, Taylor Swift, Karsten Warholm, Ada Hegerberg, Marcus og Martinus'),
	tidsrom: other('Hvor lenge noe varer: tre timer, et halvt sekund, en evighet.', 'tre timer, to uker, ett år, fem minutter, en evighet, et halvt sekund, hundre år, to dager'),
	ukedag: other('En dag i uka: mandag, fredag.', 'mandag, tirsdag, onsdag, torsdag, fredag, lørdag, søndag'),
	måned: other('En måned: januar, juli.', 'januar, februar, mars, april, mai, juni, juli, august, september, oktober, november, desember'),
	planet: other('En planet: Mars, Jupiter, Pluto.', 'Merkur, Venus, Jorda, Mars, Jupiter, Saturn, Uranus, Neptun, Pluto'),
	film: other('En film: Flåklypa Grand Prix, Frost, Titanic.', 'Frost, Flåklypa Grand Prix, Titanic, Harry Potter, Star Wars, Olsenbanden jr., Kon-Tiki, Shrek'),
	sang: other('En sang: «Ja, vi elsker», «Alle fugler».', '«Ja, vi elsker», «Bæ, bæ, lille lam», «Alle fugler», «Take on Me», «Lys og varme», «Hjulene på bussen»'),
	'tv-serie': other('En TV-serie: Skam, Farmen, Nytt på nytt.', 'Skam, Nytt på nytt, Side om side, Farmen, Kongen befaler, 71° nord, Jul i Blåfjell'),
	godteri: other('Noe søtt å kose seg med: lakris, seigmenn, Kvikk Lunsj.', 'Kvikk Lunsj, Smash, seigmenn, lakris, sjokolade, karamell, Twist, sukkerspinn'),
	merke: other('Et merke eller firma: IKEA, Freia, Lego.', 'IKEA, Freia, Tine, Lego, Apple, Nike, Kiwi, Rema 1000'),
	skolefag: other('Et fag på skolen: matte, gym, naturfag.', 'matte, norsk, gym, musikk, naturfag, engelsk, kunst og håndverk, mat og helse'),
	bokstav: other('En bokstav: Q, Æ, Å.', 'A, B, K, Q, X, Z, Æ, Ø, Å'),
	ord: other('Et hvilket som helst ord.', 'banan, plutselig, sokk, kjempe, tjohei, snørr, pølse, ja'),
	dans: other('En dans: vals, halling, robotdans.', 'vals, breakdance, macarena, halling, tango, robotdans, linedance, swing'),
	hobby: other('Noe man gjør på fritiden: strikking, fisking, gaming.', 'strikking, fisking, gaming, tegning, frimerkesamling, yoga, baking, skating, padling, fuglekikking'),
};

// Nouns that aren't wand words but are common enough to know the gender of, also as the last part of a
// compound ("fotballsko" is a kind of "sko").
const MORE_NOUNS =
	'bjørn:m, mann:m, kvinne:f, jente:f, gutt:m, barn:n, bok:f, brød:n, dyr:n, spill:n, fjell:n, hav:n, sjø:m, skog:m, vei:m, by:m, land:n, hånd:f, fot:m, tann:f, øye:n, munn:m, hår:n, arm:m, bein:n, rygg:m, sko:m, hjem:n, dør:f, vegg:m, tak:n, gulv:n, kniv:m, tallerken:m, flaske:f, pose:m, sekk:m, veske:f, lommebok:f, penn:m, blyant:m, avis:f, brev:n, pakke:f, gave:f, bolle:m, sukker:n, salt:n, smør:n, skinke:f, kylling:m, kjøtt:n, suppe:f, grøt:m, saus:m, ketchup:m, sennep:m, maskin:m, robot:m, datamaskin:m, mobil:m, nettbrett:n, radio:m, klokke:f, ur:n, måne:m, stjerne:f, sky:f, blomst:m, gress:n, sand:m, elv:f, innsjø:m, strand:f, øy:f, skip:n, venn:m, venninne:f, konge:m, dronning:f, prinsesse:f, prins:m, ridder:m, pirat:m, heks:f, trollmann:m, monster:n, vulkan:m, leilighet:m, toalett:n, butikk:m, kafé:m, restaurant:m, kino:m, barnehage:m, park:m, hage:m, gård:m, låve:f, stall:m, sirkus:n, museum:n, bibliotek:n, bank:m, fengsel:n, flyplass:m, stasjon:m, tunnel:m, bro:f, mur:m, gjerde:n, trapp:f, heis:m, fest:m, bursdag:m, ferie:m, tur:m, reise:f, kamp:m, lag:n, mål:n, pinne:m, tau:n, hanske:m, and:f, kake:f, rom:n, hus:n, bil:m, tre:n, papir:n, rett:m, middag:m, frokost:m, lunsj:m, ting:m, greie:f, sak:f, tiger:m, løve:m, ape:m, mus:f, rotte:f, slange:m, ørret:m, krabbe:m, hummer:m, søster:f, bror:m, mor:f, far:m, datter:f, sønn:m, baby:m, lærerinne:f, politi:n, skjorte:f, frakk:m, kåpe:f, sko:m, lommelykt:f, kosedyr:n, brett:n, ski:m, slede:m, kjelke:m, telt:n, sovepose:m, matpakke:f, mat:m, fugl:m, fisk:m, insekt:n, leke:f, verktøy:n, møbel:n, frukt:m, grønnsak:m, drikke:m, bygning:m, sport:m, sykdom:m, instrument:n, materiale:n, vær:n, sted:n, navn:n, svin:n, bryn:n, bor:n, bånd:n, renn:n, hopp:n, knip:n, bær:n, rot:f, skjegg:n, hjerte:n, ansikt:n, smil:n, blikk:n, teppe:n, flagg:n, slør:n, hotell:n, fat:n, lys:n, år:n, ønske:n, tokt:n, belte:n, dyne:f, uniform:m, drakt:f, kappe:f, termos:m, himmel:m, pels:m, hale:m, glasur:m, stemme:m, kveld:m, dag:m, idé:m, uke:f, natt:f, tale:m, sopp:m, krone:f, ring:m, tegning:f, plante:f, kjærlighet:m, liv:n, hode:n, vesen:n, kort:n, papp:m, lag:n, eventyr:n, kostyme:n, gevir:n, gress:n, hav:n';

/** Wand words that sound wrong in the plural ("brunoster", "lapskauser"): left out when a blank asks for more than one. */
export const MASS = new Set(
	'brunost, lapskaus, rømmegrøt, sushi, riskrem, sjokolademousse, melk, brus, kakao, saft, juice, kaffe, te, vann, iste, eplemost, plast, gull, ull, papp, gelé, sjokolade, gummi, sølvpapir, slim, marsipan, regn, snø, tåke, hagl, sludd, yr, torden, mais, brokkoli, squash, glass, tre'.split(
		/,\s*/,
	),
);

/** Every noun the game knows the gender of. */
export const NOUNS: Record<string, Gender> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender] = entry.split(':');
	if (word && gender && !NOUNS[word]) NOUNS[word] = gender as Gender;
}

/** A wand word without its gender: "hund:m" → "hund". */
export const bare = (entry: string) => entry.split(':')[0];
