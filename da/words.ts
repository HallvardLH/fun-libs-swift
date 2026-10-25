// Danish word types for blanks: a hint for each and wand words in the form the blank asks for.
// Nouns are written "ord:køn:flertal" (køn e for en-ord, t for et-ord) in their singular indefinite form. The gender lets the
// finished story fix en/et, den/det, min/mit and the adjective endings around a blank, and the plural feeds blanks that ask for one.
import type { Category } from '../scandinavian';

const make = (kind: Category['kind']) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/** One verb per row: infinitive, present, past and past participle (after "har"). */
const VERBS: [string, string, string, string][] = [
	['spise', 'spiser', 'spiste', 'spist'],
	['hoppe', 'hopper', 'hoppede', 'hoppet'],
	['danse', 'danser', 'dansede', 'danset'],
	['synge', 'synger', 'sang', 'sunget'],
	['løbe', 'løber', 'løb', 'løbet'],
	['sove', 'sover', 'sov', 'sovet'],
	['svømme', 'svømmer', 'svømmede', 'svømmet'],
	['klatre', 'klatrer', 'klatrede', 'klatret'],
	['skrige', 'skriger', 'skreg', 'skreget'],
	['hviske', 'hvisker', 'hviskede', 'hvisket'],
	['nyse', 'nyser', 'nøs', 'nyst'],
	['sparke', 'sparker', 'sparkede', 'sparket'],
	['kaste', 'kaster', 'kastede', 'kastet'],
	['snorke', 'snorker', 'snorkede', 'snorket'],
	['græde', 'græder', 'græd', 'grædt'],
	['grine', 'griner', 'grinede', 'grinet'],
	['flyve', 'flyver', 'fløj', 'fløjet'],
	['cykle', 'cykler', 'cyklede', 'cyklet'],
	['krybe', 'kryber', 'krøb', 'krøbet'],
	['bøvse', 'bøvser', 'bøvsede', 'bøvset'],
	['plaske', 'plasker', 'plaskede', 'plasket'],
	['gabe', 'gaber', 'gabede', 'gabet'],
	['bjæffe', 'bjæffer', 'bjæffede', 'bjæffet'],
	['mumle', 'mumler', 'mumlede', 'mumlet'],
	['vinke', 'vinker', 'vinkede', 'vinket'],
	['glide', 'glider', 'gled', 'gledet'],
	['fløjte', 'fløjter', 'fløjtede', 'fløjtet'],
	['klappe', 'klapper', 'klappede', 'klappet'],
	['kramme', 'krammer', 'krammede', 'krammet'],
	['kilde', 'kilder', 'kildede', 'kildet'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Navneord" → "navneord"). */
export const CATEGORIES: Record<string, Category> = {
	tillægsord: adjective('Et ord, der beskriver noget: stor, mærkelig, klistret.', 'stor, lille, mærkelig, vred, sød, ulækker, lækker, uhyggelig, smuk, sur, genert, doven, hurtig, langsom, klistret, slimet, fjollet, kæmpestor, sjov, fantastisk, våd, tør, varm, kold, gammel, ny, hemmelig, magisk, beskidt, blød, hård, højlydt, sulten, træt, stinkende, glitrende, rund, flad, pjusket, charmerende, kedelig'),
	komparativ: other('Et ord, der sammenligner: større, hurtigere, bedre.', 'større, mindre, mærkeligere, hurtigere, langsommere, sjovere, ældre, uhyggeligere, sødere, værre, bedre'),
	superlativ: other('Et ord på toppen: størst, hurtigst, mærkeligst.', 'størst, mindst, mærkeligst, hurtigst, langsomst, sjovest, ældst, uhyggeligst, sødest, værst, bedst'),
	farve: adjective('En farve: rød, grøn, lilla.', 'rød, blå, grøn, gul, lyserød, lilla, orange, sort, hvid, turkis, brun, grå'),
	følelse: adjective('Hvordan nogen har det: glad, trist, forvirret.', 'glad, trist, vred, bange, forvirret, stolt, jaloux, flov, nervøs, forelsket, lykkelig, skuffet'),

	navneord: noun('En ting, man kan se eller røre ved: sok, cykel, æg.', 'sok:e:sokker, paraply:e:paraplyer, tandbørste:e:tandbørster, ost:e:oste, cykel:e:cykler, lampe:e:lamper, ballon:e:balloner, pude:e:puder, kop:e:kopper, gaffel:e:gafler, hat:e:hatte, stol:e:stole, nøgle:e:nøgler, ske:e:skeer, halstørklæde:t:halstørklæder, tekande:e:tekander, telefon:e:telefoner, spejl:t:spejle, æg:t:æg, maleri:t:malerier, vindue:t:vinduer, landkort:t:landkort, sko:e:sko, vækkeur:t:vækkeure, kost:e:koste, stegepande:e:stegepander, rygsæk:e:rygsække, bold:e:bolde, kiks:e:kiks, pølse:e:pølser, bog:e:bøger'),
	dyr: noun('Et dyr: elefant, giraf, egern.', 'elefant:e:elefanter, ko:e:køer, hest:e:heste, gris:e:grise, kat:e:katte, hund:e:hunde, får:t:får, ulv:e:ulve, isbjørn:e:isbjørne, pingvin:e:pingviner, giraf:e:giraffer, krokodille:e:krokodiller, ræv:e:ræve, egern:t:egern, frø:e:frøer, flodhest:e:flodheste, hval:e:hvaler, lama:e:lamaer, dovendyr:t:dovendyr, kamel:e:kameler, abe:e:aber, delfin:e:delfiner, blæksprutte:e:blæksprutter, skildpadde:e:skildpadder, pindsvin:t:pindsvin, hare:e:harer, løve:e:løver'),
	kæledyr: noun('Et dyr derhjemme: hamster, kanin, guldfisk.', 'hamster:e:hamstere, marsvin:t:marsvin, guldfisk:e:guldfisk, undulat:e:undulater, kanin:e:kaniner, kat:e:katte, hund:e:hunde, skildpadde:e:skildpadder'),
	fugl: noun('En fugl: måge, ugle, papegøje.', 'måge:e:måger, krage:e:krager, ugle:e:ugler, papegøje:e:papegøjer, pingvin:e:pingviner, spurv:e:spurve, ørn:e:ørne, struds:e:strudse, flamingo:e:flamingoer, høne:e:høner, and:e:ænder, due:e:duer'),
	fisk: noun('En fisk: laks, torsk, haj.', 'laks:e:laks, torsk:e:torsk, makrel:e:makreller, haj:e:hajer, ål:e:ål, sild:e:sild'),
	insekt: noun('Et lille kryb: myg, myre, sommerfugl.', 'myg:e:myg, flue:e:fluer, myre:e:myrer, bi:e:bier, sommerfugl:e:sommerfugle, edderkop:e:edderkopper, mariehøne:e:mariehøns, græshoppe:e:græshopper, hveps:e:hvepse, kakerlak:e:kakerlakker'),
	eventyrvæsen: noun('Et væsen fra eventyr eller fantasi: drage, nisse, enhjørning.', 'trold:e:trolde, nisse:e:nisser, drage:e:drager, enhjørning:e:enhjørninger, spøgelse:t:spøgelser, vampyr:e:vampyrer, zombie:e:zombier, havfrue:e:havfruer, varulv:e:varulve, fe:e:feer, kæmpe:e:kæmper, heks:e:hekse, skelet:t:skeletter'),
	mad: noun('Noget at spise: frikadelle, pandekage, smørrebrød.', 'taco:e:tacos, pizza:e:pizzaer, frikadelle:e:frikadeller, pølse:e:pølser, pandekage:e:pandekager, flæskesteg:e:flæskestege, rugbrød:t:rugbrød, hotdog:e:hotdogs, burger:e:burgere, sushi:e:sushi, suppe:e:supper, salat:e:salater, smørrebrød:t:smørrebrød, fiskefilet:e:fiskefileter, lasagne:e:lasagner'),
	dessert: noun('Noget sødt efter maden: is, kage, vaffel.', 'is:e:is, budding:e:buddinger, kage:e:kager, chokolademousse:e:chokolademousser, vaffel:e:vafler, risalamande:e:risalamander, æbletærte:e:æbletærter, flødebolle:e:flødeboller, kanelsnegl:e:kanelsnegle, gelé:e:geléer'),
	drikkevare: noun('Noget at drikke: mælk, saft, kakao.', 'mælk:e:mælk, sodavand:e:sodavand, kakao:e:kakaoer, saft:e:safte, juice:e:juicer, kaffe:e:kaffer, te:e:te, vand:t:vande, smoothie:e:smoothies, gløgg:e:gløgg'),
	frugt: noun('En frugt eller et bær: æble, banan, jordbær.', 'æble:t:æbler, banan:e:bananer, appelsin:e:appelsiner, pære:e:pærer, kiwi:e:kiwier, ananas:e:ananasser, jordbær:t:jordbær, blomme:e:blommer, drue:e:druer, melon:e:meloner, citron:e:citroner, blåbær:t:blåbær, kirsebær:t:kirsebær'),
	grøntsag: noun('En grøntsag: gulerod, broccoli, løg.', 'gulerod:e:gulerødder, broccoli:e:broccolier, kartoffel:e:kartofler, løg:t:løg, agurk:e:agurker, tomat:e:tomater, majs:e:majs, peberfrugt:e:peberfrugter, squash:e:squash, porre:e:porrer, ært:e:ærter, spinat:e:spinat'),
	job: noun('Et arbejde: læge, lærer, astronaut.', 'læge:e:læger, lærer:e:lærere, brandmand:e:brandmænd, politibetjent:e:politibetjente, landmand:e:landmænd, blikkenslager:e:blikkenslagere, astronaut:e:astronauter, frisør:e:frisører, kok:e:kokke, pilot:e:piloter, tandlæge:e:tandlæger, buschauffør:e:buschauffører, præst:e:præster, klovn:e:klovne, bibliotekar:e:bibliotekarer, dyrlæge:e:dyrlæger, tømrer:e:tømrere'),
	tøj: noun('Noget, man har på: trøje, hue, slips.', 'trøje:e:trøjer, sok:e:sokker, hue:e:huer, halstørklæde:t:halstørklæder, jakke:e:jakker, kjole:e:kjoler, handske:e:handsker, støvle:e:støvler, badedragt:e:badedragter, slips:t:slips, pyjamas:e:pyjamasser, regnjakke:e:regnjakker, tøffel:e:tøfler, nederdel:e:nederdele'),
	kropsdel: noun('En del af kroppen: næse, albue, knæ.', 'næse:e:næser, albue:e:albuer, tå:e:tæer, knæ:t:knæ, øre:t:ører, hage:e:hager, navle:e:navler, mave:e:maver, tunge:e:tunger, finger:e:fingre, hoved:t:hoveder, øjenbryn:t:øjenbryn, ankel:e:ankler, armhule:e:armhuler, hånd:e:hænder, fod:e:fødder'),
	instrument: noun('Et musikinstrument: guitar, tuba, harmonika.', 'guitar:e:guitarer, violin:e:violiner, tromme:e:trommer, klaver:t:klaverer, fløjte:e:fløjter, tuba:e:tubaer, mundharmonika:e:mundharmonikaer, saxofon:e:saxofoner, trompet:e:trompeter, banjo:e:banjoer, harmonika:e:harmonikaer, blokfløjte:e:blokfløjter'),
	materiale: noun('Hvad noget er lavet af: træ, plastik, guld.', 'træ:t:træer, plastik:e:plastik, guld:t:guld, glas:t:glas, uld:e:uld, pap:e:pap, sten:e:sten, gummi:t:gummi, chokolade:e:chokolader, papir:t:papirer, slim:e:slim, metal:t:metaller, læder:t:læder'),
	vejr: noun('Hvordan vejret er: regn, tåge, storm.', 'regn:e:regn, sne:e:sne, sol:e:sole, tåge:e:tåger, hagl:t:hagl, storm:e:storme, torden:e:torden, vind:e:vinde, støvregn:e:støvregn, regnbue:e:regnbuer, orkan:e:orkaner'),
	køretøj: noun('Noget, man kører eller sejler i: traktor, sporvogn, ubåd.', 'bil:e:biler, bus:e:busser, traktor:e:traktorer, cykel:e:cykler, båd:e:både, fly:t:fly, tog:t:tog, helikopter:e:helikoptere, ubåd:e:ubåde, raket:e:raketter, sporvogn:e:sporvogne, gravemaskine:e:gravemaskiner, knallert:e:knallerter'),
	møbel: noun('Et møbel: sofa, kommode, gyngestol.', 'sofa:e:sofaer, stol:e:stole, bord:t:borde, seng:e:senge, skab:t:skabe, hylde:e:hylder, kommode:e:kommoder, lænestol:e:lænestole, gyngestol:e:gyngestole, skrivebord:t:skriveborde'),
	legetøj: noun('Noget at lege med: bamse, jojo, puslespil.', 'bamse:e:bamser, bold:e:bolde, dukke:e:dukker, drage:e:drager, jojo:e:jojoer, puslespil:t:puslespil, legetøjsbil:e:legetøjsbiler, kortspil:t:kortspil, robot:e:robotter, snurretop:e:snurretoppe'),
	værktøj: noun('Et værktøj: hammer, sav, skruetrækker.', 'hammer:e:hamre, sav:e:save, skruetrækker:e:skruetrækkere, boremaskine:e:boremaskiner, tang:e:tænger, økse:e:økser, målebånd:t:målebånd, spade:e:spader, skruenøgle:e:skruenøgler'),
	rum: noun('Et rum i huset: køkken, kælder, loft.', 'køkken:t:køkkener, badeværelse:t:badeværelser, stue:e:stuer, soveværelse:t:soveværelser, kælder:e:kældre, loft:t:lofter, gang:e:gange, garage:e:garager, vaskerum:t:vaskerum, depotrum:t:depotrum, altan:e:altaner'),
	bygning: noun('En bygning: slot, fyrtårn, hytte.', 'skole:e:skoler, kirke:e:kirker, slot:t:slotte, hytte:e:hytter, fyrtårn:t:fyrtårne, hospital:t:hospitaler, lade:e:lader, skyskraber:e:skyskrabere, tårn:t:tårne, museum:t:museer, stadion:t:stadioner, station:e:stationer'),
	sted: noun('Et sted: bibliotek, strand, svømmehal.', 'bibliotek:t:biblioteker, supermarked:t:supermarkeder, park:e:parker, strand:e:strande, indkøbscenter:t:indkøbscentre, måne:e:måner, skov:e:skove, biograf:e:biografer, svømmehal:e:svømmehaller, legeplads:e:legepladser, lufthavn:e:lufthavne, bageri:t:bagerier, campingplads:e:campingpladser'),
	sport: noun('En sport eller et spil: fodbold, skak, curling.', 'fodbold:e:fodbold, håndbold:e:håndbold, curling:e:curling, skak:e:skak, golf:e:golf, tennis:e:tennis, svømning:e:svømning, volleyball:e:volleyball, skiløb:t:skiløb, badminton:e:badminton, ishockey:e:ishockey'),
	sygdom: noun('Noget, man kan blive syg af: hikke, forkølelse, influenza.', 'hikke:e:hikke, forkølelse:e:forkølelser, influenza:e:influenzaer, hoste:e:hoste, feber:e:feber, mavesyge:e:mavesyger, allergi:e:allergier, hovedpine:e:hovedpiner'),
	slægtning: noun('Nogen i familien: tante, morfar, fætter.', 'mor:e:mødre, far:e:fædre, onkel:e:onkler, tante:e:tanter, farmor:e:farmødre, morfar:e:morfædre, fætter:e:fætre, kusine:e:kusiner, bror:e:brødre, søster:e:søstre, gudmor:e:gudmødre'),
	slik: noun('Slik: lakrids, vingummi, bolsje.', 'tyggegummi:t:tyggegummier, chokolade:e:chokolader, lakrids:e:lakridser, karamel:e:karameller, slikkepind:e:slikkepinde, skumfidus:e:skumfiduser, vingummi:e:vingummier, bolsje:t:bolsjer, lakridspibe:e:lakridspiber'),

	udsagnsord: other('Noget, man gør, som efter »at«: hoppe, synge, snorke.', verbs(0)),
	'udsagnsord i nutid': other('Noget, nogen gør nu: hopper, synger, snorker.', verbs(1)),
	'udsagnsord i datid': other('Noget, nogen gjorde: hoppede, sang, snorkede.', verbs(2)),
	'udsagnsord i tillægsform': other('Noget, der allerede er sket, som efter »har«: hoppet, sunget, snorket.', verbs(3)),
	biord: other('Hvordan noget sker: hurtigt, forsigtigt, dramatisk.', 'hurtigt, langsomt, forsigtigt, pludselig, højt, stille, lykkeligt, dramatisk, klodset, elegant, hemmeligt, stolt, nervøst, i fuld fart, baglæns'),

	navn: other('Et navn: Anna, Mikkel, Pjuske.', 'Anna, Sofie, Mikkel, Emma, Oliver, Ida, Frederik, Freja, Magnus, Clara, Karla, Pjuske'),
	drengenavn: other('Et drenge- eller mandenavn: Mikkel, Oliver, Magnus.', 'Mikkel, Oliver, Frederik, Magnus, Bo, William, Noah, Victor, Emil, Oscar, Alfred, Simon'),
	pigenavn: other('Et pige- eller kvindenavn: Anna, Freja, Clara.', 'Anna, Sofie, Emma, Ida, Freja, Clara, Laura, Ella, Alma, Mathilde, Karla, Liva'),
	efternavn: other('Et efternavn: Jensen, Nielsen, Hansen.', 'Jensen, Nielsen, Hansen, Pedersen, Andersen, Christensen, Larsen, Sørensen, Rasmussen, Jørgensen, Petersen, Madsen'),
	by: other('En by: København, Skagen, Ribe.', 'København, Aarhus, Odense, Aalborg, Roskilde, Esbjerg, Skagen, Ribe, Paris, Tokyo, Herning, Kolding'),
	land: other('Et land: Danmark, Japan, Brasilien.', 'Danmark, Sverige, Norge, Tyskland, Island, Japan, Brasilien, Egypten, Australien, Italien, Canada, Mexico'),
	tal: other('Et tal: 7, 42, en million.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1.000.000'),
	lyd: other('En lyd: bum, miau, plask.', 'bum, miau, vuf, plask, bang, knæk, kvak, pip, svup, muh, nam, atjuu'),
	udråb: other('Noget, man udbryder: Av!, Hurra!, Ups!', 'Av!, Hov!, Uha!, Wow!, Hurra!, Ups!, Hold da op!, Jamen dog!, Åh nej!, Puha!, Juhu!, Pyt!'),
	opfundetord: other('Et fjollet ord, helst opfundet: snurrevims, fnidderfnadder.', 'snurrevims, flapsen, rodebutik, bumsen, klaskeding, fnidderfnadder, pjattepuf, tjubang'),
	superhelt: other('En helt med superkræfter: Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Captain America, Black Widow'),
	'historisk person': other('Nogen fra historien: Harald Blåtand, Cleopatra, Napoleon.', 'Harald Blåtand, Christian IV, Albert Einstein, H.C. Andersen, Niels Bohr, Karen Blixen, Leonardo da Vinci, Cleopatra, Napoleon, Tycho Brahe'),
	'kendt person': other('En kendt person: Mads Mikkelsen, Medina, Viktor Axelsen.', 'Mads Mikkelsen, Lukas Graham, Caroline Wozniacki, Viktor Axelsen, Medina, Nicklas Bendtner, Taylor Swift, Pilou Asbæk, Christian Eriksen'),
	tidsrum: other('Hvor længe noget varer: tre timer, et halvt sekund, en evighed.', 'tre timer, to uger, et år, fem minutter, en evighed, et halvt sekund, hundrede år, to dage'),
	ugedag: other('En dag i ugen: mandag, fredag.', 'mandag, tirsdag, onsdag, torsdag, fredag, lørdag, søndag'),
	måned: other('En måned: januar, juli.', 'januar, februar, marts, april, maj, juni, juli, august, september, oktober, november, december'),
	planet: other('En planet: Mars, Jupiter, Pluto.', 'Merkur, Venus, Jorden, Mars, Jupiter, Saturn, Uranus, Neptun, Pluto'),
	film: other('En film: Olsen-banden, Frost, Titanic.', 'Olsen-banden, Jagten, Frost, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Ternet Ninja, Far til fire'),
	sang: other('En sang: “Lille Peter Edderkop”, “Se det sner”.', '“Lille Peter Edderkop”, “Højt på en gren”, “Se det sner”, “Dancing Queen”, “Mariehønen Evigglad”, “Bjørnen sover”, “Jeg gik mig over sø og land”'),
	'tv-serie': other('En tv-serie: Matador, Borgen, Rita.', 'Matador, Rita, Forbrydelsen, Bamses billedbog, Hvem vil være millionær, Vild med dans, Borgen, Klovn'),
	mærke: other('Et mærke eller firma: LEGO, Carlsberg, Pandora.', 'LEGO, Carlsberg, Maersk, Arla, Pandora, Apple, Vestas, Ecco'),
	skolefag: other('Et fag i skolen: matematik, idræt, håndarbejde.', 'matematik, dansk, idræt, musik, natur og teknik, engelsk, billedkunst, historie, håndarbejde'),
	bogstav: other('Et bogstav: Q, Æ, Å.', 'A, B, K, Q, X, Z, Æ, Ø, Å'),
	ord: other('Et hvilket som helst ord.', 'banan, pludselig, sok, kæmpestor, pjat, snue, pølse, ja'),
	dans: other('En dans: vals, polka, hopsa.', 'vals, polka, tango, macarena, breakdance, salsa, swing, twist, hopsa, folkedans'),
	hobby: other('Noget, man laver i fritiden: strikning, fiskeri, gaming.', 'strikning, fiskeri, gaming, tegning, frimærkesamling, yoga, bagning, skating, kajakroning, fuglekiggeri'),
};

// Nouns that aren't wand words but are common enough to know the gender of. Words with a telling ending are guessed.
const MORE_NOUNS =
	'dag:e:dage, år:t:år, uge:e:uger, nat:e:nætter, morgen:e:morgener, aften:e:aftener, hus:t:huse, lejlighed:e:lejligheder, dør:e:døre, væg:e:vægge, tag:t:tage, gulv:t:gulve, trappe:e:trapper, have:e:haver, træ:t:træer, blomst:e:blomster, græs:t:græs, bjerg:t:bjerge, sø:e:søer, hav:t:have, å:e:åer, vej:e:veje, landsby:e:landsbyer, mand:e:mænd, kvinde:e:kvinder, barn:t:børn, dreng:e:drenge, pige:e:piger, ven:e:venner, konge:e:konger, dronning:e:dronninger, prinsesse:e:prinsesser, prins:e:prinser, ridder:e:riddere, pirat:e:pirater, skat:e:skatte, ø:e:øer, hule:e:huler, skib:t:skibe, kaptajn:e:kaptajner, besætning:e:besætninger, historie:e:historier, eventyr:t:eventyr, sang:e:sange, fest:e:fester, gave:e:gaver, lys:t:lys, ønske:t:ønsker, overraskelse:e:overraskelser, hemmelighed:e:hemmeligheder, spil:t:spil, hold:t:hold, mål:t:mål, spiller:e:spillere, dommer:e:dommere, træner:e:trænere, publikum:t:publikummer, computer:e:computere, skærm:e:skærme, tastatur:t:tastaturer, mus:e:mus, mobil:e:mobiler, foto:t:fotos, video:e:videoer, avis:e:aviser, kontor:t:kontorer, chef:e:chefer, møde:t:møder, kaffemaskine:e:kaffemaskiner, telt:t:telte, sovepose:e:soveposer, bål:t:bål, lommelygte:e:lommelygter, taske:e:tasker, billet:e:billetter, hotel:t:hoteller, værelse:t:værelser, tallerken:e:tallerkener, kniv:e:knive, gryde:e:gryder, komfur:t:komfurer, ovn:e:ovne, køleskab:t:køleskabe, opskrift:e:opskrifter, forklæde:t:forklæder, dej:e:deje, sukker:t:sukker, salt:t:salt, mel:t:mel, smør:t:smør, brød:t:brød, ris:e:ris, navn:t:navne, spørgsmål:t:spørgsmål, svar:t:svar, prøve:e:prøver, klasse:e:klasser, elev:e:elever, hæfte:t:hæfter, frikvarter:t:frikvarterer, lektie:e:lektier, drøm:e:drømme, stjerne:e:stjerner, sky:e:skyer, himmel:e:himle, jord:e:jorde, sand:t:sand, bølge:e:bølger, bur:t:bure, hale:e:haler, pote:e:poter, skål:e:skåle, krone:e:kroner, besøg:t:besøg, gæst:e:gæster, tjener:e:tjenere, restaurant:e:restauranter, menu:e:menuer, regning:e:regninger, drikkepenge:e:drikkepenge, flytning:e:flytninger, flyttekasse:e:flyttekasser, nabo:e:naboer, postbud:t:postbud, frakke:e:frakker, skjorte:e:skjorter, ring:e:ringe, ur:t:ure, nytår:t:nytår, jul:e:jul, gran:e:graner, juletræ:t:juletræer, smil:t:smil, blik:t:blik, stemme:e:stemmer, frygt:e:frygt, glæde:e:glæder, kærlighed:e:kærligheder, idé:e:idéer, plan:e:planer, fejl:e:fejl, vittighed:e:vittigheder, magi:e:magi, eventyr:t:eventyr, rejse:e:rejser, ferie:e:ferier, slutning:e:slutninger, torv:t:torve, butik:e:butikker, bank:e:banker, skilt:t:skilte, bageri:t:bagerier, ven:e:venner, kammerat:e:kammerater, baby:e:babyer, vinter:e:vintre, sommer:e:somre, forår:t:forår, efterår:t:efterår, pels:e:pelse, kylling:e:kyllinger, legeplads:e:legepladser, sandkasse:e:sandkasser, land:t:lande, fjord:e:fjorde, tv:t:tv, fjernsyn:t:fjernsyn, dyr:t:dyr, sted:t:steder, ting:e:ting, ord:t:ord, brev:t:breve, flaske:e:flasker, glas:t:glas, kasse:e:kasser, æske:e:æsker, pakke:e:pakker, kort:t:kort, hjerte:t:hjerter, øje:t:øjne, ben:t:ben, arm:e:arme, mund:e:munde, hår:t:hår, tand:e:tænder, ansigt:t:ansigter, blad:t:blade, tøj:t:tøj, monster:t:monstre, kongerige:t:kongeriger, bjørn:e:bjørne, kage:e:kager, slik:t:slik, papir:t:papirer, penge:e:penge, by:e:byer, stjerne:e:stjerner, rumskib:t:rumskibe, robot:e:robotter, planet:e:planeter, maskine:e:maskiner, bord:t:borde, tæppe:t:tæpper, gardin:t:gardiner, vindue:t:vinduer, billede:t:billeder, rygsæk:e:rygsække, madpakke:e:madpakker, æble:t:æbler, armbåndsur:t:armbåndsure';

/** Every noun the game knows the gender of, by lowercase word. */
export const NOUNS: Record<string, 'e' | 't'> = {};
/** The plural of a known noun, by lowercase singular. */
export const PLURALS: Record<string, string> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender, plural] = entry.split(':');
	const key = word?.toLowerCase();
	if (!key || !gender) continue;
	if (!NOUNS[key]) NOUNS[key] = gender as 'e' | 't';
	if (plural && !PLURALS[key]) PLURALS[key] = plural;
}
