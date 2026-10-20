// Filipino (Tagalog) word types for blanks: a hint for each and wand words.
// Wand words are in the plain dictionary form a player would type (malaki, aso, tumalon); the finished story adds the linker
// (malaking aso, asong malaki) and the case markers (ang/si…) around them, see ./index.ts. English (Taglish) words are welcome.
//
// kind: 'adjective' and 'number' take the linker na/-ng before the word they describe; 'noun' (common nouns, places too) takes the
// linker and the common-noun markers ang/ng/sa; 'name' (people) takes si/ni/kay; 'other' is left as typed.

export type Kind = 'adjective' | 'noun' | 'name' | 'number' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	/** Wand words. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const adjective = make('adjective');
const noun = make('noun');
const name = make('name');
const number = make('number');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	'pang-uri': adjective('Salitang naglalarawan: malaki, mabaho, malagkit.', 'malaki, maliit, mabaho, mabango, malagkit, mabalahibo, nakakatawa, nakakatakot, mahiyain, tamad, mataba, payat, makintab, basa, tuyo, malamig, mainit, luma, bago, mahiwaga, malambot, matigas, maingay, gutom, pagod, bilog, magulo, maganda, pangit, pogi, kakaiba, higante, matamis, maasim, maalat, makulit, malikot, masungit, mabait, antukin, madulas, kalbo, kulot, marumi, mabigat, mahaba, makapal, cute, cool, sosyal'),
	kulay: adjective('Isang kulay: pula, berde, lila.', 'pula, asul, berde, dilaw, rosas, lila, kahel, itim, puti, kayumanggi, abo, ginto, pilak, luntian, bughaw, pink'),
	damdamin: adjective('Nararamdaman ng isang tao: masaya, malungkot, nalilito.', 'masaya, malungkot, galit, takot, nalilito, nagseselos, nahihiya, kinakabahan, excited, nadismaya, inaantok, kinikilig, gutom, bored, naiinis, natutuwa, gulat, proud, nag-aalala, nanggigigil'),

	pangngalan: noun('Bagay na nakikita o nahahawakan: medyas, payong, tabo.', 'medyas, payong, sipilyo, keso, bisikleta, lobo, unan, baso, tinidor, sumbrero, upuan, susi, kutsara, takure, cellphone, salamin, itlog, mapa, sapatos, walis, kawali, bag, bola, tsinelas, sabon, libro, timba, kandila, banig, abaniko, tabo, kaldero, remote, electric fan, parol, balikbayan box'),
	hayop: noun('Isang hayop: elepante, kalabaw, tarsier.', 'elepante, unggoy, tigre, leon, baka, kabayo, baboy, pusa, aso, kambing, kalabaw, tarsier, buwaya, pagong, palaka, butiki, daga, kuneho, ahas, oso, penguin, balyena, dolphin, pugita, agila, manok, pato, kangaroo, giraffe, zebra, tuko'),
	'alagang hayop': noun('Hayop na inaalagaan sa bahay: aso, pusa, hamster.', 'aso, pusa, hamster, goldfish, loro, kuneho, pagong, manok, tuta, kuting, iguana, gagamba, tandang'),
	ibon: noun('Isang ibon: maya, kuwago, agila.', 'maya, loro, kuwago, agila, kalapati, uwak, manok, pato, gansa, tandang, pabo, ostrich, flamingo, haribon, tikling, kingfisher, penguin'),
	isda: noun('Isang isda: bangus, tilapia, pating.', 'bangus, tilapia, galunggong, tuna, pating, dilis, lapu-lapu, hito, dalag, tamban, salmon, butanding, igat'),
	insekto: noun('Maliit na insekto: lamok, langgam, paru-paro.', 'lamok, langaw, langgam, bubuyog, paru-paro, gagamba, ipis, tipaklong, alitaptap, kuliglig, salagubang, uod, tutubi, surot, salaginto'),
	'mahiwagang nilalang': noun('Nilalang mula sa alamat o kuwento: kapre, diwata, dragon.', 'kapre, tikbalang, diwata, duwende, sirena, dragon, unicorn, multo, bampira, zombie, higante, nuno sa punso, mangkukulam, robot, alien, sigbin, engkanto, tiyanak'),
	pagkain: noun('Isang pagkain: adobo, pansit, lumpia.', 'adobo, sinigang, lechon, pansit, lumpia, sisig, kare-kare, tinola, bistek, tapsilog, longganisa, spaghetti, fried chicken, siopao, siomai, kwek-kwek, kanin, lugaw, arroz caldo, inihaw na liempo, hotdog, burger, pizza, tuyo, daing, bulalo, pandesal, ensaladang talong'),
	matamis: noun('Isang matamis: halo-halo, leche flan, turon.', 'halo-halo, leche flan, turon, bibingka, puto, kutsinta, biko, ube halaya, polvoron, sorbetes, taho, ensaymada, buko pie, maja blanca, yema, pastillas, cake, tsokolate, kendi, sapin-sapin, palitaw, puto bumbong, banana cue'),
	inumin: noun('Isang inumin: kape, buko juice, sago\'t gulaman.', 'kape, tsokolate, gatas, buko juice, sago\'t gulaman, calamansi juice, softdrinks, tubig, salabat, iced tea, milk tea, tsaa, palamig, mango shake, taho'),
	prutas: noun('Isang prutas: mangga, saging, durian.', 'mangga, saging, durian, mansanas, dalandan, pakwan, ubas, strawberry, rambutan, lanzones, mangosteen, pinya, papaya, langka, abokado, kalamansi, chico, santol, bayabas, guyabano, niyog, atis, kaimito, buko'),
	gulay: noun('Isang gulay: talong, ampalaya, kalabasa.', 'kamatis, talong, kalabasa, ampalaya, sitaw, okra, kangkong, repolyo, petsay, patatas, karot, sibuyas, bawang, mais, pipino, malunggay, gabi, kamote, labanos, sayote'),
	trabaho: noun('Isang trabaho: doktor, guro, astronaut.', 'doktor, guro, bumbero, pulis, magsasaka, kusinero, astronaut, barbero, piloto, tsuper, kartero, programmer, salamangkero, payaso, detektib, beterinaryo, waiter, tindera, mangingisda, nars, karpintero, tubero, artista, barangay tanod, vlogger, kapitan ng barangay'),
	damit: noun('Isang isinusuot: barong, tsinelas, kapote.', 'barong, t-shirt, pantalon, medyas, sumbrero, jacket, palda, guwantes, bota, swimsuit, kurbata, pajama, kapote, tsinelas, terno, sando, shorts, daster, salakot, kamiseta, bestida'),
	'bahagi ng katawan': noun('Bahagi ng katawan: ilong, siko, tuhod.', 'ilong, siko, hinliliit, tuhod, tainga, baba, pusod, tiyan, dila, daliri, ulo, kilay, puwet, kili-kili, kamay, paa, buhok, ngipin, pisngi, balikat, noo, leeg, bigote'),
	instrumento: noun('Instrumentong pangmusika: gitara, tambol, ukulele.', 'gitara, biyolin, tambol, piyano, plawta, ukulele, kulintang, bandurya, harmonika, saxophone, trumpeta, tamborin, gong, akordiyon, kudyapi, xylophone, butiw'),
	materyales: noun('Pinanggagawa ng isang bagay: kahoy, plastik, ginto.', 'kahoy, plastik, ginto, salamin, lana, karton, bato, goma, tsokolate, papel, gulaman, bakal, katad, kawayan, abaka, pilak, tela, buhangin, putik, yelo'),
	panahon: noun('Lagay ng panahon: ulan, bagyo, ambon.', 'ulan, niyebe, araw, hamog, yelo, bagyo, kidlat, kulog, hangin, ambon, bahaghari, ipo-ipo, init, lamig, habagat, amihan'),
	sasakyan: noun('Isang sasakyan: jeepney, tricycle, kalesa.', 'jeepney, tricycle, kotse, bus, traktora, bisikleta, bangka, eroplano, tren, helicopter, submarine, rocket, motorsiklo, kalesa, pedicab, trak, barko, skateboard, kariton, kalabaw'),
	muwebles: noun('Isang muwebles: sopa, aparador, tumba-tumba.', 'sopa, silya, mesa, kama, aparador, tumba-tumba, duyan, papag, bangko, lamesita, kabinet, estante, upuang rattan'),
	laruan: noun('Isang laruan: trumpo, saranggola, yoyo.', 'teddy bear, bola, manika, saranggola, yoyo, puzzle, laruang kotse, baraha, robot, trumpo, holen, sipa, rubik\'s cube, slime, lobo, baril-barilan'),
	kasangkapan: noun('Isang kasangkapan: martilyo, lagari, itak.', 'martilyo, lagari, distornilyador, barena, plais, palakol, metro, pala, liyabe, itak, gunting, sandok, tabo, pako, walis tingting'),
	kuwarto: noun('Bahagi ng bahay: kusina, banyo, sala.', 'kusina, banyo, sala, kuwarto, bodega, attic, pasilyo, garahe, balkonahe, silong, kainan, dirty kitchen, terasa'),
	gusali: noun('Isang gusali: simbahan, parola, bahay kubo.', 'paaralan, simbahan, palasyo, parola, ospital, skyscraper, tore, museo, istadyum, istasyon, munisipyo, palengke, mall, bahay kubo, barangay hall, kastilyo, kapilya'),
	lugar: noun('Isang lugar: palengke, beach, sari-sari store.', 'silid-aklatan, supermarket, parke, beach, mall, buwan, gubat, sinehan, swimming pool, zoo, airport, panaderya, palengke, sari-sari store, karinderya, perya, plaza, bukid, Boracay, Palawan, Luneta, Intramuros, bundok, ilog, sementeryo, basketball court'),
	isport: noun('Isport o laro: basketball, sipa, patintero.', 'basketball, volleyball, boxing, badminton, chess, sipa, sepak takraw, swimming, arnis, billiards, bowling, patintero, luksong baka, tumbang preso, habulan, tagu-taguan, piko'),
	sakit: noun('Isang sakit: sinok, trangkaso, kabag.', 'sinok, trangkaso, ubo, sipon, lagnat, sakit ng tiyan, allergy, sakit ng ulo, sakit ng ngipin, pigsa, an-an, bulutong, kabag, pasma, LBM, kati-kati'),
	'kamag-anak': noun('Kapamilya: lola, tito, pinsan.', 'nanay, tatay, tito, tita, lola, lolo, pinsan, ate, kuya, bunso, ninong, ninang, inaanak, biyenan, pamangkin, apo, bayaw, hipag'),
	sayaw: noun('Isang sayaw: tinikling, cha-cha, budots.', 'tinikling, cha-cha, pandanggo sa ilaw, budots, otso-otso, macarena, itik-itik, maglalatik, singkil, breakdance, moonwalk, tango, ballet, zumba, hip-hop'),
	libangan: noun('Ginagawa sa libreng oras: pangingisda, karaoke, paghahalaman.', 'pangingisda, pangongolekta ng selyo, paglalaro ng video games, pagguguhit, paggagantsilyo, paghahalaman, pagluluto, karaoke, pagpapalipad ng saranggola, panonood ng K-drama, pagbe-bake, pagbibisikleta, pagsasayaw, pagkanta sa videoke'),
	lungsod: noun('Isang lungsod: Maynila, Cebu, Davao.', 'Maynila, Quezon City, Cebu, Davao, Baguio, Iloilo, Bacolod, Zamboanga, Vigan, Tagaytay, Makati, Cagayan de Oro, Tokyo, Paris, New York, Dubai'),
	bansa: noun('Isang bansa: Pilipinas, Japan, Brazil.', 'Pilipinas, Japan, Korea, Amerika, Canada, Australia, Saudi Arabia, Italya, Espanya, Brazil, Ehipto, Mexico, Singapore, Thailand'),

	pandiwa: other('Isang kilos (pawatas): tumalon, kumanta, sumayaw.', 'kumain, tumalon, sumayaw, kumanta, tumakbo, matulog, lumangoy, umakyat, sumigaw, bumulong, bumahin, humilik, umiyak, tumawa, lumipad, magbisikleta, gumapang, dumighay, humikab, tumahol, kumaway, dumulas, sumipol, pumalakpak, yumakap, magtago, umikot, mag-karaoke, maglaro, magluto, umutot, kumembot'),
	'pang-abay': other('Kung paano ginagawa: dahan-dahan, patago, pabulong.', 'dahan-dahan, mabilis, malakas, patago, palihim, pabulong, buong-tapang, padabog, patalon, pakanta, nakangiti, paatras, tuwang-tuwa, pasigaw, pagapang, paikot-ikot, may estilo'),

	pangalan: name('Isang pangalan: Juan, Maria, Jun-jun.', 'Juan, Maria, Pedro, Ana, Jose, Rosa, Miguel, Bea, Jun-jun, Nene, Inday, Dodong, Bebang, Totoy'),
	'pangalan ng lalaki': name('Pangalan ng lalaki: Juan, Pedro, Dodong.', 'Juan, Pedro, Jose, Miguel, Paolo, Mark, Carlo, Jun-jun, Dodong, Totoy, Bong, Rodel, Andoy, Kiko'),
	'pangalan ng babae': name('Pangalan ng babae: Maria, Inday, Bea.', 'Maria, Ana, Rosa, Bea, Liza, Nene, Inday, Tess, Marites, Bebang, Joy, Cherry, Lorna, Nena'),
	apelyido: name('Isang apelyido: dela Cruz, Santos, Reyes.', 'dela Cruz, Santos, Reyes, Garcia, Bautista, Mendoza, Ramos, Villanueva, Castillo, Fernandez, Navarro, Torres, Dimaculangan, Macaraeg'),
	superhero: name('Bayaning may kapangyarihan: Darna, Captain Barbell, Superman.', 'Darna, Captain Barbell, Lastikman, Panday, Pedro Penduko, Super Inggo, Volta, Superman, Batman, Spider-Man, Wonder Woman, Iron Man, Hulk'),
	'makasaysayang tao': name('Tao mula sa kasaysayan: Jose Rizal, Gabriela Silang, Lapu-Lapu.', 'Jose Rizal, Andres Bonifacio, Lapu-Lapu, Gabriela Silang, Apolinario Mabini, Tandang Sora, Juan Luna, Gregorio del Pilar, Emilio Jacinto, Napoleon, Cleopatra, Albert Einstein, Leonardo da Vinci'),
	'sikat na tao': name('Isang sikat na tao: Vice Ganda, Sarah Geronimo, Hidilyn Diaz.', 'Vice Ganda, Sarah Geronimo, Regine Velasquez, Lea Salonga, Hidilyn Diaz, Carlos Yulo, Catriona Gray, Pia Wurtzbach, Dingdong Dantes, Marian Rivera, Coco Martin, Taylor Swift, Bruno Mars'),

	numero: number('Isang numero: 7, 42, isang milyon.', '3, 7, 12, 42, 100, 1000, 365, 99, 17, tatlo, sampu, isang milyon, isang daan, dalawampu'),
	tunog: other('Isang tunog: boom, ngiyaw, tsug-tsug.', 'boom, ngiyaw, aw-aw, splash, blag, krak, kwak-kwak, tsug-tsug, wooosh, moo, tsk-tsk, hatsing, kaboom, tok-tok, kring-kring, prrrt, kokak'),
	padamdam: other('Isang isinisigaw: Naku!, Hala!, Aray!', 'Naku!, Ay!, Hala!, Aray!, Yehey!, Wow!, Grabe!, Ano ba \'yan!, Hay naku!, Sige!, Tulong!, Uy!, Lagot!, Charot!, Ay kabayo!, Sus!'),
	'nakakatawang salita': other('Nakakatawang salita, puwedeng imbento: chuva, eme, kalurkey.', 'chuva, eme, keme, charot, ek-ek, chenes, bonggacious, kalurkey, boing, tsuk-tsak, ching-chang, kembot'),
	'tagal ng oras': other('Gaano katagal: tatlong oras, kalahating segundo, isang daang taon.', 'tatlong oras, dalawang linggo, isang taon, limang minuto, isang libong taon, kalahating segundo, isang daang taon, dalawang araw, magdamag, buong maghapon'),
	'araw ng linggo': other('Araw ng linggo: Lunes, Biyernes.', 'Lunes, Martes, Miyerkoles, Huwebes, Biyernes, Sabado, Linggo'),
	buwan: other('Isang buwan: Enero, Disyembre.', 'Enero, Pebrero, Marso, Abril, Mayo, Hunyo, Hulyo, Agosto, Setyembre, Oktubre, Nobyembre, Disyembre'),
	planeta: other('Isang planeta: Mars, Jupiter, Pluto.', 'Merkuryo, Venus, Daigdig, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto'),
	pelikula: other('Isang pelikula: “Heneral Luna”, “Kita Kita”, “Frozen”.', '“Heneral Luna”, “Kita Kita”, “Himala”, “Ang Panday”, “Four Sisters and a Wedding”, “Frozen”, “Titanic”, “Harry Potter”, “Star Wars”, “Toy Story”, “Shrek”'),
	kanta: other('Isang kanta: “Bahay Kubo”, “Leron Leron Sinta”.', '“Bahay Kubo”, “Leron Leron Sinta”, “Paru-parong Bukid”, “Maligayang Bati”, “Ang Pasko ay Sumapit”, “Sitsiritsit”, “Ako ay may Lobo”, “Magtanim ay Di Biro”, “Anak”, “Tala”, “Jingle Bells”'),
	'palabas sa tv': other('Isang palabas sa TV: “Batibot”, “Encantadia”, “Goin\' Bulilit”.', '“Batibot”, “Encantadia”, “Goin\' Bulilit”, “Bubble Gang”, “Wansapanataym”, “24 Oras”, “TV Patrol”, “Pinoy Big Brother”, “Eat Bulaga”, “It\'s Showtime”, “Sesame Street”'),
	brand: other('Isang brand o kompanya: Jollibee, Lucky Me, Nike.', 'Jollibee, Mang Inasal, Lucky Me, Chippy, Milo, Selecta, Boy Bawang, Bench, Nike, Apple, Lego, Samsung'),
	asignatura: other('Asignatura sa paaralan: Matematika, Agham, MAPEH.', 'Matematika, Filipino, English, Agham, Araling Panlipunan, MAPEH, Kasaysayan, Musika, Sining, P.E., TLE, EsP'),
	titik: other('Isang titik: K, Ñ, Z.', 'A, B, K, Ñ, NG, Q, X, Z'),
	salita: other('Kahit anong salita.', 'saging, bigla, medyas, higante, chuva, bumahin, tsinelas, oo, kilig, pansit'),
};
