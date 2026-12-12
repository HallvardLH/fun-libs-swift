// Swedish word types for blanks: a hint for each and wand words in the form the blank asks for.
// Nouns are written "ord:genus:plural" (genus e for en-ord, t for ett-ord) in their singular indefinite form. The gender lets the
// finished story fix en/ett, den/det, min/mitt and the adjective endings around a blank, and the plural feeds blanks that ask for one.
import type { Category } from '../scandinavian';

const make = (kind: Category['kind']) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/** One verb per row: infinitive, present, preterite and supine (after "har"). */
const VERBS: [string, string, string, string][] = [
	['äta', 'äter', 'åt', 'ätit'],
	['hoppa', 'hoppar', 'hoppade', 'hoppat'],
	['dansa', 'dansar', 'dansade', 'dansat'],
	['sjunga', 'sjunger', 'sjöng', 'sjungit'],
	['springa', 'springer', 'sprang', 'sprungit'],
	['sova', 'sover', 'sov', 'sovit'],
	['simma', 'simmar', 'simmade', 'simmat'],
	['klättra', 'klättrar', 'klättrade', 'klättrat'],
	['skrika', 'skriker', 'skrek', 'skrikit'],
	['viska', 'viskar', 'viskade', 'viskat'],
	['nysa', 'nyser', 'nös', 'nyst'],
	['sparka', 'sparkar', 'sparkade', 'sparkat'],
	['kasta', 'kastar', 'kastade', 'kastat'],
	['snarka', 'snarkar', 'snarkade', 'snarkat'],
	['gråta', 'gråter', 'grät', 'gråtit'],
	['skratta', 'skrattar', 'skrattade', 'skrattat'],
	['flyga', 'flyger', 'flög', 'flugit'],
	['cykla', 'cyklar', 'cyklade', 'cyklat'],
	['krypa', 'kryper', 'kröp', 'krupit'],
	['rapa', 'rapar', 'rapade', 'rapat'],
	['plaska', 'plaskar', 'plaskade', 'plaskat'],
	['gäspa', 'gäspar', 'gäspade', 'gäspat'],
	['skälla', 'skäller', 'skällde', 'skällt'],
	['mumla', 'mumlar', 'mumlade', 'mumlat'],
	['vinka', 'vinkar', 'vinkade', 'vinkat'],
	['glida', 'glider', 'gled', 'glidit'],
	['vissla', 'visslar', 'visslade', 'visslat'],
	['applådera', 'applåderar', 'applåderade', 'applåderat'],
	['krama', 'kramar', 'kramade', 'kramat'],
	['kittla', 'kittlar', 'kittlade', 'kittlat'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Substantiv" → "substantiv"). */
export const CATEGORIES: Record<string, Category> = {
	adjektiv: adjective('Ett ord som beskriver något: stor, konstig, kladdig.', 'stor, liten, konstig, arg, söt, äcklig, god, läskig, vacker, sur, blyg, lat, snabb, långsam, kladdig, slemmig, fånig, jättestor, pytteliten, rolig, fantastisk, blöt, torr, varm, kall, gammal, ny, hemlig, magisk, smutsig, mjuk, hård, högljudd, hungrig, trött, stinkande, glittrande, rund, platt, rufsig, charmig, tråkig'),
	komparativ: other('Ett ord som jämför: större, snabbare, bättre.', 'större, mindre, konstigare, snabbare, långsammare, roligare, äldre, läskigare, sötare, värre, bättre'),
	superlativ: other('Ett ord på topp: störst, snabbast, konstigast.', 'störst, minst, konstigast, snabbast, långsammast, roligast, äldst, läskigast, sötast, värst, bäst'),
	färg: adjective('En färg: röd, grön, lila.', 'röd, blå, grön, gul, rosa, lila, orange, svart, vit, turkos, brun, grå'),
	känsla: adjective('Hur någon mår: glad, ledsen, förvirrad.', 'glad, ledsen, arg, rädd, förvirrad, stolt, svartsjuk, generad, nervös, förälskad, lycklig, besviken'),

	substantiv: noun('En sak man kan se eller ta på: strumpa, cykel, ägg.', 'strumpa:e:strumpor, paraply:t:paraplyer, tandborste:e:tandborstar, ost:e:ostar, cykel:e:cyklar, lampa:e:lampor, ballong:e:ballonger, kudde:e:kuddar, kopp:e:koppar, gaffel:e:gafflar, hatt:e:hattar, stol:e:stolar, nyckel:e:nycklar, sked:e:skedar, halsduk:e:halsdukar, tekanna:e:tekannor, telefon:e:telefoner, spegel:e:speglar, ägg:t:ägg, tavla:e:tavlor, fönster:t:fönster, karta:e:kartor, sko:e:skor, väckarklocka:e:väckarklockor, kvast:e:kvastar, stekpanna:e:stekpannor, ryggsäck:e:ryggsäckar, boll:e:bollar, kex:t:kex, korv:e:korvar, bok:e:böcker'),
	djur: noun('Ett djur: elefant, giraff, ekorre.', 'elefant:e:elefanter, ko:e:kor, häst:e:hästar, gris:e:grisar, katt:e:katter, hund:e:hundar, får:t:får, varg:e:vargar, isbjörn:e:isbjörnar, pingvin:e:pingviner, giraff:e:giraffer, krokodil:e:krokodiler, räv:e:rävar, ekorre:e:ekorrar, groda:e:grodor, flodhäst:e:flodhästar, val:e:valar, lama:e:lamor, sengångare:e:sengångare, kamel:e:kameler, apa:e:apor, delfin:e:delfiner, bläckfisk:e:bläckfiskar, sköldpadda:e:sköldpaddor, igelkott:e:igelkottar, hare:e:harar, lejon:t:lejon'),
	husdjur: noun('Ett djur hemma: hamster, kanin, guldfisk.', 'hamster:e:hamstrar, marsvin:t:marsvin, guldfisk:e:guldfiskar, undulat:e:undulater, kanin:e:kaniner, katt:e:katter, hund:e:hundar, sköldpadda:e:sköldpaddor'),
	fågel: noun('En fågel: mås, uggla, papegoja.', 'mås:e:måsar, kråka:e:kråkor, uggla:e:ugglor, papegoja:e:papegojor, pingvin:e:pingviner, sparv:e:sparvar, örn:e:örnar, struts:e:strutsar, flamingo:e:flamingor, höna:e:hönor, anka:e:ankor, duva:e:duvor'),
	fisk: noun('En fisk: lax, torsk, haj.', 'lax:e:laxar, torsk:e:torskar, makrill:e:makriller, haj:e:hajar, ål:e:ålar, sill:e:sillar'),
	insekt: noun('Ett litet kryp: mygga, myra, fjäril.', 'mygga:e:myggor, fluga:e:flugor, myra:e:myror, bi:t:bin, fjäril:e:fjärilar, spindel:e:spindlar, nyckelpiga:e:nyckelpigor, gräshoppa:e:gräshoppor, geting:e:getingar, kackerlacka:e:kackerlackor'),
	sagoväsen: noun('Ett väsen från sagor eller fantasin: drake, tomte, enhörning.', 'troll:t:troll, tomte:e:tomtar, drake:e:drakar, enhörning:e:enhörningar, spöke:t:spöken, vampyr:e:vampyrer, zombie:e:zombier, sjöjungfru:e:sjöjungfrur, varulv:e:varulvar, fe:e:feer, jätte:e:jättar, häxa:e:häxor, skelett:t:skelett'),
	mat: noun('Något att äta: köttbulle, pannkaka, kanelbulle.', 'taco:e:tacos, pizza:e:pizzor, köttbulle:e:köttbullar, korv:e:korvar, pannkaka:e:pannkakor, falukorv:e:falukorvar, kanelbulle:e:kanelbullar, hamburgare:e:hamburgare, sushi:e:sushi, soppa:e:soppor, sallad:e:sallader, smörgås:e:smörgåsar, fiskpinne:e:fiskpinnar, raggmunk:e:raggmunkar, lasagne:e:lasagner'),
	efterrätt: noun('Något sött efter maten: glass, tårta, våffla.', 'glass:e:glassar, pudding:e:puddingar, tårta:e:tårtor, chokladmousse:e:chokladmousser, våffla:e:våfflor, kladdkaka:e:kladdkakor, äppelpaj:e:äppelpajer, semla:e:semlor, kaka:e:kakor, gelé:e:geléer'),
	dryck: noun('Något att dricka: mjölk, saft, kakao.', 'mjölk:e:mjölk, läsk:e:läsker, kakao:e:kakaos, saft:e:safter, juice:e:juicer, kaffe:t:kaffen, te:t:ten, vatten:t:vatten, smoothie:e:smoothies, glögg:e:glöggar'),
	frukt: noun('En frukt eller ett bär: äpple, banan, jordgubbe.', 'äpple:t:äpplen, banan:e:bananer, apelsin:e:apelsiner, päron:t:päron, kiwi:e:kiwier, ananas:e:ananaser, jordgubbe:e:jordgubbar, plommon:t:plommon, druva:e:druvor, melon:e:meloner, citron:e:citroner, blåbär:t:blåbär, körsbär:t:körsbär'),
	grönsak: noun('En grönsak: morot, broccoli, lök.', 'morot:e:morötter, broccoli:e:broccolier, potatis:e:potatisar, lök:e:lökar, gurka:e:gurkor, tomat:e:tomater, kålrot:e:kålrötter, ärta:e:ärtor, majs:e:majs, paprika:e:paprikor, squash:e:squashar, purjolök:e:purjolökar'),
	yrke: noun('Ett jobb: läkare, lärare, astronaut.', 'läkare:e:läkare, lärare:e:lärare, brandman:e:brandmän, polis:e:poliser, bonde:e:bönder, rörmokare:e:rörmokare, astronaut:e:astronauter, frisör:e:frisörer, kock:e:kockar, pilot:e:piloter, tandläkare:e:tandläkare, busschaufför:e:busschaufförer, präst:e:präster, clown:e:clowner, bibliotekarie:e:bibliotekarier, veterinär:e:veterinärer, snickare:e:snickare'),
	klädesplagg: noun('Något man har på sig: tröja, mössa, slips.', 'tröja:e:tröjor, byxa:e:byxor, strumpa:e:strumpor, mössa:e:mössor, halsduk:e:halsdukar, jacka:e:jackor, klänning:e:klänningar, vante:e:vantar, stövel:e:stövlar, baddräkt:e:baddräkter, slips:e:slipsar, pyjamas:e:pyjamasar, regnrock:e:regnrockar, toffel:e:tofflor, kjol:e:kjolar'),
	kroppsdel: noun('En del av kroppen: näsa, armbåge, knä.', 'näsa:e:näsor, armbåge:e:armbågar, tå:e:tår, knä:t:knän, öra:t:öron, haka:e:hakor, navel:e:navlar, mage:e:magar, tunga:e:tungor, finger:t:fingrar, huvud:t:huvuden, ögonbryn:t:ögonbryn, fotled:e:fotleder, armhåla:e:armhålor, hand:e:händer, fot:e:fötter'),
	instrument: noun('Ett musikinstrument: gitarr, tuba, nyckelharpa.', 'gitarr:e:gitarrer, fiol:e:fioler, trumma:e:trummor, piano:t:pianon, flöjt:e:flöjter, tuba:e:tubor, triangel:e:trianglar, munspel:t:munspel, saxofon:e:saxofoner, trumpet:e:trumpeter, banjo:e:banjor, dragspel:t:dragspel, nyckelharpa:e:nyckelharpor'),
	material: noun('Vad något är gjort av: trä, plast, guld.', 'trä:t:trä, plast:e:plaster, guld:t:guld, glas:t:glas, ull:e:ull, kartong:e:kartonger, sten:e:stenar, gummi:t:gummin, choklad:e:choklader, papper:t:papper, slem:t:slem, metall:e:metaller, läder:t:läder'),
	väder: noun('Hur vädret är: regn, dimma, storm.', 'regn:t:regn, snö:e:snö, sol:e:solar, dimma:e:dimmor, hagel:t:hagel, storm:e:stormar, åska:e:åskor, vind:e:vindar, duggregn:t:duggregn, regnbåge:e:regnbågar, orkan:e:orkaner'),
	fordon: noun('Något man åker med: traktor, spårvagn, ubåt.', 'bil:e:bilar, buss:e:bussar, traktor:e:traktorer, cykel:e:cyklar, båt:e:båtar, flygplan:t:flygplan, tåg:t:tåg, helikopter:e:helikoptrar, ubåt:e:ubåtar, raket:e:raketer, spårvagn:e:spårvagnar, grävmaskin:e:grävmaskiner, moped:e:mopeder'),
	möbel: noun('En möbel: soffa, byrå, gungstol.', 'soffa:e:soffor, stol:e:stolar, bord:t:bord, säng:e:sängar, skåp:t:skåp, hylla:e:hyllor, byrå:e:byråer, fåtölj:e:fåtöljer, gungstol:e:gungstolar, skrivbord:t:skrivbord'),
	leksak: noun('Något att leka med: nalle, jojo, pussel.', 'nallebjörn:e:nallebjörnar, boll:e:bollar, docka:e:dockor, drake:e:drakar, jojo:e:jojor, pussel:t:pussel, leksaksbil:e:leksaksbilar, kortlek:e:kortlekar, robot:e:robotar, snurra:e:snurror'),
	verktyg: noun('Ett verktyg: hammare, såg, skruvmejsel.', 'hammare:e:hammare, såg:e:sågar, skruvmejsel:e:skruvmejslar, borrmaskin:e:borrmaskiner, tång:e:tänger, yxa:e:yxor, måttband:t:måttband, spade:e:spadar, skiftnyckel:e:skiftnycklar'),
	rum: noun('Ett rum i huset: kök, källare, vind.', 'kök:t:kök, badrum:t:badrum, vardagsrum:t:vardagsrum, sovrum:t:sovrum, källare:e:källare, vind:e:vindar, hall:e:hallar, garage:t:garage, tvättstuga:e:tvättstugor, förråd:t:förråd, balkong:e:balkonger'),
	byggnad: noun('En byggnad: slott, fyr, stuga.', 'skola:e:skolor, kyrka:e:kyrkor, slott:t:slott, stuga:e:stugor, fyr:e:fyrar, sjukhus:t:sjukhus, lada:e:lador, skyskrapa:e:skyskrapor, torn:t:torn, museum:t:museer, arena:e:arenor, station:e:stationer'),
	plats: noun('En plats: bibliotek, strand, simhall.', 'bibliotek:t:bibliotek, affär:e:affärer, park:e:parker, strand:e:stränder, köpcentrum:t:köpcentrum, måne:e:månar, skog:e:skogar, bio:e:biografer, simhall:e:simhallar, djurpark:e:djurparker, flygplats:e:flygplatser, bageri:t:bagerier, lekplats:e:lekplatser, fjäll:t:fjäll'),
	sport: noun('En sport eller ett spel: fotboll, schack, curling.', 'fotboll:e:fotbollar, handboll:e:handbollar, curling:e:curling, schack:t:schack, golf:e:golf, tennis:e:tennis, simning:e:simning, volleyboll:e:volleybollar, skidåkning:e:skidåkning, innebandy:e:innebandy, ishockey:e:ishockey'),
	sjukdom: noun('Något man kan bli sjuk av: hicka, förkylning, influensa.', 'hicka:e:hickor, förkylning:e:förkylningar, influensa:e:influensor, hosta:e:hostor, feber:e:febrar, magsjuka:e:magsjukor, allergi:e:allergier, huvudvärk:e:huvudvärkar'),
	släkting: noun('Någon i familjen: faster, morfar, kusin.', 'mamma:e:mammor, pappa:e:pappor, farbror:e:farbröder, faster:e:fastrar, mormor:e:mormödrar, morfar:e:morfäder, kusin:e:kusiner, bror:e:bröder, syster:e:systrar, gudmor:e:gudmödrar'),
	godis: noun('Något sött att tugga på: lakrits, tuggummi, polkagris.', 'tuggummi:t:tuggummin, choklad:e:choklader, lakrits:e:lakritser, karamell:e:karameller, klubba:e:klubbor, marshmallow:e:marshmallows, polkagris:e:polkagrisar, hallonbåt:e:hallonbåtar, salmiak:e:salmiak'),

	verb: other('Något man gör, som efter «att»: hoppa, sjunga, snarka.', verbs(0)),
	'verb i presens': other('Något någon gör nu: hoppar, sjunger, snarkar.', verbs(1)),
	'verb i preteritum': other('Något någon gjorde: hoppade, sjöng, snarkade.', verbs(2)),
	'verb i supinum': other('Något som redan har hänt, som efter «har»: hoppat, sjungit, snarkat.', verbs(3)),
	adverb: other('Hur något sker: fort, försiktigt, dramatiskt.', 'fort, långsamt, försiktigt, plötsligt, högt, tyst, lyckligt, dramatiskt, klumpigt, elegant, hemligt, stolt, nervöst, i full fart, baklänges'),

	namn: other('Ett namn: Anna, Erik, Fluffis.', 'Anna, Sofia, Erik, Emma, Oskar, Linnea, Hugo, Maja, Karl, Elsa, Kajsa, Fluffis'),
	pojknamn: other('Ett pojk- eller mansnamn: Erik, Oskar, Hugo.', 'Erik, Oskar, Hugo, Karl, Axel, Leo, Gustav, Viktor, Anton, Filip, Isak, Simon'),
	flicknamn: other('Ett flick- eller kvinnonamn: Anna, Maja, Elsa.', 'Anna, Sofia, Emma, Linnea, Maja, Elsa, Kajsa, Ida, Astrid, Alva, Wilma, Ebba'),
	efternamn: other('Ett efternamn: Andersson, Johansson, Lindqvist.', 'Andersson, Johansson, Karlsson, Nilsson, Eriksson, Larsson, Olsson, Persson, Svensson, Gustafsson, Pettersson, Lindqvist'),
	stad: other('En stad: Stockholm, Visby, Kiruna.', 'Stockholm, Göteborg, Malmö, Uppsala, Kiruna, Lund, Visby, Umeå, Luleå, Östersund, Paris, Tokyo, Örebro, Karlstad'),
	land: other('Ett land: Sverige, Japan, Brasilien.', 'Sverige, Norge, Danmark, Finland, Island, Japan, Brasilien, Egypten, Australien, Italien, Kanada, Mexiko'),
	tal: other('Ett tal: 7, 42, en miljon.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1 000 000'),
	ljud: other('Ett ljud: pang, mjau, plask.', 'pang, mjau, voff, plask, bom, knak, kvack, pip, svisch, mu, nam, atjo'),
	utrop: other('Något man ropar: Oj!, Hurra!, Usch!', 'Oj!, Aj!, Usch!, Wow!, Hurra!, Oops!, Jösses!, Fy!, Tjoho!, Puh!, Hoppsan!, Nämen!'),
	hittepåord: other('Ett tokigt ord, helst påhittat: flumpa, krumelur.', 'flumpa, tjosan, bumlimpa, snörpel, krumelur, fnissmos, tjafsa, gnolla'),
	superhjälte: other('En hjälte med superkrafter: Stålmannen, Spindelmannen, Hulken.', 'Stålmannen, Batman, Spindelmannen, Wonder Woman, Hulken, Iron Man, Kapten Amerika, Svarta änkan'),
	'historisk person': other('Någon från historien: Gustav Vasa, Kleopatra, Napoleon.', 'Gustav Vasa, Karl XII, Drottning Kristina, Albert Einstein, Alfred Nobel, Selma Lagerlöf, Leonardo da Vinci, Kleopatra, Napoleon, Astrid Lindgren'),
	'känd person': other('En känd person: Zlatan, Björn Borg, Loreen.', 'Zlatan Ibrahimović, Avicii, Greta Thunberg, Björn Borg, ABBA, Ingemar Stenmark, Loreen, Taylor Swift, Max Martin'),
	tidsperiod: other('Hur länge något varar: tre timmar, en halv sekund, en evighet.', 'tre timmar, två veckor, ett år, fem minuter, en evighet, en halv sekund, hundra år, två dagar'),
	veckodag: other('En dag i veckan: måndag, fredag.', 'måndag, tisdag, onsdag, torsdag, fredag, lördag, söndag'),
	månad: other('En månad: januari, juli.', 'januari, februari, mars, april, maj, juni, juli, augusti, september, oktober, november, december'),
	planet: other('En planet: Mars, Jupiter, Pluto.', 'Merkurius, Venus, Jorden, Mars, Jupiter, Saturnus, Uranus, Neptunus, Pluto'),
	film: other('En film: Pippi Långstrump, Frost, Titanic.', 'Pippi Långstrump, Ronja Rövardotter, Bamse, Frost, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Emil i Lönneberga'),
	låt: other('En låt: “Små grodorna”, “Dancing Queen”.', '“Små grodorna”, “Dancing Queen”, “Idas sommarvisa”, “Blinka lilla stjärna”, “Hej Pippi Långstrump”, “Lyckeliten”, “Waterloo”, “Ack Värmeland”'),
	'tv-serie': other('En tv-serie: Bolibompa, Fråga Lund, Rederiet.', 'Bolibompa, Fråga Lund, Rederiet, Allsång på Skansen, Gomorron Sverige, Melodifestivalen, Bonde söker fru, Bamse'),
	märke: other('Ett märke eller företag: IKEA, Volvo, Lego.', 'IKEA, H&M, Volvo, Spotify, Lego, Apple, Marabou, Absolut'),
	skolämne: other('Ett ämne i skolan: matte, gympa, slöjd.', 'matte, svenska, gymnastik, musik, naturkunskap, engelska, bild, historia, slöjd'),
	bokstav: other('En bokstav: Q, Å, Ö.', 'A, B, K, Q, X, Z, Å, Ä, Ö'),
	ord: other('Vilket ord som helst.', 'banan, plötsligt, strumpa, jättestor, flum, snuva, korv, ja'),
	dans: other('En dans: vals, hambo, schottis.', 'vals, polka, hambo, schottis, tango, breakdance, macarena, linedance, swing, gammaldans'),
	hobby: other('Något man gör på fritiden: stickning, fiske, gaming.', 'stickning, fiske, gaming, teckning, frimärkssamling, yoga, bakning, skateboard, paddling, fågelskådning'),
};

// Nouns that aren't wand words but are common enough to know the gender of. Words with a telling ending are guessed.
const MORE_NOUNS =
	'dag:e:dagar, år:t:år, vecka:e:veckor, natt:e:nätter, morgon:e:morgnar, kväll:e:kvällar, hus:t:hus, lägenhet:e:lägenheter, dörr:e:dörrar, vägg:e:väggar, tak:t:tak, golv:t:golv, trappa:e:trappor, trädgård:e:trädgårdar, träd:t:träd, blomma:e:blommor, gräs:t:gräs, berg:t:berg, sjö:e:sjöar, hav:t:hav, älv:e:älvar, väg:e:vägar, by:e:byar, man:e:män, kvinna:e:kvinnor, barn:t:barn, pojke:e:pojkar, flicka:e:flickor, vän:e:vänner, kung:e:kungar, drottning:e:drottningar, prinsessa:e:prinsessor, prins:e:prinsar, riddare:e:riddare, pirat:e:pirater, skatt:e:skatter, ö:e:öar, grotta:e:grottor, skepp:t:skepp, kapten:e:kaptener, besättning:e:besättningar, historia:e:historier, saga:e:sagor, låt:e:låtar, fest:e:fester, present:e:presenter, ljus:t:ljus, önskan:e:önskningar, överraskning:e:överraskningar, hemlighet:e:hemligheter, spel:t:spel, lag:t:lag, mål:t:mål, spelare:e:spelare, domare:e:domare, tränare:e:tränare, publik:e:publiker, dator:e:datorer, skärm:e:skärmar, tangentbord:t:tangentbord, mus:e:möss, mobil:e:mobiler, foto:t:foton, video:e:videor, tidning:e:tidningar, kontor:t:kontor, chef:e:chefer, möte:t:möten, kaffemaskin:e:kaffemaskiner, tält:t:tält, sovsäck:e:sovsäckar, eld:e:eldar, ficklampa:e:ficklampor, väska:e:väskor, biljett:e:biljetter, hotell:t:hotell, rum:t:rum, tallrik:e:tallrikar, glas:t:glas, kniv:e:knivar, kastrull:e:kastruller, spis:e:spisar, ugn:e:ugnar, kylskåp:t:kylskåp, recept:t:recept, förkläde:t:förkläden, deg:e:degar, socker:t:socker, salt:t:salt, mjöl:t:mjöl, smör:t:smör, bröd:t:bröd, ris:t:ris, namn:t:namn, ord:t:ord, fråga:e:frågor, svar:t:svar, prov:t:prov, klass:e:klasser, fröken:e:fröknar, elev:e:elever, skrivbok:e:skrivböcker, rast:e:raster, läxa:e:läxor, dröm:e:drömmar, stjärna:e:stjärnor, moln:t:moln, himmel:e:himlar, jord:e:jordar, is:e:isar, sand:e:sandar, våg:e:vågor, bur:e:burar, svans:e:svansar, tass:e:tassar, skål:e:skålar, mat:e:mat, spöke:t:spöken, krona:e:kronor, besök:t:besök, gäst:e:gäster, servitör:e:servitörer, restaurang:e:restauranger, meny:e:menyer, nota:e:notor, dricks:e:dricks, flytt:e:flyttar, kartong:e:kartonger, granne:e:grannar, brevbärare:e:brevbärare, kappa:e:kappor, skjorta:e:skjortor, ring:e:ringar, klocka:e:klockor, nyår:t:nyår, jul:e:jular, gran:e:granar, julgran:e:julgranar, leende:t:leenden, blick:e:blickar, röst:e:röster, rädsla:e:rädslor, glädje:e:glädjer, kärlek:e:kärlekar, idé:e:idéer, plan:e:planer, fel:t:fel, skämt:t:skämt, magi:e:magier, äventyr:t:äventyr, resa:e:resor, semester:e:semestrar, slut:t:slut, början:e:begynnelser, torg:t:torg, butik:e:butiker, bank:e:banker, post:e:poster, skylt:e:skyltar, bageri:t:bagerier, mormor:e:mormödrar, farmor:e:farmödrar, farfar:e:farfäder, kompis:e:kompisar, kamrat:e:kamrater, bebis:e:bebisar, tomte:e:tomtar, vinter:e:vintrar, sommar:e:somrar, vår:e:vårar, höst:e:höstar, päls:e:pälsar, kyckling:e:kycklingar, tårta:e:tårtor, lekplats:e:lekplatser, kärra:e:kärror, trampolin:e:trampoliner, sandlåda:e:sandlådor';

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
