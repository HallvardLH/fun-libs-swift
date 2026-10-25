// Italian word types for blanks: a hint for each and wand words in the form the blank asks for.
// Nouns are written "parola:genere" (m, f, or c for either, like "insegnante") in their singular form; the gender lets the
// finished story fix il/lo/l'/la, un/uno/una, al/allo/alla, del/della… and the adjectives around them, and lets the wand give plurals.
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. Nouns carry their gender: "cane:m". Adjectives are masculine singular. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/** One verb per row: infinitive, present (lui/lei), imperfect (lui/lei), past participle (after "ha") and gerund. */
const VERBS: [string, string, string, string, string][] = [
	['mangiare', 'mangia', 'mangiava', 'mangiato', 'mangiando'],
	['saltare', 'salta', 'saltava', 'saltato', 'saltando'],
	['ballare', 'balla', 'ballava', 'ballato', 'ballando'],
	['cantare', 'canta', 'cantava', 'cantato', 'cantando'],
	['correre', 'corre', 'correva', 'corso', 'correndo'],
	['dormire', 'dorme', 'dormiva', 'dormito', 'dormendo'],
	['nuotare', 'nuota', 'nuotava', 'nuotato', 'nuotando'],
	['scalare', 'scala', 'scalava', 'scalato', 'scalando'],
	['gridare', 'grida', 'gridava', 'gridato', 'gridando'],
	['sussurrare', 'sussurra', 'sussurrava', 'sussurrato', 'sussurrando'],
	['starnutire', 'starnutisce', 'starnutiva', 'starnutito', 'starnutendo'],
	['calciare', 'calcia', 'calciava', 'calciato', 'calciando'],
	['lanciare', 'lancia', 'lanciava', 'lanciato', 'lanciando'],
	['russare', 'russa', 'russava', 'russato', 'russando'],
	['piangere', 'piange', 'piangeva', 'pianto', 'piangendo'],
	['ridere', 'ride', 'rideva', 'riso', 'ridendo'],
	['volare', 'vola', 'volava', 'volato', 'volando'],
	['pedalare', 'pedala', 'pedalava', 'pedalato', 'pedalando'],
	['inciampare', 'inciampa', 'inciampava', 'inciampato', 'inciampando'],
	['ruttare', 'rutta', 'ruttava', 'ruttato', 'ruttando'],
	['sguazzare', 'sguazza', 'sguazzava', 'sguazzato', 'sguazzando'],
	['sbadigliare', 'sbadiglia', 'sbadigliava', 'sbadigliato', 'sbadigliando'],
	['abbaiare', 'abbaia', 'abbaiava', 'abbaiato', 'abbaiando'],
	['borbottare', 'borbotta', 'borbottava', 'borbottato', 'borbottando'],
	['salutare', 'saluta', 'salutava', 'salutato', 'salutando'],
	['brontolare', 'brontola', 'brontolava', 'brontolato', 'brontolando'],
	['fischiare', 'fischia', 'fischiava', 'fischiato', 'fischiando'],
	['applaudire', 'applaude', 'applaudiva', 'applaudito', 'applaudendo'],
	['abbracciare', 'abbraccia', 'abbracciava', 'abbracciato', 'abbracciando'],
	['solleticare', 'solletica', 'solleticava', 'solleticato', 'solleticando'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Sostantivo" → "sostantivo"); matching ignores accents. */
export const CATEGORIES: Record<string, Category> = {
	aggettivo: adjective('Una parola che descrive qualcosa: grande, strano, appiccicoso.', 'grande, piccolo, strano, arrabbiato, dolce, schifoso, delizioso, spaventoso, bello, aspro, timido, pigro, veloce, lento, appiccicoso, viscido, ridicolo, gigante, minuscolo, divertente, fantastico, bagnato, asciutto, caldo, freddo, vecchio, nuovo, segreto, magico, sporco, morbido, duro, rumoroso, affamato, stanco, puzzolente, luccicante, rotondo, piatto, spettinato, affascinante, noioso'),
	comparativo: adjective('Una parola che confronta: più grande, più veloce, migliore.', 'più grande, più piccolo, più strano, più veloce, più lento, più divertente, più vecchio, più spaventato, più dolce, migliore, peggiore'),
	superlativo: adjective('Un aggettivo al massimo grado: grandissimo, velocissimo, stranissimo.', 'grandissimo, piccolissimo, stranissimo, velocissimo, lentissimo, divertentissimo, vecchissimo, bellissimo, dolcissimo, buonissimo, simpaticissimo'),
	colore: adjective('Un colore: rosso, verde, viola.', 'rosso, blu, verde, giallo, rosa, viola, arancione, nero, bianco, turchese, marrone, grigio'),
	emozione: adjective('Come si sente qualcuno: contento, triste, confuso.', 'contento, triste, arrabbiato, spaventato, confuso, orgoglioso, geloso, imbarazzato, nervoso, innamorato, felice, deluso'),

	sostantivo: noun('Una cosa che si può vedere o toccare: calzino, bicicletta, quadro.', 'calzino:m, ombrello:m, spazzolino:m, formaggio:m, bicicletta:f, lampada:f, palloncino:m, cuscino:m, tazza:f, forchetta:f, cappello:m, sedia:f, chiave:f, cucchiaio:m, sciarpa:f, teiera:f, telefono:m, specchio:m, biscotto:m, quadro:m, finestra:f, mappa:f, scarpa:f, sveglia:f, scopa:f, padella:f, zaino:m, pallone:m, salsiccia:f, libro:m, secchio:m, pettine:m, sapone:m, asciugamano:m, coperta:f, candela:f, lettera:f, scatola:f, bottiglia:f, borsa:f, cestino:m'),
	animale: noun('Un animale: elefante, giraffa, scoiattolo.', 'elefante:m, mucca:f, cavallo:m, maiale:m, gatto:m, cane:m, pecora:f, lupo:m, orso:m, pinguino:m, giraffa:f, coccodrillo:m, volpe:f, scoiattolo:m, gallina:f, rana:f, ippopotamo:m, balena:f, lama:m, bradipo:m, cammello:m, scimmia:f, delfino:m, polpo:m, tartaruga:f, coniglio:m, leone:m, tigre:f, zebra:f, canguro:m, panda:m, riccio:m, anatra:f, topo:m'),
	'animale domestico': noun('Un animale in casa: criceto, coniglio, tartaruga.', 'criceto:m, cavia:f, pesciolino:m, canarino:m, pappagallino:m, coniglio:m, gatto:m, cane:m, tartaruga:f'),
	uccello: noun('Un uccello: gabbiano, gufo, pappagallo.', 'gabbiano:m, corvo:m, gufo:m, pappagallo:m, pinguino:m, passero:m, aquila:f, struzzo:m, fenicottero:m, gallina:f, anatra:f, piccione:m, cigno:m'),
	pesce: noun('Un pesce: salmone, squalo, tonno.', 'salmone:m, tonno:m, squalo:m, trota:f, anguilla:f, sardina:f, merluzzo:m, spigola:f'),
	insetto: noun('Un insetto o un altro animaletto: zanzara, formica, farfalla.', 'zanzara:f, mosca:f, formica:f, ape:f, farfalla:f, ragno:m, coccinella:f, cavalletta:f, vespa:f, scarafaggio:m, coleottero:m, grillo:m'),
	creatura: noun('Un essere delle fiabe o della fantasia: drago, folletto, unicorno.', 'troll:m, folletto:m, drago:m, unicorno:m, fantasma:m, vampiro:m, sirena:f, fata:f, gigante:m, strega:f, scheletro:m, orco:m, mago:m'),
	cibo: noun('Qualcosa da mangiare: pizza, lasagna, arancino.', 'supplì:m, pizza:f, lasagna:f, pasta:f, risotto:m, panino:m, zuppa:f, insalata:f, formaggio:m, prosciutto:m, polpetta:f, frittata:f, gnocco:m, tortellino:m, focaccia:f, arancino:m, piadina:f, hamburger:m, sushi:m'),
	dolce: noun('Qualcosa di dolce dopo il pasto: gelato, tiramisù, torta.', 'gelato:m, tiramisù:m, budino:m, torta:f, cannolo:m, biscotto:m, cornetto:m, crostata:f, panettone:m, zeppola:f, profiterole:m, cioccolato:m'),
	bevanda: noun('Qualcosa da bere: latte, aranciata, spremuta.', 'latte:m, aranciata:f, cioccolata:f, succo:m, caffè:m, tè:m, acqua:f, spremuta:f, frullato:m, limonata:f'),
	frutta: noun('Un frutto: mela, banana, fragola.', 'mela:f, banana:f, arancia:f, pera:f, kiwi:m, fragola:f, prugna:f, uva:f, anguria:f, limone:m, mango:m, ciliegia:f, melone:m, pesca:f, albicocca:f, lampone:m'),
	verdura: noun('Una verdura: carota, cipolla, zucchina.', 'carota:f, broccolo:m, cipolla:f, cetriolo:m, pomodoro:m, mais:m, peperone:m, lattuga:f, cavolfiore:m, zucchina:f, patata:f, melanzana:f, fungo:m, finocchio:m, pisello:m'),
	mestiere: noun('Un lavoro: medico, insegnante, astronauta.', 'medico:m, insegnante:c, pompiere:m, poliziotto:m, falegname:m, fornaio:m, astronauta:c, parrucchiere:m, cuoco:m, pilota:c, dentista:c, idraulico:m, clown:m, bibliotecario:m, veterinario:m, contadino:m, cantante:c, mago:m, giardiniere:m, pittore:m'),
	indumento: noun('Qualcosa che si indossa: maglione, sciarpa, cravatta.', 'maglione:m, grembiule:m, calzino:m, berretto:m, sciarpa:f, giacca:f, vestito:m, guanto:m, stivale:m, cravatta:f, pigiama:m, gonna:f, camicia:f, impermeabile:m, sandalo:m, cintura:f, cappello:m, costume:m'),
	'parte del corpo': noun('Una parte del corpo: naso, gomito, ginocchio.', 'naso:m, gomito:m, orecchio:m, mento:m, ombelico:m, pancia:f, lingua:f, testa:f, caviglia:f, ascella:f, piede:m, mano:f, dente:m, capello:m, spalla:f, occhio:m, bocca:f, gamba:f, collo:m'),
	'strumento musicale': noun('Uno strumento musicale: chitarra, tuba, fisarmonica.', 'chitarra:f, violino:m, tamburo:m, pianoforte:m, flauto:m, tuba:f, triangolo:m, armonica:f, sassofono:m, tromba:f, banjo:m, fisarmonica:f, arpa:f, ukulele:m, xilofono:m, mandolino:m'),
	materiale: noun('Di cosa è fatto qualcosa: legno, plastica, oro.', 'legno:m, plastica:f, oro:m, vetro:m, lana:f, cartone:m, pietra:f, gomma:f, cioccolato:m, carta:f, stoffa:f, cotone:m, metallo:m, cuoio:m'),
	meteo: noun('Che tempo fa: pioggia, nebbia, tempesta.', 'pioggia:f, neve:f, sole:m, nebbia:f, grandine:f, tempesta:f, tuono:m, vento:m, pioviggine:f, arcobaleno:m, uragano:m, gelo:m'),
	veicolo: noun('Qualcosa con cui spostarsi: trattore, tram, sottomarino.', 'macchina:f, autobus:m, trattore:m, bicicletta:f, barca:f, aereo:m, treno:m, elicottero:m, sottomarino:m, razzo:m, tram:m, camion:m, moto:f, monopattino:m, nave:f'),
	mobile: noun('Un mobile: divano, armadio, scrivania.', 'divano:m, sedia:f, tavolo:m, letto:m, armadio:m, scaffale:m, cassettiera:f, poltrona:f, scrivania:f, sgabello:m'),
	giocattolo: noun('Qualcosa con cui giocare: peluche, trottola, puzzle.', 'peluche:m, palla:f, bambola:f, trottola:f, yo-yo:m, puzzle:m, macchinina:f, robot:m, aquilone:m, trenino:m'),
	attrezzo: noun('Un attrezzo: martello, sega, cacciavite.', 'martello:m, sega:f, cacciavite:m, trapano:m, pinza:f, ascia:f, pala:f, rastrello:m, metro:m'),
	stanza: noun('Una stanza della casa: cucina, cantina, soffitta.', 'cucina:f, salotto:m, camera:f, soffitta:f, cantina:f, corridoio:m, garage:m, lavanderia:f, ripostiglio:m, balcone:m, studio:m'),
	edificio: noun('Un edificio: castello, faro, capanna.', 'scuola:f, chiesa:f, castello:m, capanna:f, faro:m, ospedale:m, fienile:m, torre:f, museo:m, stadio:m, palazzo:m, grattacielo:m'),
	luogo: noun('Un luogo: biblioteca, spiaggia, piscina.', 'biblioteca:f, supermercato:m, parco:m, spiaggia:f, cinema:m, scuola:f, piscina:f, museo:m, aeroporto:m, panetteria:f, foresta:f, luna:f, mercato:m, stazione:f, giardino:m, farmacia:f, montagna:f, zoo:m, ospedale:m'),
	sport: noun('Uno sport o un gioco: calcio, nuoto, scherma.', 'calcio:m, tennis:m, nuoto:m, judo:m, basket:m, rugby:m, sci:m, ciclismo:m, golf:m, pallavolo:f, atletica:f, scherma:f'),
	malattia: noun('Qualcosa che fa ammalare: singhiozzo, raffreddore, influenza.', 'singhiozzo:m, raffreddore:m, influenza:f, tosse:f, febbre:f, varicella:f, allergia:f, indigestione:f'),
	parente: noun('Qualcuno della famiglia: zia, nonno, cugino.', 'mamma:f, papà:m, zio:m, zia:f, nonna:f, nonno:m, cugino:m, cugina:f, fratello:m, sorella:f, madrina:f, padrino:m, nipote:c'),
	caramella: noun('Una caramella o un dolcetto: liquirizia, torrone, cioccolatino.', 'caramella:f, cioccolatino:m, liquirizia:f, lecca-lecca:m, marshmallow:m, torrone:m, confetto:m'),

	verbo: other('Qualcosa che si fa, come dopo «vuole»: saltare, cantare, russare.', verbs(0)),
	'verbo al presente': other('Qualcosa che qualcuno fa ora, per lui o lei: salta, canta, russa.', verbs(1)),
	'verbo all’imperfetto': other('Qualcosa che qualcuno faceva, per lui o lei: saltava, cantava, russava.', verbs(2)),
	'verbo al participio passato': other('Qualcosa che è già successo, come dopo «ha»: saltato, cantato, russato.', verbs(3)),
	'verbo al gerundio': other('Qualcosa che succede nello stesso momento: saltando, cantando.', verbs(4)),
	avverbio: other('Come succede qualcosa: velocemente, con cura, all’improvviso.', 'velocemente, lentamente, con cura, all’improvviso, ad alta voce, in silenzio, felicemente, in modo drammatico, goffamente, elegantemente, di nascosto, con orgoglio, nervosamente, a tutta velocità'),

	nome: other('Un nome: Anna, Luca, Micio.', 'Anna, Luca, Sofia, Marco, Giulia, Matteo, Chiara, Lorenzo, Martina, Francesco, Alice, Giorgio, Micio, Briciola'),
	'nome maschile': other('Un nome da maschio: Luca, Marco, Matteo.', 'Luca, Marco, Matteo, Lorenzo, Francesco, Giorgio, Andrea, Davide, Riccardo, Tommaso, Leonardo, Alessandro'),
	'nome femminile': other('Un nome da femmina: Anna, Sofia, Giulia.', 'Anna, Sofia, Giulia, Chiara, Martina, Alice, Elena, Sara, Giorgia, Aurora, Beatrice, Ginevra'),
	cognome: other('Un cognome: Rossi, Russo, Ferrari.', 'Rossi, Russo, Ferrari, Esposito, Bianchi, Romano, Colombo, Ricci, Marino, Greco, Bruno, Gallo'),
	città: other('Una città: Roma, Venezia, Napoli.', 'Roma, Milano, Napoli, Torino, Firenze, Venezia, Bologna, Palermo, Genova, Verona, Parigi, Tokyo, Lugano, Bari'),
	paese: other('Un paese: Italia, Giappone, Brasile.', 'Italia, Francia, Spagna, Germania, Giappone, Brasile, Egitto, Australia, Canada, Svizzera, Grecia, Messico'),
	numero: other('Un numero: 7, 42, un milione.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1.000.000'),
	suono: other('Un suono: bum, miao, splash.', 'bum, miao, bau, splash, bang, crac, qua, pio, zac, muu, gnam, etciù'),
	esclamazione: other('Qualcosa che si esclama: Caspita!, Mamma mia!, Evviva!', 'Caspita!, Ahi!, Che schifo!, Mamma mia!, Wow!, Evviva!, Oops!, Santo cielo!, Uffa!, Perbacco!, Urrà!, Accidenti!'),
	'parola buffa': other('Una parola buffa, meglio se inventata: sbrodolone, tiritera.', 'sbrodolone, tiritera, trambusto, tralala, ciripì, sproloquio, pirlimpimpim, galimatia'),
	supereroe: other('Un eroe con superpoteri: Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Capitan America, Vedova Nera'),
	'personaggio storico': other('Qualcuno della storia: Giulio Cesare, Cleopatra, Napoleone.', 'Giulio Cesare, Cleopatra, Napoleone, Albert Einstein, Dante Alighieri, Leonardo da Vinci, Cristoforo Colombo, Galileo Galilei, Michelangelo, Giuseppe Garibaldi, Marie Curie'),
	'personaggio famoso': other('Una persona famosa: Laura Pausini, Roberto Benigni, Valentino Rossi.', 'Laura Pausini, Roberto Benigni, Valentino Rossi, Fiorello, Andrea Bocelli, Marco Mengoni, Gianluigi Buffon, Sophia Loren, Taylor Swift, Lionel Messi'),
	durata: other('Quanto dura qualcosa: tre ore, mezzo secondo, un’eternità.', 'tre ore, due settimane, un anno, cinque minuti, un’eternità, mezzo secondo, cent’anni, due giorni'),
	'giorno della settimana': noun('Un giorno della settimana: lunedì, venerdì.', 'lunedì:m, martedì:m, mercoledì:m, giovedì:m, venerdì:m, sabato:m, domenica:f'),
	mese: other('Un mese: gennaio, luglio.', 'gennaio, febbraio, marzo, aprile, maggio, giugno, luglio, agosto, settembre, ottobre, novembre, dicembre'),
	pianeta: other('Un pianeta: Marte, Giove, Plutone.', 'Mercurio, Venere, la Terra, Marte, Giove, Saturno, Urano, Nettuno, Plutone'),
	film: other('Un film: Pinocchio, Il Re Leone, Titanic.', 'La vita è bella, Pinocchio, Frozen, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Il Re Leone, Cinema Paradiso'),
	canzone: other('Una canzone: “Volare”, “Azzurro”.', '“Volare”, “Azzurro”, “Felicità”, “Tanti auguri a te”, “Fra Martino”, “Bella ciao”, “Ciao ciao bambina”, “Fratelli d’Italia”'),
	'serie tv': other('Una serie tv: Don Matteo, Peppa Pig, MasterChef.', 'Don Matteo, La Casa di Carta, I Simpson, Peppa Pig, MasterChef, Il Commissario Montalbano, Braccialetti rossi, Mare fuori, Bluey'),
	marca: other('Una marca o un’azienda: Barilla, Lego, Ferrero.', 'Barilla, Ferrero, Fiat, Ferrari, Lego, Apple, Nutella, Lavazza, Benetton'),
	'materia scolastica': other('Una materia a scuola: matematica, musica, scienze.', 'matematica, italiano, ginnastica, musica, scienze, inglese, arte, storia, geografia'),
	lettera: other('Una lettera: Q, Z, J.', 'A, B, K, Q, X, Z, Y, J'),
	parola: other('Una parola qualsiasi.', 'banana, all’improvviso, calzino, gigante, tralala, naso, salsiccia, sì'),
	ballo: noun('Un ballo: valzer, tarantella, liscio.', 'valzer:m, tango:m, tarantella:f, macarena:f, breakdance:f, salsa:f, liscio:m, twist:m, mazurka:f, rock:m'),
	hobby: noun('Cosa si fa nel tempo libero: pesca, yoga, cucina.', 'lavoro a maglia:m, pesca:f, giardinaggio:m, disegno:m, collezionismo di francobolli:m, yoga:m, cucina:f, skateboard:m, canottaggio:m, birdwatching:m'),
};

/** Accents don't matter when matching a label: "Città" and "Citta" are the same word type. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'");

export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

// Nouns that aren't wand words but are common enough to know the gender of. Endings like -zione, -ità, -ore are guessed.
const MORE_NOUNS =
	'pirata:m, fantasma:m, ragù:m, poeta:m, atleta:c, collega:c, pilota:c, cinema:m, problema:m, sistema:m, programma:m, tema:m, clima:m, panda:m, giorno:m, anno:m, settimana:f, notte:f, mattina:f, sera:f, casa:f, appartamento:m, porta:f, muro:m, tetto:m, pavimento:m, scala:f, albero:m, fiore:m, erba:f, montagna:f, lago:m, mare:m, fiume:m, strada:f, via:f, città:f, paese:m, uomo:m, donna:f, bambino:m, bambina:f, ragazzo:m, ragazza:f, amico:m, amica:f, madre:f, padre:m, figlio:m, figlia:f, re:m, regina:f, principessa:f, principe:m, cavaliere:m, pirata:m, tesoro:m, isola:f, grotta:f, nave:f, capitano:m, equipaggio:m, storia:f, favola:f, canzone:f, festa:f, regalo:m, candela:f, desiderio:m, sorpresa:f, segreto:m, gioco:m, squadra:f, partita:f, gol:m, giocatore:m, arbitro:m, allenatore:m, pubblico:m, computer:m, schermo:m, tastiera:f, mouse:m, cellulare:m, foto:f, video:m, giornale:m, ufficio:m, capo:m, riunione:f, macchina:f, tenda:f, sacco:m, fuoco:m, torcia:f, valigia:f, biglietto:m, albergo:m, hotel:m, camera:f, piatto:m, bicchiere:m, coltello:m, pentola:f, fornello:m, forno:m, frigorifero:m, ricetta:f, grembiule:m, pasta:f, impasto:m, zucchero:m, sale:m, farina:f, burro:m, pane:m, riso:m, domanda:f, risposta:f, compito:m, classe:f, maestra:f, maestro:m, professore:m, professoressa:f, alunno:m, quaderno:m, ricreazione:f, sogno:m, stella:f, nuvola:f, cielo:m, terra:f, ghiaccio:m, sabbia:f, onda:f, gabbia:f, coda:f, zampa:f, ciotola:f, pelo:m, castello:m, corona:f, visita:f, ospite:c, cameriere:m, ristorante:m, menu:m, conto:m, mancia:f, trasloco:m, scatolone:m, vicino:m, vicina:f, postino:m, cappotto:m, anello:m, orologio:m, capodanno:m, natale:m, sorriso:m, sguardo:m, voce:f, paura:f, gioia:f, amore:m, idea:f, piano:m, errore:m, scherzo:m, magia:f, avventura:f, viaggio:m, vacanza:f, fine:f, inizio:m, piazza:f, negozio:m, banca:f, posta:f, cartello:m, panetteria:f, nonna:f, nonno:m, compagno:m, bebè:m, inverno:m, estate:f, primavera:f, autunno:m, pelliccia:f, pollo:m, sandalo:m, ragazzino:m, cugino:m, pizzeria:f, fiaba:f, tavola:f, vita:f, mondo:m, persona:f, tempo:m, ora:f, minuto:m, secondo:m, problema:m, tema:m, sistema:m, programma:m, poeta:m, pianeta:m, cinema:m, panorama:m, diploma:m, fantasma:m, clima:m, dramma:m, mano:f, auto:f, radio:f, foto:f, moto:f, specie:f, serie:f, crisi:f, tesi:f, analisi:f, pane:m, latte:m, caffè:m, tè:m, città:f, università:f, età:f, virtù:f, gioventù:f, sport:m, film:m, bar:m, jeans:m, yogurt:m, zaino:m, studente:m, studentessa:f, gnocco:m, psicologo:m, sciopero:m, spazio:m, scopo:m, scarpone:m, scoglio:m, stivale:m, studio:m, zucca:f, zebra:f, zoccolo:m, zuppa:f, gnomo:m, pneumatico:m, xilofono:m, yacht:m, pesce:m, creatura:f, lepre:f, piuma:f, luce:f, pelle:f, carne:f, posto:m, mutanda:f, maglietta:f, maglia:f, tuta:f, abito:m, macchia:f, giornata:f, faccia:f, nome:m, cuore:m, ponte:m, monte:m, gente:f, serpente:m, verme:m, arte:f, fame:f, sete:f, frase:f, mente:f, parete:f, fronte:f, colore:m, uovo:m, braccio:m, dito:m, labbro:m, osso:m, ala:f, arma:f, taxi:m, safari:m, bikini:m, alibi:m, meta:f, risata:f, sposa:f, sposo:m, salame:m';

/** Every noun the game knows the gender of, by lowercase word. */
export const NOUNS: Record<string, Gender> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender] = entry.split(':');
	const key = word?.toLowerCase();
	if (key && gender && !/\s/.test(key) && !NOUNS[key]) NOUNS[key] = gender as Gender;
}

/** A wand word without its gender: "cane:m" → "cane". */
export const bare = (entry: string) => entry.split(':')[0];
