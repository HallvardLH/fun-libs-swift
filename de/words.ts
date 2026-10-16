// German word types for blanks: a hint for each and wand words in the form the blank asks for.
// The German is standard (Hochdeutsch) and uses du. Nouns are written "Wort:gender:Plural" (gender m, f or n; the plural
// is left out when it follows from the ending) in their singular form. The gender lets the finished story fix
// der/die/das, ein/eine and the adjective endings around them; the plural feeds blanks that ask for one.
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	/** What kind of word the answer is, so the story can agree with it. */
	kind: Kind;
	/** Wand words. Nouns carry their gender and plural: "Hund:m:Hunde". Adjectives are in their base form. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/**
 * Verb forms for the wand, one verb per row: infinitive, present (er/sie/es), past (er/sie/es), past participle
 * (after "hat") and present participle. Every column of a row is the same verb, so the types read alike.
 */
const VERBS: [string, string, string, string, string][] = [
	['essen', 'isst', 'aß', 'gegessen', 'essend'],
	['tanzen', 'tanzt', 'tanzte', 'getanzt', 'tanzend'],
	['singen', 'singt', 'sang', 'gesungen', 'singend'],
	['lachen', 'lacht', 'lachte', 'gelacht', 'lachend'],
	['schlafen', 'schläft', 'schlief', 'geschlafen', 'schlafend'],
	['schreien', 'schreit', 'schrie', 'geschrien', 'schreiend'],
	['flüstern', 'flüstert', 'flüsterte', 'geflüstert', 'flüsternd'],
	['niesen', 'niest', 'nieste', 'geniest', 'niesend'],
	['kicken', 'kickt', 'kickte', 'gekickt', 'kickend'],
	['werfen', 'wirft', 'warf', 'geworfen', 'werfend'],
	['schnarchen', 'schnarcht', 'schnarchte', 'geschnarcht', 'schnarchend'],
	['weinen', 'weint', 'weinte', 'geweint', 'weinend'],
	['winken', 'winkt', 'winkte', 'gewinkt', 'winkend'],
	['pfeifen', 'pfeift', 'pfiff', 'gepfiffen', 'pfeifend'],
	['klatschen', 'klatscht', 'klatschte', 'geklatscht', 'klatschend'],
	['gähnen', 'gähnt', 'gähnte', 'gegähnt', 'gähnend'],
	['bellen', 'bellt', 'bellte', 'gebellt', 'bellend'],
	['murmeln', 'murmelt', 'murmelte', 'gemurmelt', 'murmelnd'],
	['rülpsen', 'rülpst', 'rülpste', 'gerülpst', 'rülpsend'],
	['planschen', 'planscht', 'planschte', 'geplanscht', 'planschend'],
	['knabbern', 'knabbert', 'knabberte', 'geknabbert', 'knabbernd'],
	['kichern', 'kichert', 'kicherte', 'gekichert', 'kichernd'],
	['summen', 'summt', 'summte', 'gesummt', 'summend'],
	['grinsen', 'grinst', 'grinste', 'gegrinst', 'grinsend'],
	['zwinkern', 'zwinkert', 'zwinkerte', 'gezwinkert', 'zwinkernd'],
	['jubeln', 'jubelt', 'jubelte', 'gejubelt', 'jubelnd'],
	['umarmen', 'umarmt', 'umarmte', 'umarmt', 'umarmend'],
	['kitzeln', 'kitzelt', 'kitzelte', 'gekitzelt', 'kitzelnd'],
	['malen', 'malt', 'malte', 'gemalt', 'malend'],
	['kochen', 'kocht', 'kochte', 'gekocht', 'kochend'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Substantiv" → "substantiv"); matching ignores umlauts. */
export const CATEGORIES: Record<string, Category> = {
	adjektiv: adjective('Ein Wort, das etwas beschreibt: groß, komisch, klebrig.', 'groß, klein, komisch, wütend, süß, eklig, lecker, gruselig, schön, sauer, schüchtern, faul, schnell, langsam, klebrig, glibberig, albern, riesig, winzig, lustig, fantastisch, nass, trocken, heiß, kalt, alt, neu, geheim, magisch, schmutzig, weich, hart, laut, hungrig, müde, stinkig, glitzernd, rund, flach, zerzaust, charmant, langweilig'),
	komparativ: other('Ein Wort, das vergleicht: größer, schneller, besser.', 'größer, kleiner, komischer, schneller, langsamer, lustiger, älter, gruseliger, süßer, schlimmer, besser'),
	superlativ: other('Ein Wort auf dem Höhepunkt, mit «am»: am größten, am schnellsten.', 'am größten, am kleinsten, am komischsten, am schnellsten, am langsamsten, am lustigsten, am ältesten, am gruseligsten, am süßesten, am schlimmsten, am besten'),
	farbe: adjective('Eine Farbe: rot, grün, lila.', 'rot, blau, grün, gelb, rosa, lila, orange, schwarz, weiß, türkis, braun, grau'),
	gefühl: adjective('Wie sich jemand fühlt: glücklich, traurig, verwirrt.', 'glücklich, traurig, wütend, ängstlich, verwirrt, stolz, eifersüchtig, verlegen, nervös, verliebt, enttäuscht, müde'),

	substantiv: noun('Ein Ding, das man sehen oder anfassen kann: Socke, Fahrrad, Ei.', 'Socke:f:Socken, Regenschirm:m:Regenschirme, Zahnbürste:f:Zahnbürsten, Käse:m:Käse, Fahrrad:n:Fahrräder, Lampe:f:Lampen, Luftballon:m:Luftballons, Kissen:n:Kissen, Tasse:f:Tassen, Gabel:f:Gabeln, Hut:m:Hüte, Stuhl:m:Stühle, Schlüssel:m:Schlüssel, Löffel:m:Löffel, Teekanne:f:Teekannen, Telefon:n:Telefone, Eimer:m:Eimer, Spiegel:m:Spiegel, Ei:n:Eier, Bild:n:Bilder, Fenster:n:Fenster, Landkarte:f:Landkarten, Schuh:m:Schuhe, Wecker:m:Wecker, Besen:m:Besen, Pfanne:f:Pfannen, Rucksack:m:Rucksäcke, Ball:m:Bälle, Keks:m:Kekse, Würstchen:n:Würstchen, Buch:n:Bücher'),
	tier: noun('Ein Tier: Elefant, Giraffe, Eichhörnchen.', 'Elefant:m:Elefanten, Kuh:f:Kühe, Pferd:n:Pferde, Schwein:n:Schweine, Katze:f:Katzen, Hund:m:Hunde, Schaf:n:Schafe, Wolf:m:Wölfe, Eisbär:m:Eisbären, Pinguin:m:Pinguine, Giraffe:f:Giraffen, Krokodil:n:Krokodile, Fuchs:m:Füchse, Eichhörnchen:n:Eichhörnchen, Frosch:m:Frösche, Nilpferd:n:Nilpferde, Wal:m:Wale, Lama:n:Lamas, Faultier:n:Faultiere, Kamel:n:Kamele, Affe:m:Affen, Delfin:m:Delfine, Krake:m:Kraken, Schildkröte:f:Schildkröten, Igel:m:Igel, Hase:m:Hasen, Löwe:m:Löwen'),
	haustier: noun('Ein Tier für zu Hause: Hamster, Kaninchen, Goldfisch.', 'Hamster:m:Hamster, Meerschweinchen:n:Meerschweinchen, Goldfisch:m:Goldfische, Wellensittich:m:Wellensittiche, Kaninchen:n:Kaninchen, Katze:f:Katzen, Hund:m:Hunde, Schildkröte:f:Schildkröten'),
	vogel: noun('Ein Vogel: Möwe, Eule, Papagei.', 'Möwe:f:Möwen, Krähe:f:Krähen, Eule:f:Eulen, Papagei:m:Papageien, Pinguin:m:Pinguine, Spatz:m:Spatzen, Adler:m:Adler, Strauß:m:Strauße, Flamingo:m:Flamingos, Huhn:n:Hühner, Ente:f:Enten, Taube:f:Tauben'),
	fisch: noun('Ein Fisch: Lachs, Hai, Hering.', 'Lachs:m:Lachse, Forelle:f:Forellen, Hai:m:Haie, Aal:m:Aale, Hering:m:Heringe, Karpfen:m:Karpfen, Thunfisch:m:Thunfische'),
	insekt: noun('Ein kleines Krabbeltier: Mücke, Ameise, Schmetterling.', 'Mücke:f:Mücken, Fliege:f:Fliegen, Ameise:f:Ameisen, Biene:f:Bienen, Schmetterling:m:Schmetterlinge, Spinne:f:Spinnen, Marienkäfer:m:Marienkäfer, Heuschrecke:f:Heuschrecken, Wespe:f:Wespen, Kakerlake:f:Kakerlaken, Käfer:m:Käfer, Grille:f:Grillen'),
	fabelwesen: noun('Ein Wesen aus Märchen oder Fantasie: Drache, Wichtel, Einhorn.', 'Troll:m:Trolle, Wichtel:m:Wichtel, Drache:m:Drachen, Einhorn:n:Einhörner, Gespenst:n:Gespenster, Vampir:m:Vampire, Zombie:m:Zombies, Meerjungfrau:f:Meerjungfrauen, Werwolf:m:Werwölfe, Fee:f:Feen, Riese:m:Riesen, Hexe:f:Hexen, Skelett:n:Skelette, Zauberer:m:Zauberer'),
	essen: noun('Etwas zu essen: Brezel, Schnitzel, Currywurst.', 'Taco:m:Tacos, Pizza:f:Pizzas, Bratwurst:f:Bratwürste, Currywurst:f:Currywürste, Brezel:f:Brezeln, Schnitzel:n:Schnitzel, Kartoffelsalat:m:Kartoffelsalate, Maultasche:f:Maultaschen, Pfannkuchen:m:Pfannkuchen, Hamburger:m:Hamburger, Eintopf:m:Eintöpfe, Fischbrötchen:n:Fischbrötchen, Suppe:f:Suppen, Salat:m:Salate, Käsebrot:n:Käsebrote, Knödel:m:Knödel, Döner:m:Döner, Spiegelei:n:Spiegeleier'),
	nachtisch: noun('Etwas Süßes nach dem Essen: Eis, Pudding, Kuchen.', 'Eis:n:Eis, Pudding:m:Puddings, Kuchen:m:Kuchen, Apfelstrudel:m:Apfelstrudel, Tiramisu:n:Tiramisus, Waffel:f:Waffeln, Götterspeise:f:Götterspeisen, Torte:f:Torten, Berliner:m:Berliner, Käsekuchen:m:Käsekuchen'),
	getränk: noun('Etwas zu trinken: Milch, Limonade, Kakao.', 'Milch:f:Milch, Limonade:f:Limonaden, Kakao:m:Kakaos, Saft:m:Säfte, Kaffee:m:Kaffees, Tee:m:Tees, Wasser:n:Wasser, Apfelschorle:f:Apfelschorlen, Smoothie:m:Smoothies, Eistee:m:Eistees, Cola:f:Colas'),
	obst: noun('Eine Frucht: Apfel, Banane, Erdbeere.', 'Apfel:m:Äpfel, Banane:f:Bananen, Orange:f:Orangen, Birne:f:Birnen, Kiwi:f:Kiwis, Ananas:f:Ananas, Erdbeere:f:Erdbeeren, Pflaume:f:Pflaumen, Traube:f:Trauben, Melone:f:Melonen, Zitrone:f:Zitronen, Blaubeere:f:Blaubeeren, Kirsche:f:Kirschen'),
	gemüse: noun('Ein Gemüse: Karotte, Brokkoli, Zwiebel.', 'Karotte:f:Karotten, Brokkoli:m:Brokkoli, Kartoffel:f:Kartoffeln, Zwiebel:f:Zwiebeln, Gurke:f:Gurken, Tomate:f:Tomaten, Kohlrabi:m:Kohlrabi, Erbse:f:Erbsen, Mais:m:Mais, Paprika:f:Paprikas, Zucchini:f:Zucchini, Lauch:m:Lauch, Spinat:m:Spinat'),
	beruf: noun('Ein Job: Arzt, Lehrer, Astronaut.', 'Arzt:m:Ärzte, Lehrer:m:Lehrer, Feuerwehrmann:m:Feuerwehrmänner, Polizist:m:Polizisten, Bauer:m:Bauern, Klempner:m:Klempner, Astronaut:m:Astronauten, Friseur:m:Friseure, Koch:m:Köche, Pilot:m:Piloten, Zahnarzt:m:Zahnärzte, Busfahrer:m:Busfahrer, Pfarrer:m:Pfarrer, Clown:m:Clowns, Bibliothekar:m:Bibliothekare, Tierarzt:m:Tierärzte, Tischler:m:Tischler'),
	kleidungsstück: noun('Etwas zum Anziehen: Pullover, Mütze, Krawatte.', 'Pullover:m:Pullover, Hose:f:Hosen, Mütze:f:Mützen, Schal:m:Schals, Jacke:f:Jacken, Kleid:n:Kleider, Handschuh:m:Handschuhe, Stiefel:m:Stiefel, Badehose:f:Badehosen, Krawatte:f:Krawatten, Schlafanzug:m:Schlafanzüge, Pantoffel:m:Pantoffeln, Regenmantel:m:Regenmäntel, Lederhose:f:Lederhosen'),
	körperteil: noun('Ein Teil des Körpers: Nase, Ellbogen, Knie.', 'Nase:f:Nasen, Ellbogen:m:Ellbogen, Zeh:m:Zehen, Knie:n:Knie, Ohr:n:Ohren, Kinn:n:Kinne, Bauchnabel:m:Bauchnabel, Po:m:Pos, Bauch:m:Bäuche, Zunge:f:Zungen, Finger:m:Finger, Kopf:m:Köpfe, Augenbraue:f:Augenbrauen, Knöchel:m:Knöchel, Achsel:f:Achseln, Hand:f:Hände, Fuß:m:Füße'),
	instrument: noun('Ein Musikinstrument: Gitarre, Tuba, Alphorn.', 'Gitarre:f:Gitarren, Geige:f:Geigen, Trommel:f:Trommeln, Klavier:n:Klaviere, Flöte:f:Flöten, Tuba:f:Tuben, Triangel:m:Triangel, Mundharmonika:f:Mundharmonikas, Saxofon:n:Saxofone, Trompete:f:Trompeten, Banjo:n:Banjos, Akkordeon:n:Akkordeons, Alphorn:n:Alphörner, Blockflöte:f:Blockflöten'),
	material: noun('Woraus etwas gemacht ist: Holz, Plastik, Gold.', 'Holz:n:Hölzer, Plastik:n:Plastik, Gold:n:Gold, Glas:n:Gläser, Wolle:f:Wolle, Pappe:f:Pappen, Stein:m:Steine, Gummi:m:Gummis, Schokolade:f:Schokoladen, Papier:n:Papiere, Schleim:m:Schleim, Watte:f:Watte, Metall:n:Metalle, Leder:n:Leder'),
	wetter: noun('Wie das Wetter ist: Regen, Nebel, Sturm.', 'Regen:m:Regen, Schnee:m:Schnee, Sonnenschein:m:Sonnenschein, Nebel:m:Nebel, Hagel:m:Hagel, Sturm:m:Stürme, Donner:m:Donner, Wind:m:Winde, Nieselregen:m:Nieselregen, Regenbogen:m:Regenbögen, Orkan:m:Orkane'),
	fahrzeug: noun('Etwas, womit man fährt: Traktor, Straßenbahn, U-Boot.', 'Auto:n:Autos, Bus:m:Busse, Traktor:m:Traktoren, Boot:n:Boote, Flugzeug:n:Flugzeuge, Zug:m:Züge, Hubschrauber:m:Hubschrauber, U-Boot:n:U-Boote, Rakete:f:Raketen, Straßenbahn:f:Straßenbahnen, Bagger:m:Bagger, Motorroller:m:Motorroller'),
	möbelstück: noun('Ein Möbel: Sofa, Kommode, Schaukelstuhl.', 'Sofa:n:Sofas, Tisch:m:Tische, Bett:n:Betten, Schrank:m:Schränke, Regal:n:Regale, Kommode:f:Kommoden, Sessel:m:Sessel, Schaukelstuhl:m:Schaukelstühle, Schreibtisch:m:Schreibtische'),
	spielzeug: noun('Etwas zum Spielen: Teddy, Jo-Jo, Puzzle.', 'Teddy:m:Teddys, Puppe:f:Puppen, Drachen:m:Drachen, Jo-Jo:n:Jo-Jos, Puzzle:n:Puzzles, Spielzeugauto:n:Spielzeugautos, Kartenspiel:n:Kartenspiele, Roboter:m:Roboter, Kreisel:m:Kreisel'),
	werkzeug: noun('Ein Werkzeug: Hammer, Säge, Schraubenzieher.', 'Hammer:m:Hämmer, Säge:f:Sägen, Schraubenzieher:m:Schraubenzieher, Bohrer:m:Bohrer, Zange:f:Zangen, Axt:f:Äxte, Maßband:n:Maßbänder, Spaten:m:Spaten, Schraubenschlüssel:m:Schraubenschlüssel'),
	zimmer: noun('Ein Raum im Haus: Küche, Keller, Dachboden.', 'Küche:f:Küchen, Bad:n:Bäder, Wohnzimmer:n:Wohnzimmer, Schlafzimmer:n:Schlafzimmer, Keller:m:Keller, Dachboden:m:Dachböden, Flur:m:Flure, Garage:f:Garagen, Waschküche:f:Waschküchen, Abstellkammer:f:Abstellkammern'),
	gebäude: noun('Ein Gebäude: Schloss, Leuchtturm, Hütte.', 'Schule:f:Schulen, Kirche:f:Kirchen, Schloss:n:Schlösser, Hütte:f:Hütten, Leuchtturm:m:Leuchttürme, Krankenhaus:n:Krankenhäuser, Scheune:f:Scheunen, Wolkenkratzer:m:Wolkenkratzer, Turm:m:Türme, Museum:n:Museen, Stadion:n:Stadien, Bahnhof:m:Bahnhöfe'),
	ort: noun('Ein Ort: Bibliothek, Strand, Schwimmbad.', 'Bibliothek:f:Bibliotheken, Supermarkt:m:Supermärkte, Park:m:Parks, Strand:m:Strände, Einkaufszentrum:n:Einkaufszentren, Mond:m:Monde, Wald:m:Wälder, Kino:n:Kinos, Schwimmbad:n:Schwimmbäder, Zoo:m:Zoos, Flughafen:m:Flughäfen, Bäckerei:f:Bäckereien, Spielplatz:m:Spielplätze'),
	sportart: noun('Ein Sport oder ein Spiel: Fußball, Schach, Curling.', 'Fußball:m:Fußball, Handball:m:Handball, Curling:n:Curling, Schach:n:Schach, Golf:n:Golf, Tennis:n:Tennis, Schwimmen:n:Schwimmen, Volleyball:m:Volleyball, Skifahren:n:Skifahren, Radfahren:n:Radfahren, Eishockey:n:Eishockey'),
	krankheit: noun('Etwas, wovon man krank wird: Schluckauf, Schnupfen, Grippe.', 'Schluckauf:m:Schluckauf, Schnupfen:m:Schnupfen, Grippe:f:Grippen, Husten:m:Husten, Fieber:n:Fieber, Bauchweh:n:Bauchweh, Allergie:f:Allergien'),
	verwandter: noun('Jemand aus der Familie: Tante, Opa, Cousin.', 'Mama:f:Mamas, Papa:m:Papas, Onkel:m:Onkel, Tante:f:Tanten, Oma:f:Omas, Opa:m:Opas, Cousin:m:Cousins, Cousine:f:Cousinen, Bruder:m:Brüder, Schwester:f:Schwestern, Patentante:f:Patentanten'),
	süßigkeit: noun('Etwas Süßes zum Naschen: Lakritz, Kaugummi, Praline.', 'Kaugummi:m:Kaugummis, Bonbon:m:Bonbons, Lakritz:n:Lakritz, Gummibärchen:n:Gummibärchen, Marshmallow:m:Marshmallows, Lutscher:m:Lutscher, Marzipan:n:Marzipan, Zuckerwatte:f:Zuckerwatten, Praline:f:Pralinen'),

	verb: other('Etwas, das man tut, so wie nach «will»: tanzen, singen, schnarchen.', verbs(0)),
	'verb im präsens': other('Etwas, das jemand jetzt tut, für er oder sie: tanzt, singt, schnarcht.', verbs(1)),
	'verb im präteritum': other('Etwas, das jemand tat, für er oder sie: tanzte, sang, schnarchte.', verbs(2)),
	'verb im partizip': other('Etwas, das schon getan ist, wie nach «hat»: getanzt, gesungen, geschnarcht.', verbs(3)),
	'verb mit -end': other('Etwas, das gerade passiert, auf -end: tanzend, singend.', verbs(4)),
	adverb: other('Wie etwas geschieht: schnell, vorsichtig, dramatisch.', 'schnell, langsam, vorsichtig, plötzlich, laut, leise, glücklich, dramatisch, ungeschickt, elegant, heimlich, stolz, nervös, mit Vollgas, rückwärts'),

	name: other('Ein Name: Anna, Lukas, Schnuffi.', 'Anna, Lukas, Sophie, Jonas, Emma, Felix, Laura, Paul, Mia, Max, Lena, Ben, Schnuffi, Mohrle'),
	jungenname: other('Ein Jungen- oder Männername: Lukas, Felix, Max.', 'Lukas, Jonas, Felix, Paul, Max, Ben, Leon, Finn, Tim, Elias, Noah, Moritz'),
	mädchenname: other('Ein Mädchen- oder Frauenname: Anna, Mia, Lena.', 'Anna, Sophie, Emma, Laura, Mia, Lena, Hannah, Lea, Marie, Clara, Emilia, Johanna'),
	nachname: other('Ein Nachname: Müller, Schmidt, Fischer.', 'Müller, Schmidt, Schneider, Fischer, Weber, Meyer, Wagner, Becker, Schulz, Hoffmann, Bauer, Koch'),
	stadt: other('Eine Stadt: Berlin, Wien, Zürich.', 'Berlin, Hamburg, München, Köln, Wien, Zürich, Frankfurt, Dresden, Bremen, Salzburg, Paris, Tokio, Graz, Bern'),
	land: other('Ein Land: Spanien, Japan, Brasilien.', 'Deutschland, Österreich, Spanien, Frankreich, Italien, Japan, Brasilien, Ägypten, Kanada, Australien, Norwegen, Schweden'),
	zahl: other('Eine Zahl: 7, 42, eine Million.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1.000.000'),
	geräusch: other('Ein Geräusch: peng, miau, platsch.', 'peng, miau, wau, platsch, bumm, knack, quak, piep, zack, muh, schlürf, hatschi'),
	ausruf: other('Etwas, das man ruft: Hurra!, Oje!, Autsch!', 'Hurra!, Oje!, Autsch!, Mensch!, Na sowas!, Meine Güte!, Donnerwetter!, Igitt!, Juhu!, Pfui!, Hoppla!, Puh!'),
	quatschwort: other('Ein albernes Wort, am besten erfunden: Schnuddelpuddel, Larifari.', 'Schnuddelpuddel, Larifari, Hokuspokus, Tohuwabohu, Fisimatenten, Quatschmatsch, Pimpelmuck, Kuddelmuddel'),
	superheld: other('Ein Held mit Superkräften: Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Captain America, Black Widow'),
	'historische person': other('Jemand aus der Geschichte: Karl der Große, Kleopatra, Napoleon.', 'Karl der Große, Kleopatra, Napoleon, Albert Einstein, Johann Sebastian Bach, Johann Wolfgang von Goethe, Marie Curie, Leonardo da Vinci, Christoph Kolumbus, Ludwig van Beethoven'),
	'berühmte person': other('Eine bekannte Person: Helene Fischer, Manuel Neuer, Heidi Klum.', 'Helene Fischer, Manuel Neuer, Heidi Klum, Thomas Müller, Shakira, Lionel Messi, Taylor Swift, Mark Forster, Kaya Yanar'),
	zeitspanne: other('Wie lange etwas dauert: drei Stunden, eine halbe Sekunde, eine Ewigkeit.', 'drei Stunden, zwei Wochen, ein Jahr, fünf Minuten, eine Ewigkeit, eine halbe Sekunde, hundert Jahre, zwei Tage'),
	wochentag: other('Ein Tag der Woche: Montag, Freitag.', 'Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag'),
	monat: other('Ein Monat: Januar, Juli.', 'Januar, Februar, März, April, Mai, Juni, Juli, August, September, Oktober, November, Dezember'),
	planet: other('Ein Planet: Mars, Jupiter, Pluto.', 'Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun, Pluto'),
	film: other('Ein Film: Die Eiskönigin, Der Schuh des Manitu, Titanic.', 'Die Eiskönigin, Der Schuh des Manitu, Der König der Löwen, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Das Dschungelbuch, Lola rennt'),
	lied: other('Ein Lied: „Alle meine Entchen“, „99 Luftballons“.', '„Alle meine Entchen“, „99 Luftballons“, „Hoch soll er leben“, „Atemlos“, „Happy Birthday“, „Ein Hoch auf uns“, „Der Mond ist aufgegangen“, „Griechischer Wein“'),
	serie: other('Eine Fernsehserie: Tatort, Die Sendung mit der Maus, Pumuckl.', 'Tatort, Die Sendung mit der Maus, Dark, Sesamstraße, Lindenstraße, Tagesschau, Bibi und Tina, Pumuckl, Alarm für Cobra 11'),
	marke: other('Eine Marke oder Firma: IKEA, Haribo, Lego.', 'IKEA, Adidas, Haribo, Lego, Apple, Nike, Aldi, Milka, BMW, Nutella'),
	schulfach: other('Ein Fach in der Schule: Mathe, Sport, Biologie.', 'Mathe, Deutsch, Sport, Musik, Physik, Englisch, Kunst, Geschichte, Biologie'),
	buchstabe: other('Ein Buchstabe: Q, Ä, Z.', 'A, B, K, Q, X, Z, Ä, Ö, Ü'),
	wort: other('Irgendein Wort.', 'Banane, plötzlich, Socke, riesig, Quatsch, Schnupfen, Wurst, ja'),
	tanz: other('Ein Tanz: Walzer, Polka, Schuhplattler.', 'Walzer, Polka, Tango, Macarena, Breakdance, Cha-Cha-Cha, Schuhplattler, Robotertanz, Salsa, Foxtrott'),
	hobby: other('Was man in der Freizeit macht: Stricken, Angeln, Zocken.', 'Stricken, Angeln, Zocken, Zeichnen, Briefmarkensammeln, Yoga, Backen, Skateboarden, Paddeln, Vogelbeobachten'),
};

/** Umlauts and ß don't matter when matching a label: "Gefühl" and "Gefuhl" are the same word type. */
export const fold = (s: string) => s.replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The categories by umlaut-free key. */
export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

// Nouns that aren't wand words but are common enough to know the gender of (and the plural, when it isn't regular), also
// as the last part of a compound ("Sandkasten" is a kind of "Kasten"). Endings like -ung, -heit and -chen are guessed.
const MORE_NOUNS =
	'Tag:m:Tage, Lächeln:n:Lächeln, Blick:m:Blicke, Jahr:n:Jahre, Woche:f:Wochen, Nacht:f:Nächte, Morgen:m:Morgen, Abend:m:Abende, Haus:n:Häuser, Wohnung:f:Wohnungen, Tür:f:Türen, Wand:f:Wände, Dach:n:Dächer, Boden:m:Böden, Treppe:f:Treppen, Garten:m:Gärten, Baum:m:Bäume, Blume:f:Blumen, Gras:n:Gräser, Berg:m:Berge, See:m:Seen, Meer:n:Meere, Fluss:m:Flüsse, Straße:f:Straßen, Weg:m:Wege, Stadt:f:Städte, Dorf:n:Dörfer, Mann:m:Männer, Frau:f:Frauen, Kind:n:Kinder, Junge:m:Jungen, Mädchen:n:Mädchen, Freund:m:Freunde, Freundin:f:Freundinnen, Mutter:f:Mütter, Vater:m:Väter, Sohn:m:Söhne, Tochter:f:Töchter, Baby:n:Babys, König:m:Könige, Königin:f:Königinnen, Prinzessin:f:Prinzessinnen, Prinz:m:Prinzen, Ritter:m:Ritter, Pirat:m:Piraten, Schatz:m:Schätze, Insel:f:Inseln, Höhle:f:Höhlen, Schiff:n:Schiffe, Kapitän:m:Kapitäne, Mannschaft:f:Mannschaften, Karte:f:Karten, Brief:m:Briefe, Nachricht:f:Nachrichten, Geschichte:f:Geschichten, Märchen:n:Märchen, Lied:n:Lieder, Musik:f:Musik, Party:f:Partys, Fest:n:Feste, Geschenk:n:Geschenke, Kerze:f:Kerzen, Wunsch:m:Wünsche, Überraschung:f:Überraschungen, Geheimnis:n:Geheimnisse, Spiel:n:Spiele, Team:n:Teams, Tor:n:Tore, Spieler:m:Spieler, Schiedsrichter:m:Schiedsrichter, Trainer:m:Trainer, Publikum:n:Publika, Computer:m:Computer, Bildschirm:m:Bildschirme, Tastatur:f:Tastaturen, Maus:f:Mäuse, Handy:n:Handys, Foto:n:Fotos, Video:n:Videos, Zeitung:f:Zeitungen, Büro:n:Büros, Chef:m:Chefs, Besprechung:f:Besprechungen, Kaffeemaschine:f:Kaffeemaschinen, Zelt:n:Zelte, Schlafsack:m:Schlafsäcke, Lagerfeuer:n:Lagerfeuer, Taschenlampe:f:Taschenlampen, Rucksack:m:Rucksäcke, Koffer:m:Koffer, Ticket:n:Tickets, Hotel:n:Hotels, Zimmer:n:Zimmer, Teller:m:Teller, Glas:n:Gläser, Messer:n:Messer, Topf:m:Töpfe, Herd:m:Herde, Kühlschrank:m:Kühlschränke, Ofen:m:Öfen, Mikrowelle:f:Mikrowellen, Rezept:n:Rezepte, Kochbuch:n:Kochbücher, Schürze:f:Schürzen, Teig:m:Teige, Zucker:m:Zucker, Salz:n:Salze, Mehl:n:Mehl, Butter:f:Butter, Brot:n:Brote, Reis:m:Reis, Paella:f:Paellas, Name:m:Namen, Wort:n:Wörter, Frage:f:Fragen, Antwort:f:Antworten, Test:m:Tests, Klasse:f:Klassen, Lehrerin:f:Lehrerinnen, Schüler:m:Schüler, Heft:n:Hefte, Tafel:f:Tafeln, Pause:f:Pausen, Ranzen:m:Ranzen, Federmäppchen:n:Federmäppchen, Stift:m:Stifte, Hausaufgabe:f:Hausaufgaben, Zeugnis:n:Zeugnisse, Gespräch:n:Gespräche, Tagebuch:n:Tagebücher, Bett:n:Betten, Traum:m:Träume, Mond:m:Monde, Stern:m:Sterne, Sonne:f:Sonnen, Wolke:f:Wolken, Himmel:m:Himmel, Erde:f:Erden, Feuer:n:Feuer, Eis:n:Eis, Sand:m:Sand, Welle:f:Wellen, Käfig:m:Käfige, Fell:n:Felle, Schwanz:m:Schwänze, Pfote:f:Pfoten, Napf:m:Näpfe, Futter:n:Futter, Maul:n:Mäuler, Geist:m:Geister, Haus:n:Häuser, Spinnennetz:n:Spinnennetze, Kerker:m:Kerker, Krone:f:Kronen, Burg:f:Burgen, Besuch:m:Besuche, Gast:m:Gäste, Kellner:m:Kellner, Restaurant:n:Restaurants, Speisekarte:f:Speisekarten, Rechnung:f:Rechnungen, Trinkgeld:n:Trinkgelder, Umzug:m:Umzüge, Karton:m:Kartons, Kiste:f:Kisten, Nachbar:m:Nachbarn, Postbote:m:Postboten, Mantel:m:Mäntel, Hemd:n:Hemden, Bluse:f:Blusen, Ring:m:Ringe, Uhr:f:Uhren, Silvester:n:Silvester, Weihnachten:n:Weihnachten, Ostern:n:Ostern, Tannenbaum:m:Tannenbäume, Weihnachtsbaum:m:Weihnachtsbäume, Stern:m:Sterne, Arm:m:Arme, Bein:n:Beine, Auge:n:Augen, Mund:m:Münder, Haar:n:Haare, Hals:m:Hälse, Rücken:m:Rücken, Herz:n:Herzen, Gesicht:n:Gesichter, Stimme:f:Stimmen, Lippe:f:Lippen, Zahn:m:Zähne, Daumen:m:Daumen, Schulter:f:Schultern, Haut:f:Häute, Brille:f:Brillen, Tasche:f:Taschen, Portemonnaie:n:Portemonnaies, Flasche:f:Flaschen, Dose:f:Dosen, Schachtel:f:Schachteln, Tüte:f:Tüten, Korb:m:Körbe, Kiste:f:Kisten, Seil:n:Seile, Kette:f:Ketten, Nadel:f:Nadeln, Schere:f:Scheren, Kamm:m:Kämme, Seife:f:Seifen, Handtuch:n:Handtücher, Decke:f:Decken, Matratze:f:Matratzen, Vorhang:m:Vorhänge, Teppich:m:Teppiche, Schublade:f:Schubladen, Kalender:m:Kalender, Kerze:f:Kerzen, Streichholz:n:Streichhölzer, Feuerzeug:n:Feuerzeuge, Fernseher:m:Fernseher, Radio:n:Radios, Kamera:f:Kameras, Drucker:m:Drucker, Batterie:f:Batterien, Kabel:n:Kabel, Steckdose:f:Steckdosen, Glühbirne:f:Glühbirnen, Staubsauger:m:Staubsauger, Waschmaschine:f:Waschmaschinen, Toaster:m:Toaster, Mixer:m:Mixer, Kochlöffel:m:Kochlöffel, Schüssel:f:Schüsseln, Becher:m:Becher, Untertasse:f:Untertassen, Serviette:f:Servietten, Tischdecke:f:Tischdecken, Dosenöffner:m:Dosenöffner, Sieb:n:Siebe, Brett:n:Bretter, Nagel:m:Nägel, Schraube:f:Schrauben, Leiter:f:Leitern, Schlauch:m:Schläuche, Gießkanne:f:Gießkannen, Schubkarre:f:Schubkarren, Rasenmäher:m:Rasenmäher, Zaun:m:Zäune, Brunnen:m:Brunnen, Brücke:f:Brücken, Ampel:f:Ampeln, Laterne:f:Laternen, Bank:f:Bänke, Marktplatz:m:Marktplätze, Rathaus:n:Rathäuser, Polizei:f:Polizeien, Feuerwehr:f:Feuerwehren, Postamt:n:Postämter, Apotheke:f:Apotheken, Bäcker:m:Bäcker, Metzger:m:Metzger, Gärtner:m:Gärtner, Maler:m:Maler, Sänger:m:Sänger, Tänzer:m:Tänzer, Detektiv:m:Detektive, Dieb:m:Diebe, Räuber:m:Räuber, Welpe:m:Welpen, Kätzchen:n:Kätzchen, Ratte:f:Ratten, Schwan:m:Schwäne, Gans:f:Gänse, Hahn:m:Hähne, Schlange:f:Schlangen, Echse:f:Echsen, Bär:m:Bären, Tiger:m:Tiger, Zebra:n:Zebras, Nashorn:n:Nashörner, Känguru:n:Kängurus, Koala:m:Koalas, Panda:m:Pandas, Hirsch:m:Hirsche, Reh:n:Rehe, Dachs:m:Dachse, Maulwurf:m:Maulwürfe, Fledermaus:f:Fledermäuse, Rose:f:Rosen, Tulpe:f:Tulpen, Sonnenblume:f:Sonnenblumen, Pilz:m:Pilze, Busch:m:Büsche, Ast:m:Äste, Blatt:n:Blätter, Wurzel:f:Wurzeln, Wiese:f:Wiesen, Hügel:m:Hügel, Tal:n:Täler, Wüste:f:Wüsten, Dschungel:m:Dschungel, Gewitter:n:Gewitter, Blitz:m:Blitze, Pfütze:f:Pfützen, Schneemann:m:Schneemänner, Schneeball:m:Schneebälle, Mut:m:Mut, Angst:f:Ängste, Freude:f:Freuden, Liebe:f:Lieben, Glück:n:Glück, Spaß:m:Späße, Langeweile:f:Langeweile, Hunger:m:Hunger, Durst:m:Durst, Wut:f:Wut, Idee:f:Ideen, Plan:m:Pläne, Problem:n:Probleme, Lösung:f:Lösungen, Fehler:m:Fehler, Witz:m:Witze, Rätsel:n:Rätsel, Zauber:m:Zauber, Wunder:n:Wunder, Abenteuer:n:Abenteuer, Reise:f:Reisen, Ausflug:m:Ausflüge, Urlaub:m:Urlaube, Ferien:f:Ferien, Wochenende:n:Wochenenden, Feiertag:m:Feiertage, Hochzeit:f:Hochzeiten, Prüfung:f:Prüfungen, Note:f:Noten, Lehrbuch:n:Lehrbücher, Schulhof:m:Schulhöfe, Klassenzimmer:n:Klassenzimmer, Direktor:m:Direktoren, Hausmeister:m:Hausmeister, Mitschüler:m:Mitschüler, Freundschaft:f:Freundschaften, Familie:f:Familien, Enkel:m:Enkel, Zwilling:m:Zwillinge, Sandale:f:Sandalen, Turnschuh:m:Turnschuhe, Gürtel:m:Gürtel, Knopf:m:Knöpfe, Reißverschluss:m:Reißverschlüsse, Schirm:m:Schirme, Sonnenbrille:f:Sonnenbrillen, Armband:n:Armbänder, Ohrring:m:Ohrringe, Halskette:f:Halsketten, Krone:f:Kronen, Zepter:n:Zepter, Schwert:n:Schwerter, Schild:m:Schilde, Pfeil:m:Pfeile, Bogen:m:Bögen, Zauberstab:m:Zauberstäbe, Kessel:m:Kessel, Trank:m:Tränke, Kristallkugel:f:Kristallkugeln, Schatztruhe:f:Schatztruhen, Flaschenpost:f:Flaschenposten, Anker:m:Anker, Segel:n:Segel, Mast:m:Masten, Fernrohr:n:Fernrohre, Kompass:m:Kompasse, Wikinger:m:Wikinger, Satellit:m:Satelliten, Raumschiff:n:Raumschiffe, Galaxie:f:Galaxien, Freibad:n:Freibäder, Sporthalle:f:Sporthallen, Bolzplatz:m:Bolzplätze, Eisdiele:f:Eisdielen, Imbiss:m:Imbisse, Kneipe:f:Kneipen, Biergarten:m:Biergärten, Weihnachtsmarkt:m:Weihnachtsmärkte, Jahrmarkt:m:Jahrmärkte, Karussell:n:Karusselle, Zirkus:m:Zirkusse, Theater:n:Theater, Oper:f:Opern, Konzert:n:Konzerte, Bühne:f:Bühnen, Mikrofon:n:Mikrofone, Lautsprecher:m:Lautsprecher, Kopfhörer:m:Kopfhörer, Brötchen:n:Brötchen, Butterbrot:n:Butterbrote, Marmelade:f:Marmeladen, Honig:m:Honig, Nudel:f:Nudeln, Reis:m:Reis, Bohne:f:Bohnen, Linse:f:Linsen, Sahne:f:Sahne, Joghurt:m:Joghurts, Quark:m:Quark, Wurst:f:Würste, Schinken:m:Schinken, Speck:m:Speck, Fleisch:n:Fleisch, Hähnchen:n:Hähnchen, Pommes:f:Pommes, Senf:m:Senf, Essig:m:Essig, Öl:n:Öle, Pfeffer:m:Pfeffer, Schokoriegel:m:Schokoriegel, Lebkuchen:m:Lebkuchen, Plätzchen:n:Plätzchen, Stollen:m:Stollen, Glühwein:m:Glühweine, Bier:n:Biere, Wein:m:Weine, Sekt:m:Sekte, Orangensaft:m:Orangensäfte, Mineralwasser:n:Mineralwässer';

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

/** A wand word without its gender and plural: "Hund:m:Hunde" → "Hund". */
export const bare = (entry: string) => entry.split(':')[0];
/** The plural a wand word is written with, if any. */
export const pluralEntry = (entry: string) => entry.split(':')[2];
