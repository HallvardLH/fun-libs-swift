// Dutch word types for blanks: a hint for each and wand words in the form the blank asks for.
// Nouns are written "woord:geslacht:meervoud" (d for de-woorden, h for het-woorden) in the singular. The gender lets the finished
// story fix de/het, deze/dit, die/dat, elke/elk and the adjective endings around a blank, and the plural feeds blanks that ask for one.

export type Gender = 'd' | 'h';
export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns carry "geslacht:meervoud": "hond:d:honden". Adjectives are the plain form ("groot"). */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/** One verb per row: infinitive, present (hij/zij), past (hij/zij) and past participle (after "heeft"). */
const VERBS: [string, string, string, string][] = [
	['eten', 'eet', 'at', 'gegeten'],
	['springen', 'springt', 'sprong', 'gesprongen'],
	['dansen', 'danst', 'danste', 'gedanst'],
	['zingen', 'zingt', 'zong', 'gezongen'],
	['rennen', 'rent', 'rende', 'gerend'],
	['slapen', 'slaapt', 'sliep', 'geslapen'],
	['zwemmen', 'zwemt', 'zwom', 'gezwommen'],
	['klimmen', 'klimt', 'klom', 'geklommen'],
	['schreeuwen', 'schreeuwt', 'schreeuwde', 'geschreeuwd'],
	['fluisteren', 'fluistert', 'fluisterde', 'gefluisterd'],
	['niezen', 'niest', 'niesde', 'geniesd'],
	['schoppen', 'schopt', 'schopte', 'geschopt'],
	['gooien', 'gooit', 'gooide', 'gegooid'],
	['snurken', 'snurkt', 'snurkte', 'gesnurkt'],
	['huilen', 'huilt', 'huilde', 'gehuild'],
	['lachen', 'lacht', 'lachte', 'gelachen'],
	['vliegen', 'vliegt', 'vloog', 'gevlogen'],
	['fietsen', 'fietst', 'fietste', 'gefietst'],
	['kruipen', 'kruipt', 'kroop', 'gekropen'],
	['boeren', 'boert', 'boerde', 'geboerd'],
	['spetteren', 'spettert', 'spetterde', 'gespetterd'],
	['blaffen', 'blaft', 'blafte', 'geblaft'],
	['mompelen', 'mompelt', 'mompelde', 'gemompeld'],
	['zwaaien', 'zwaait', 'zwaaide', 'gezwaaid'],
	['glijden', 'glijdt', 'gleed', 'gegleden'],
	['fluiten', 'fluit', 'floot', 'gefloten'],
	['klappen', 'klapt', 'klapte', 'geklapt'],
	['knuffelen', 'knuffelt', 'knuffelde', 'geknuffeld'],
	['kietelen', 'kietelt', 'kietelde', 'gekieteld'],
	['tekenen', 'tekent', 'tekende', 'getekend'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Zelfstandig naamwoord" → "zelfstandig naamwoord"). */
export const CATEGORIES: Record<string, Category> = {
	'bijvoeglijk naamwoord': adjective('Een woord dat iets beschrijft: groot, raar, plakkerig.', 'groot, klein, raar, boos, lief, vies, lekker, eng, mooi, zuur, verlegen, lui, snel, langzaam, plakkerig, slijmerig, gek, reusachtig, piepklein, grappig, geweldig, nat, droog, warm, koud, oud, nieuw, geheim, magisch, smerig, zacht, hard, luidruchtig, hongerig, moe, stinkend, glinsterend, rond, plat, pluizig, charmant, slim, dom, sterk, dapper, vrolijk'),
	'vergrotende trap': other('Een woord dat vergelijkt: groter, sneller, beter.', 'groter, kleiner, gekker, sneller, langzamer, grappiger, ouder, enger, liever, erger, beter'),
	'overtreffende trap': other('Een woord op topniveau: grootst, snelst, gekst.', 'grootste, kleinste, gekste, snelste, langzaamste, grappigste, oudste, engste, liefste, ergste, beste'),
	kleur: adjective('Een kleur: rood, groen, paars.', 'rood, blauw, groen, geel, roze, paars, oranje, zwart, wit, turquoise, bruin, grijs'),
	gevoel: adjective('Hoe iemand zich voelt: blij, verdrietig, verward.', 'blij, verdrietig, boos, bang, verward, trots, jaloers, verlegen, zenuwachtig, verliefd, gelukkig, teleurgesteld'),

	'zelfstandig naamwoord': noun('Een ding dat je kunt zien of aanraken: sok, fiets, ballon.', 'sok:d:sokken, paraplu:d:paraplu’s, tandenborstel:d:tandenborstels, kaas:d:kazen, fiets:d:fietsen, lamp:d:lampen, ballon:d:ballonnen, kussen:h:kussens, kopje:h:kopjes, vork:d:vorken, hoed:d:hoeden, stoel:d:stoelen, sleutel:d:sleutels, lepel:d:lepels, sjaal:d:sjalen, theepot:d:theepotten, telefoon:d:telefoons, spiegel:d:spiegels, schilderij:h:schilderijen, boek:h:boeken, deken:d:dekens, horloge:h:horloges, kam:d:kammen, fles:d:flessen, bezem:d:bezems, ladder:d:ladders, tas:d:tassen, rugzak:d:rugzakken, emmer:d:emmers, doos:d:dozen, klok:d:klokken, bril:d:brillen, zaklamp:d:zaklampen, kaars:d:kaarsen, gordijn:h:gordijnen, handdoek:d:handdoeken'),
	dier: noun('Een dier: olifant, giraf, eekhoorn.', 'olifant:d:olifanten, koe:d:koeien, paard:h:paarden, varken:h:varkens, kat:d:katten, hond:d:honden, schaap:h:schapen, wolf:d:wolven, ijsbeer:d:ijsberen, pinguïn:d:pinguïns, giraf:d:giraffen, krokodil:d:krokodillen, vos:d:vossen, eekhoorn:d:eekhoorns, kikker:d:kikkers, nijlpaard:h:nijlpaarden, walvis:d:walvissen, lama:d:lama’s, luiaard:d:luiaards, kameel:d:kamelen, aap:d:apen, konijn:h:konijnen, hert:h:herten, muis:d:muizen, slak:d:slakken, egel:d:egels, leeuw:d:leeuwen, tijger:d:tijgers, zebra:d:zebra’s, dolfijn:d:dolfijnen, octopus:d:octopussen, kangoeroe:d:kangoeroes, beer:d:beren, geit:d:geiten, ezel:d:ezels'),
	huisdier: noun('Een dier in huis: hamster, konijn, goudvis.', 'hamster:d:hamsters, cavia:d:cavia’s, goudvis:d:goudvissen, parkiet:d:parkieten, konijn:h:konijnen, kat:d:katten, hond:d:honden, schildpad:d:schildpadden'),
	vogel: noun('Een vogel: meeuw, uil, papegaai.', 'meeuw:d:meeuwen, kraai:d:kraaien, uil:d:uilen, papegaai:d:papegaaien, pinguïn:d:pinguïns, mus:d:mussen, adelaar:d:adelaars, struisvogel:d:struisvogels, flamingo:d:flamingo’s, kip:d:kippen, eend:d:eenden, duif:d:duiven, ooievaar:d:ooievaars, zwaan:d:zwanen'),
	vis: noun('Een vis: zalm, haring, haai.', 'zalm:d:zalmen, kabeljauw:d:kabeljauwen, haring:d:haringen, haai:d:haaien, paling:d:palingen, forel:d:forellen, tonijn:d:tonijnen'),
	insect: noun('Een klein beestje: mug, mier, vlinder.', 'mug:d:muggen, vlieg:d:vliegen, mier:d:mieren, bij:d:bijen, vlinder:d:vlinders, spin:d:spinnen, lieveheersbeestje:h:lieveheersbeestjes, sprinkhaan:d:sprinkhanen, wesp:d:wespen, kakkerlak:d:kakkerlakken'),
	fantasiewezen: noun('Een wezen uit sprookjes of fantasie: draak, kabouter, eenhoorn.', 'trol:d:trollen, kabouter:d:kabouters, draak:d:draken, eenhoorn:d:eenhoorns, spook:h:spoken, vampier:d:vampiers, zombie:d:zombies, zeemeermin:d:zeemeerminnen, weerwolf:d:weerwolven, fee:d:feeën, reus:d:reuzen, heks:d:heksen, skelet:h:skeletten, monster:h:monsters'),
	eten: noun('Iets om te eten: pannenkoek, frikandel, stroopwafel.', 'taco:d:taco’s, pizza:d:pizza’s, frikandel:d:frikandellen, worst:d:worsten, pannenkoek:d:pannenkoeken, stroopwafel:d:stroopwafels, bitterbal:d:bitterballen, hamburger:d:hamburgers, sushi:d:sushi’s, soep:d:soepen, salade:d:salades, boterham:d:boterhammen, stamppot:d:stamppotten, poffertje:h:poffertjes, friet:d:frieten, lasagne:d:lasagnes, broodje:h:broodjes, appeltaart:d:appeltaarten'),
	toetje: noun('Iets zoets na het eten: ijsje, pudding, taart.', 'ijsje:h:ijsjes, pudding:d:puddingen, taart:d:taarten, chocolademousse:d:chocolademousses, wafel:d:wafels, oliebol:d:oliebollen, appelflap:d:appelflappen, koekje:h:koekjes, vla:d:vla’s'),
	drinken: noun('Iets om te drinken: melk, ranja, chocolademelk.', 'limonade:d:limonades, thee:d:theeën, frisdrank:d:frisdranken, sap:h:sappen, koffie:d:koffies, water:h:wateren, chocolademelk:d:chocolademelken, smoothie:d:smoothies, cola:d:cola’s, melk:d:melk'),
	fruit: noun('Een stuk fruit: appel, banaan, aardbei.', 'appel:d:appels, banaan:d:bananen, sinaasappel:d:sinaasappels, peer:d:peren, kiwi:d:kiwi’s, ananas:d:ananassen, aardbei:d:aardbeien, pruim:d:pruimen, druif:d:druiven, meloen:d:meloenen, citroen:d:citroenen, framboos:d:frambozen, kers:d:kersen'),
	groente: noun('Een groente: wortel, broccoli, ui.', 'wortel:d:wortels, broccoli:d:broccoli’s, aardappel:d:aardappels, ui:d:uien, komkommer:d:komkommers, tomaat:d:tomaten, spruitje:h:spruitjes, erwt:d:erwten, paprika:d:paprika’s, courgette:d:courgettes, prei:d:preien'),
	beroep: noun('Een baan: arts, leraar, astronaut.', 'arts:d:artsen, leraar:d:leraren, brandweerman:d:brandweermannen, agent:d:agenten, boer:d:boeren, loodgieter:d:loodgieters, astronaut:d:astronauten, kapper:d:kappers, kok:d:koks, piloot:d:piloten, tandarts:d:tandartsen, buschauffeur:d:buschauffeurs, clown:d:clowns, bibliothecaris:d:bibliothecarissen, dierenarts:d:dierenartsen, bakker:d:bakkers'),
	kleding: noun('Iets om aan te trekken: trui, muts, sjaal.', 'trui:d:truien, broek:d:broeken, sok:d:sokken, muts:d:mutsen, sjaal:d:sjalen, jas:d:jassen, jurk:d:jurken, handschoen:d:handschoenen, laars:d:laarzen, badpak:h:badpakken, stropdas:d:stropdassen, pyjama:d:pyjama’s, regenjas:d:regenjassen, pantoffel:d:pantoffels, rok:d:rokken, hoed:d:hoeden'),
	lichaamsdeel: noun('Een deel van het lichaam: neus, elleboog, knie.', 'neus:d:neuzen, elleboog:d:ellebogen, teen:d:tenen, knie:d:knieën, oor:h:oren, kin:d:kinnen, navel:d:navels, buik:d:buiken, tong:d:tongen, vinger:d:vingers, hoofd:h:hoofden, wenkbrauw:d:wenkbrauwen, enkel:d:enkels, oksel:d:oksels, hand:d:handen, voet:d:voeten, haar:h:haren, tand:d:tanden'),
	muziekinstrument: noun('Een muziekinstrument: gitaar, tuba, accordeon.', 'gitaar:d:gitaren, viool:d:violen, trommel:d:trommels, piano:d:piano’s, fluit:d:fluiten, tuba:d:tuba’s, triangel:d:triangels, mondharmonica:d:mondharmonica’s, saxofoon:d:saxofoons, trompet:d:trompetten, banjo:d:banjo’s, accordeon:d:accordeons, harp:d:harpen'),
	materiaal: noun('Waar iets van gemaakt is: hout, plastic, goud.', 'hout:h:hout, plastic:h:plastic, goud:h:goud, glas:h:glas, wol:d:wol, karton:h:karton, steen:d:steen, rubber:h:rubber, chocolade:d:chocolade, papier:h:papier, slijm:h:slijm, metaal:h:metaal, leer:h:leer'),
	weer: noun('Hoe het weer is: regen, mist, storm.', 'regen:d:regen, sneeuw:d:sneeuw, zon:d:zon, mist:d:mist, hagel:d:hagel, storm:d:stormen, onweer:h:onweer, wind:d:winden, motregen:d:motregen, regenboog:d:regenbogen, orkaan:d:orkanen'),
	voertuig: noun('Iets waar je mee rijdt: tractor, tram, onderzeeër.', 'auto:d:auto’s, bus:d:bussen, tractor:d:tractoren, fiets:d:fietsen, boot:d:boten, vliegtuig:h:vliegtuigen, trein:d:treinen, helikopter:d:helikopters, onderzeeër:d:onderzeeërs, raket:d:raketten, tram:d:trams, graafmachine:d:graafmachines, brommer:d:brommers'),
	meubel: noun('Een meubel: bank, kast, schommelstoel.', 'bank:d:banken, stoel:d:stoelen, tafel:d:tafels, bed:h:bedden, kast:d:kasten, plank:d:planken, ladekast:d:ladekasten, fauteuil:d:fauteuils, schommelstoel:d:schommelstoelen, bureau:h:bureaus'),
	speelgoed: noun('Iets om mee te spelen: knuffelbeer, jojo, puzzel.', 'knuffelbeer:d:knuffelberen, bal:d:ballen, pop:d:poppen, tol:d:tollen, jojo:d:jojo’s, puzzel:d:puzzels, speelgoedauto:d:speelgoedauto’s, kaartspel:h:kaartspellen, robot:d:robots, vlieger:d:vliegers'),
	gereedschap: noun('Gereedschap: hamer, zaag, schroevendraaier.', 'hamer:d:hamers, zaag:d:zagen, schroevendraaier:d:schroevendraaiers, boormachine:d:boormachines, tang:d:tangen, bijl:d:bijlen, meetlint:h:meetlinten, schep:d:scheppen, moersleutel:d:moersleutels'),
	kamer: noun('Een kamer in huis: keuken, kelder, zolder.', 'keuken:d:keukens, badkamer:d:badkamers, woonkamer:d:woonkamers, slaapkamer:d:slaapkamers, kelder:d:kelders, zolder:d:zolders, gang:d:gangen, garage:d:garages, berging:d:bergingen, balkon:h:balkons'),
	gebouw: noun('Een gebouw: kasteel, vuurtoren, hut.', 'school:d:scholen, kerk:d:kerken, kasteel:h:kastelen, hut:d:hutten, vuurtoren:d:vuurtorens, ziekenhuis:h:ziekenhuizen, schuur:d:schuren, wolkenkrabber:d:wolkenkrabbers, toren:d:torens, museum:h:musea, stadion:h:stadions, station:h:stations'),
	plek: noun('Een plek: bibliotheek, strand, zwembad.', 'bibliotheek:d:bibliotheken, supermarkt:d:supermarkten, park:h:parken, strand:h:stranden, winkelcentrum:h:winkelcentra, maan:d:manen, bos:h:bossen, bioscoop:d:bioscopen, zwembad:h:zwembaden, dierentuin:d:dierentuinen, vliegveld:h:vliegvelden, bakkerij:d:bakkerijen, speeltuin:d:speeltuinen, berg:d:bergen'),
	sport: noun('Een sport of spel: voetbal, schaken, curling.', 'voetbal:h:voetbal, handbal:h:handbal, tennis:h:tennis, schaken:h:schaken, golf:h:golf, zwemmen:h:zwemmen, volleybal:h:volleybal, schaatsen:h:schaatsen, hockey:h:hockey, judo:h:judo, curling:h:curling'),
	ziekte: noun('Iets waar je ziek van wordt: hik, verkoudheid, griep.', 'hik:d:hikken, verkoudheid:d:verkoudheden, griep:d:griep, hoest:d:hoesten, koorts:d:koortsen, buikgriep:d:buikgriepen, allergie:d:allergieën, hoofdpijn:d:hoofdpijnen'),
	familielid: noun('Iemand uit de familie: tante, opa, neef.', 'mama:d:mama’s, papa:d:papa’s, oom:d:ooms, tante:d:tantes, oma:d:oma’s, opa:d:opa’s, neef:d:neven, nicht:d:nichten, broer:d:broers, zus:d:zussen'),
	snoep: noun('Iets zoets om op te kauwen: drop, lolly, kauwgom.', 'drop:d:drop, kauwgom:d:kauwgommen, chocolade:d:chocolade, lolly:d:lolly’s, marshmallow:d:marshmallows, zuurstok:d:zuurstokken, winegum:d:winegums, snoepje:h:snoepjes'),

	werkwoord: other('Iets wat je doet, zoals na «kan»: springen, zingen, snurken.', verbs(0)),
	'werkwoord in de tegenwoordige tijd': other('Iets wat iemand nu doet (hij of zij): springt, zingt, snurkt.', verbs(1)),
	'werkwoord in de verleden tijd': other('Iets wat iemand deed (hij of zij): sprong, zong, snurkte.', verbs(2)),
	'werkwoord in het voltooid deelwoord': other('Iets wat al gebeurd is, zoals na «heeft»: gesprongen, gezongen, gesnurkt.', verbs(3)),
	bijwoord: other('Hoe iets gebeurt: snel, voorzichtig, dramatisch.', 'snel, langzaam, voorzichtig, plotseling, luid, zachtjes, gelukkig, dramatisch, onhandig, elegant, stiekem, trots, zenuwachtig, op volle snelheid, achterstevoren'),

	naam: other('Een naam: Anna, Daan, Pluisje.', 'Anna, Daan, Sophie, Lars, Emma, Sem, Julia, Noah, Lotte, Bram, Fleur, Finn, Pluisje'),
	jongensnaam: other('Een jongensnaam of mannennaam: Daan, Sem, Bram.', 'Daan, Sem, Lars, Noah, Bram, Finn, Thijs, Milan, Luuk, Jesse, Tim, Ruben'),
	meisjesnaam: other('Een meisjesnaam of vrouwennaam: Emma, Sophie, Lotte.', 'Emma, Sophie, Julia, Lotte, Fleur, Anna, Eva, Noor, Lisa, Saar, Mila, Sanne'),
	achternaam: other('Een achternaam: De Vries, Jansen, Bakker.', 'De Vries, Jansen, De Jong, Van den Berg, Bakker, Visser, Smit, Meijer, Mulder, Bos, Peters, Dekker'),
	stad: other('Een stad: Amsterdam, Utrecht, Groningen.', 'Amsterdam, Rotterdam, Den Haag, Utrecht, Eindhoven, Groningen, Maastricht, Leiden, Delft, Zwolle, Parijs, Tokio, Brugge, Antwerpen'),
	land: other('Een land: Nederland, Japan, Brazilië.', 'Nederland, België, Duitsland, Frankrijk, Spanje, Italië, Japan, Brazilië, Egypte, Australië, Canada, Mexico'),
	getal: other('Een getal: 7, 42, een miljoen.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1.000.000'),
	geluid: other('Een geluid: boem, miauw, plons.', 'boem, miauw, woef, plons, knal, krak, kwak, piep, zoef, boe, njam, hatsjoe'),
	uitroep: other('Iets wat je roept: Oei!, Hoera!, Getver!', 'Oei!, Au!, Getver!, Wauw!, Hoera!, Oeps!, Jemig!, Gatver!, Joepie!, Pfff!, Hé!, Nee maar!'),
	prutswoord: other('Een gek woord, het liefst verzonnen: flodderen, snorkel.', 'flodderen, tjokkie, bloemkoolbrij, snorkel, krullebol, giebelmoes, slobberen, brabbelkoek'),
	superheld: other('Een held met superkrachten: Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Captain America, Black Widow'),
	'historisch figuur': other('Iemand uit de geschiedenis: Willem van Oranje, Cleopatra, Napoleon.', 'Willem van Oranje, Rembrandt, Anne Frank, Albert Einstein, Vincent van Gogh, Michiel de Ruyter, Cleopatra, Napoleon, Leonardo da Vinci'),
	'bekend persoon': other('Een beroemd persoon: Max Verstappen, Sinterklaas, Dick Bruna.', 'Max Verstappen, Ajax, Sinterklaas, Dick Bruna, Máxima, Johan Cruijff, Sylvie Meis, Rembrandt, Bassie en Adriaan'),
	tijdsduur: other('Hoe lang iets duurt: drie uur, een halve seconde, een eeuwigheid.', 'drie uur, twee weken, een jaar, vijf minuten, een eeuwigheid, een halve seconde, honderd jaar, twee dagen'),
	'dag van de week': other('Een dag van de week: maandag, vrijdag.', 'maandag, dinsdag, woensdag, donderdag, vrijdag, zaterdag, zondag'),
	maand: other('Een maand: januari, juli.', 'januari, februari, maart, april, mei, juni, juli, augustus, september, oktober, november, december'),
	planeet: other('Een planeet: Mars, Jupiter, Pluto.', 'Mercurius, Venus, de Aarde, Mars, Jupiter, Saturnus, Uranus, Neptunus, Pluto'),
	film: other('Een film: Alfie, Frozen, Titanic.', 'Alfie, Frozen, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, De Leeuwenkoning, Pluk van de Petteflet'),
	lied: other('Een lied: “Altijd is Kortjakje ziek”, “Sinterklaas kapoentje”.', '“Altijd is Kortjakje ziek”, “Sinterklaas kapoentje”, “Hoofd schouders knie en teen”, “Daar was laatst een meisje loos”, “Smurfenlied”, “Berend Botje”'),
	'tv-programma': other('Een tv-programma: Sesamstraat, Het Klokhuis, Boer zoekt vrouw.', 'Sesamstraat, Het Klokhuis, Boer zoekt vrouw, Bassie en Adriaan, Dora, Blauwe Bessen, De Wereld Draait Door, Heel Holland Bakt, Bluey'),
	merk: other('Een merk of bedrijf: Albert Heijn, Philips, Lego.', 'Albert Heijn, Philips, Lego, Apple, Nutella, Hema, Gazelle, Verkade, Coca-Cola'),
	schoolvak: other('Een vak op school: rekenen, gym, handvaardigheid.', 'rekenen, Nederlands, gym, muziek, natuurkunde, Engels, tekenen, geschiedenis, aardrijkskunde, handvaardigheid'),
	letter: other('Een letter: Q, X, Z.', 'A, B, K, Q, X, Z, Y, IJ'),
	woord: other('Een willekeurig woord.', 'banaan, plotseling, sok, gigantisch, tralala, neus, worst, ja'),
	dans: other('Een dans: wals, polka, tango.', 'wals, polka, tango, macarena, breakdance, salsa, hiphop, twist, klompendans, rock-’n-roll'),
	hobby: other('Wat je in je vrije tijd doet: breien, vissen, gamen.', 'breien, vissen, gamen, tekenen, postzegels verzamelen, yoga, koken, skateboarden, kanoën, vogels kijken'),
};

// Nouns that aren't wand words but are common enough to know the gender of. Words with a telling ending are guessed.
const MORE_NOUNS =
	'piraat:d:piraten, kapitein:d:kapiteins, baas:d:bazen, juf:d:juffen, meester:d:meesters, tent:d:tenten, kooi:d:kooien, dag:d:dagen, jaar:h:jaren, week:d:weken, nacht:d:nachten, ochtend:d:ochtenden, avond:d:avonden, huis:h:huizen, flat:d:flats, deur:d:deuren, muur:d:muren, dak:h:daken, vloer:d:vloeren, trap:d:trappen, tuin:d:tuinen, boom:d:bomen, bloem:d:bloemen, gras:h:gras, meer:h:meren, zee:d:zeeën, rivier:d:rivieren, weg:d:wegen, dorp:h:dorpen, man:d:mannen, vrouw:d:vrouwen, kind:h:kinderen, jongen:d:jongens, meisje:h:meisjes, baby:d:baby’s, vriend:d:vrienden, vriendin:d:vriendinnen, dokter:d:dokters, koning:d:koningen, koningin:d:koninginnen, prins:d:prinsen, prinses:d:prinsessen, wereld:d:werelden, land:h:landen, stad:d:steden, lucht:d:lucht, ster:d:sterren, wolk:d:wolken, vuur:h:vuren, water:h:water, ijs:h:ijs, brood:h:broden, ei:h:eieren, boter:d:boter, vlees:h:vlees, rijst:d:rijst, zout:h:zout, suiker:d:suiker, geld:h:geld, tijd:d:tijden, plan:h:plannen, idee:h:ideeën, probleem:h:problemen, vraag:d:vragen, antwoord:h:antwoorden, verhaal:h:verhalen, spel:h:spellen, feest:h:feesten, cadeau:h:cadeaus, verjaardag:d:verjaardagen, liedje:h:liedjes, geluid:h:geluiden, stem:d:stemmen, hart:h:harten, been:h:benen, arm:d:armen, gezicht:h:gezichten, oog:h:ogen, mond:d:monden, computer:d:computers, scherm:h:schermen, raam:h:ramen, brief:d:brieven, krant:d:kranten, klas:d:klassen, les:d:lessen, mand:d:manden, zak:d:zakken, zakje:h:zakjes, pot:d:potten, bord:h:borden, glas:h:glazen, mes:h:messen, pan:d:pannen, oven:d:ovens, koelkast:d:koelkasten, kleur:d:kleuren, vorm:d:vormen, getal:h:getallen, geheim:h:geheimen, droom:d:dromen, wens:d:wensen, avontuur:h:avonturen, schat:d:schatten, kaart:d:kaarten, eiland:h:eilanden, grot:d:grotten, brug:d:bruggen, schip:h:schepen, vlag:d:vlaggen, kroon:d:kronen, zwaard:h:zwaarden, toverstaf:d:toverstaven, tovenaar:d:tovenaars, buurman:d:buurmannen, buurvrouw:d:buurvrouwen, burgemeester:d:burgemeesters, bal:d:ballen, hoofd:h:hoofden, huisje:h:huisjes, hondje:h:hondjes, kaartje:h:kaartjes, ding:h:dingen, ruimte:d:ruimtes, planeet:d:planeten, bos:h:bossen, strand:h:stranden, kamer:d:kamers, school:d:scholen, gebouw:h:gebouwen, voorstelling:d:voorstellingen, gesprek:h:gesprekken, gevoel:h:gevoelens, geluk:h:geluk, werk:h:werken, leven:h:levens, begin:h:begin, einde:h:einden, kans:d:kansen, reden:d:redenen, manier:d:manieren, woord:h:woorden, zin:d:zinnen, naam:d:namen, nummer:h:nummers, bericht:h:berichten, foto:d:foto’s, film:d:films, lied:h:liederen, boek:h:boeken, tekening:d:tekeningen, verhaaltje:h:verhaaltjes';

/** Every noun the game knows the gender of, by lowercase word. */
export const NOUNS: Record<string, Gender> = {};
/** The plural of a known noun, by lowercase singular. */
export const PLURALS: Record<string, string> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender, plural] = entry.split(':');
	const key = word?.toLowerCase();
	if (!key || !gender) continue;
	if (!NOUNS[key]) NOUNS[key] = gender as Gender;
	if (plural && !PLURALS[key]) PLURALS[key] = plural;
}

/** A wand word without its gender and plural: "hond:d:honden" → "hond". */
export const bare = (entry: string) => entry.split(':')[0];
/** The plural of a wand word as written in the list, or the word itself. */
export const pluralEntry = (entry: string) => entry.split(':')[2] ?? entry.split(':')[0];

export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'");

export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));
