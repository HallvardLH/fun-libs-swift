// Swahili word types for blanks: a hint for each and wand words in the form the game expects. Nouns are typed as they are (singular,
// or plural for a plural blank); the game reads their noun class to make the words around them agree. `animate` types (animals, people,
// names) take the class 1/2 agreement of people whatever their form: "mbwa mkubwa", "kiboko wangu". Adjectives are typed in any form
// ("kubwa", "nzuri", "mrefu"); the game gives the variable ones the prefix of the noun they describe.

export type Kind = 'noun' | 'adjective' | 'verb' | 'number' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	kind: Kind;
	animate?: boolean;
	words: string[];
}

const make =
	(kind: Kind, animate = false) =>
	(hint: string, words: string): Category => ({ hint, kind, animate, words: words.split(/,\s*(?![^“]*”)/) });
// (Commas inside “” belong to a title.)
const noun = make('noun');
const being = make('noun', true);
const adjective = make('adjective');
const other = make('other');

/** Keys are lowercase, as written in a story's blanks. */
export const CATEGORIES: Record<string, Category> = {
	kivumishi: adjective(
		'Neno linaloeleza kitu: kubwa, tamu, ya ajabu.',
		'kubwa, ndogo, nzuri, mbaya, ndefu, fupi, nene, nyembamba, nzito, nyepesi, tamu, chungu, kali, mpya, kongwe, chafu, kavu, mbichi, mbovu, ngumu, laini, safi, ghali, hodari, maridadi, hatari, nono, mvivu, ya ajabu, ya kuchekesha, ya kutisha, ya kunata, ya kifahari, ya kuchosha, ya kung’aa, yenye harufu mbaya, yenye nywele nyingi, yenye aibu',
	),
	rangi: adjective('Rangi: nyekundu, kijani, zambarau.', 'nyekundu, nyeupe, nyeusi, kijani, bluu, njano, zambarau, waridi, kahawia, kijivu, dhahabu, fedha, rangi ya chungwa'),
	hisia: noun('Hisia: furaha, hasira, wasiwasi.', 'furaha, huzuni, hasira, hofu, wasiwasi, aibu, mshangao, wivu, upweke, fahari, uchovu, msisimko, matumaini, raha, shauku, kiburi, njaa, usingizi'),

	nomino: noun(
		'Kitu unachoweza kuona au kugusa: soksi, mwavuli, yai.',
		'soksi, mwavuli, yai, kijiko, sufuria, simu, kikombe, kofia, kiti, ufunguo, kalamu, redio, kitabu, mpira, saa, kioo, ndoo, sanduku, begi, mswaki, chupa, kibuyu, taa, kikapu, sabuni, tochi, kibiriti, godoro, blanketi, chandarua, kiatu, mkoba, shanga, kitana, bakuli, mwiko, ndizi, kanga',
	),
	mnyama: being(
		'Mnyama: simba, twiga, kiboko.',
		'simba, twiga, tembo, kiboko, pundamilia, nyani, chui, fisi, kifaru, mamba, ngamia, nyati, swala, duma, sokwe, sungura, kobe, nyoka, punda, ng’ombe, mbuzi, kondoo, paka, mbwa, kuku, bata, panya, kinyonga, pweza, nyumbu, ngiri, pengwini, kangaruu',
	),
	'mnyama kipenzi': being('Mnyama anayefugwa nyumbani: paka, sungura, kasuku.', 'paka, mbwa, sungura, kasuku, kuku, kobe, bata, njiwa, samaki wa dhahabu, mbuzi, panya, kondoo'),
	ndege: being('Ndege: kasuku, mbuni, tausi.', 'kasuku, kuku, bata, njiwa, tai, mbuni, korongo, kunguru, bundi, heroe, tausi, jogoo, mwewe, kware, shomoro, chiriku'),
	samaki: being('Samaki au kiumbe wa baharini: papa, pweza, sangara.', 'papa, pweza, ngisi, dagaa, sato, sangara, nguva, kambare, jodari, pomboo, nyangumi, kaa, kamba, chewa, samaki wa dhahabu'),
	mdudu: being('Mdudu: mbu, nyuki, kipepeo.', 'mbu, nzi, siafu, nyuki, kipepeo, buibui, mende, panzi, kimulimuli, kerengende, kunguni, nge, konokono, mchwa, jongoo, nondo'),
	'kiumbe cha ajabu': being(
		'Kiumbe cha hadithi au cha kubuni: zimwi, joka, mzuka.',
		'zimwi, joka, mzuka, roboti, dinosaria, nguva, kibwengo, mgeni kutoka anga za juu, zombi, farasi mwenye pembe moja, dude, mtu wa theluji',
	),
	chakula: noun(
		'Chakula: ugali, chapati, pilau.',
		'ugali, chapati, pilau, wali, maharagwe, sukuma wiki, maandazi, sambusa, nyama choma, mishkaki, mkate, viazi, mahindi, muhogo, biriani, kachumbari, mchuzi, supu, uji, mayai, githeri, matoke, chipsi, wali wa nazi, mkate wa sinia, samaki wa kukaanga, kuku wa kupaka',
	),
	tamutamu: noun('Kitu kitamu: keki, kashata, aiskrimu.', 'keki, aiskrimu, chokoleti, peremende, pipi, kashata, halua, maandazi, biskuti, bisi, kaimati, tende, asali, mabuyu, visheti, jeli'),
	kinywaji: noun('Kinywaji: chai, madafu, juisi ya embe.', 'chai, kahawa, maziwa, juisi ya embe, soda, maji, madafu, uji, maziwa lala, sharubati, chai ya tangawizi, kakao, juisi ya miwa, maji ya ndimu'),
	tunda: noun('Tunda: embe, nanasi, papai.', 'embe, ndizi, nanasi, papai, tikiti maji, chungwa, parachichi, fenesi, pera, limau, zabibu, nazi, tufaha, stafeli, dafu, komamanga, ukwaju'),
	mboga: noun('Mboga: sukuma wiki, nyanya, kitunguu.', 'sukuma wiki, mchicha, kabichi, karoti, nyanya, kitunguu, viazi, mbilingani, bamia, pilipili, boga, tango, maharagwe, njegere, kunde, uyoga'),
	kazi: being(
		'Kazi ya mtu: mwalimu, daktari, mpishi.',
		'mwalimu, daktari, mpishi, dereva, fundi, mkulima, polisi, askari, rubani, mchezaji wa mpira, mwimbaji, mvuvi, muuguzi, mhudumu, kinyozi, seremala, fundi cherehani, mwanaanga, mchoraji, mwanasayansi, mlinzi, mchekeshaji, dereva wa bodaboda, mpiga picha, mwanamuziki, mtangazaji',
	),
	nguo: noun(
		'Nguo: shati, kanga, kandambili.',
		'shati, suruali, kofia, kanga, kitenge, kikoi, soksi, kiatu, sweta, gauni, koti, sketi, tai, pajama, kanzu, buibui, shuka, kandambili, raba, skafu, mkanda, suti',
	),
	'sehemu ya mwili': noun('Sehemu ya mwili: pua, kiwiko, kitovu.', 'pua, mkono, mguu, kichwa, sikio, jicho, jino, tumbo, goti, kidole, kitovu, ulimi, shingo, bega, kiwiko, nywele, kisigino, mdomo, kidevu, kwapa'),
	'ala ya muziki': noun('Ala ya muziki: ngoma, gitaa, filimbi.', 'ngoma, gitaa, filimbi, kinanda, zeze, marimba, tarumbeta, fidla, kayamba, piano, saksafoni, zumari, kengele'),
	malighafi: noun('Kitu ambacho vitu hutengenezwa kwacho: mbao, plastiki, dhahabu.', 'mbao, plastiki, dhahabu, kioo, pamba, karatasi, chuma, mpira, udongo, sufu, ngozi, fedha, shaba, mawe, jibini, chokoleti, mchanga, makuti, unga'),
	'hali ya hewa': noun('Hali ya hewa: mvua, upepo, ukungu.', 'mvua, jua, upepo, radi, ukungu, theluji, joto, baridi, kimbunga, mawingu, mvua ya mawe, upinde wa mvua, umeme, dhoruba, mafuriko'),
	usafiri: noun('Usafiri: matatu, bajaji, jahazi.', 'matatu, daladala, bajaji, bodaboda, baiskeli, gari, basi, treni, ndege, meli, mashua, jahazi, pikipiki, lori, trekta, roketi, helikopta, ngalawa, tuktuk, garimoshi'),
	fanicha: noun('Fanicha: kiti, meza, kabati.', 'kiti, meza, kitanda, kabati, sofa, kochi, rafu, stuli, mkeka, kigoda, dawati, kiti cha kubembea, jokofu, taa'),
	kichezeo: noun('Kitu cha kuchezea: mpira, mwanasesere, tiara.', 'mpira, mwanasesere, tiara, gari la kuchezea, bembea, roboti, bao, karata, ndege ya karatasi, puto, gololi, kamba ya kuruka, dadu, kinyago, filimbi'),
	kifaa: noun('Kifaa: nyundo, jembe, mkasi.', 'nyundo, msumeno, bisibisi, jembe, panga, shoka, koleo, sindano, kamba, ndoo, ufunguo, mkasi, tochi, spana, randa, tepu, kijiko, sufuria, mwiko'),
	chumba: noun('Sehemu ya nyumba: jiko, sebule, roshani.', 'jiko, sebule, chumba cha kulala, bafu, choo, stoo, roshani, ukumbi, dari, gereji, ofisi, varanda'),
	jengo: noun('Jengo: shule, hoteli, mnara.', 'shule, hospitali, ngome, mnara, duka, hoteli, benki, nyumba, kibanda, ikulu, jumba la makumbusho, uwanja wa ndege, maktaba, soko, kituo cha polisi, posta, kiwanda'),
	mahali: noun('Mahali: soko, ufukwe, mbuga.', 'soko, shule, ufukwe, mbuga, mlima, msitu, kijiji, mji, uwanja, hospitali, duka, maktaba, shamba, jiko, kisiwa, ziwa, mto, bahari, harusi, sinema, darasa, jangwa, pango, Zanzibar, Mombasa, Arusha, Lamu'),
	mchezo: noun(
		'Mchezo: mpira wa miguu, bao, riadha.',
		'mpira wa miguu, mpira wa kikapu, riadha, ngumi, kuogelea, bao, sataranji, kriketi, mpira wa wavu, tenisi, mbio, kuruka kamba, karate, mieleka, kuendesha baiskeli, kandanda, karata',
	),
	ugonjwa: noun('Kitu kinachokufanya uugue: mafua, kikohozi, kwikwi.', 'mafua, kikohozi, homa, kwikwi, maumivu ya tumbo, malaria, tetekuwanga, mzio, kizunguzungu, chafya, maumivu ya jino, upele, surua'),
	ndugu: being('Mtu wa familia: bibi, mjomba, shangazi.', 'bibi, babu, mama, baba, shangazi, mjomba, binamu, dada, kaka, mama mdogo, baba mkubwa, mpwa, mjukuu, kitukuu, shemeji, wifi'),

	kitenzi: make('verb')(
		'Kitendo (kwa ku-): kucheza, kuimba, kukoroma.',
		'kucheza, kuimba, kucheka, kulala, kukimbia, kuruka, kucheza dansi, kupika, kula, kunywa, kuogelea, kupiga kelele, kukoroma, kupiga chafya, kunong’ona, kulia, kupanda mti, kuendesha baiskeli, kupiga mluzi, kuchora, kusoma, kuandika, kurukaruka, kutambaa, kupiga makofi, kukumbatia, kubembea, kuchezesha nyonga, kutetemeka',
	),
	kielezi: other(
		'Jinsi kitu kinavyofanywa: polepole, ghafla, kwa furaha.',
		'polepole, haraka, ghafla, kwa furaha, kwa sauti kubwa, kimya kimya, kwa uangalifu, kwa hasira, kwa aibu, kwa madaha, kinyumenyume, mara moja, kwa siri, taratibu, kwa nguvu zote, kwa kurukaruka',
	),

	jina: being('Jina: Juma, Amina, Baraka.', 'Juma, Amina, Baraka, Neema, Zawadi, Hamisi, Wanjiru, Otieno, Rehema, Fatuma, Kamau, Akinyi, Mwajuma, Salim, Imani, Bahati'),
	'jina la mvulana': being('Jina la mvulana au mwanamume: Juma, Baraka, Otieno.', 'Juma, Baraka, Hamisi, Otieno, Kamau, Salim, Musa, Omari, Kipchoge, Daudi, Rashidi, Mwangi'),
	'jina la msichana': being('Jina la msichana au mwanamke: Amina, Neema, Wanjiru.', 'Amina, Neema, Zawadi, Wanjiru, Rehema, Fatuma, Akinyi, Mwajuma, Halima, Esther, Subira, Nyokabi'),
	'jina la ukoo': being('Jina la ukoo: Mwangi, Otieno, Kimaro.', 'Mwangi, Otieno, Kariuki, Mohamed, Kimaro, Njoroge, Mrema, Odhiambo, Wambura, Massawe, Hassan, Shirima'),
	mji: noun('Mji: Nairobi, Mombasa, Dar es Salaam.', 'Nairobi, Mombasa, Dar es Salaam, Arusha, Kisumu, Zanzibar, Dodoma, Nakuru, Mwanza, Tanga, Eldoret, Moshi, Lamu, Bagamoyo, Paris, London'),
	nchi: noun('Nchi: Kenya, Tanzania, Japani.', 'Kenya, Tanzania, Uganda, Rwanda, Burundi, Misri, Japani, Brazili, Ufaransa, Uchina, Marekani, India, Afrika Kusini, Somalia, Ghana, Nigeria'),
	namba: make('number')('Namba: 3, 12, mia moja.', '2, 3, 5, 7, 10, 12, 42, 100, 1000, 365, 99, mbili, tatu, tano, kumi, ishirini, mia moja, elfu moja, milioni'),
	sauti: other('Sauti: chubwi, kokoriko, ngo ngo ngo.', 'chubwi, pu, ngo ngo ngo, kokoriko, mbee, nyau, bwaa, tii, puu, krrr, bam, chururu, paa, hoho, vuuu'),
	mshangao: other('Unachopiga kelele ukishangaa: Lo!, Ala!, Masalale!', 'Lo!, Ala!, Masalale!, Haya!, Kumbe!, Mama yangu!, Hongera!, Aisee!, Wee!, Ayayaya!, Hatari!, Yalaa!, Ebu!, Mbona!, Hodi!'),
	'neno la kuchekesha': other('Neno la kuchekesha, hata la kubuni: bambalaa, patapata.', 'bambalaa, chapapa, bururu, kikiriki, patapata, shaghalabaghala, tingitingi, zigizaga, bwagabwaga, fyatu, makorokocho, pilipili'),
	shujaa: being('Shujaa mwenye nguvu za ajabu: Superman, Black Panther, Spider-Man.', 'Superman, Batman, Spider-Man, Black Panther, Wonder Woman, Hulk, Iron Man, Kapteni Amerika, Shuri, Storm'),
	'mtu wa kihistoria': being(
		'Mtu wa kihistoria: Mwalimu Nyerere, Wangari Maathai, Kleopatra.',
		'Mwalimu Nyerere, Jomo Kenyatta, Wangari Maathai, Bibi Titi Mohammed, Chifu Mkwawa, Dedan Kimathi, Nelson Mandela, Kleopatra, Albert Einstein, Shaka Zulu, Mekatilili wa Menza',
	),
	'mtu maarufu': being('Mtu maarufu: Diamond Platnumz, Eliud Kipchoge, Lupita Nyong’o.', 'Diamond Platnumz, Eliud Kipchoge, Lupita Nyong’o, Ali Kiba, Mbwana Samatta, Zuchu, Faith Kipyegon, Victor Wanyama, Nandy, Otile Brown, Taylor Swift'),
	muda: other('Muda gani: dakika tano, siku tatu, miaka mia.', 'dakika tano, saa mbili, siku tatu, wiki moja, mwaka mzima, sekunde kumi, miaka mia, usiku mzima, nusu saa, karne moja, siku arobaini'),
	'siku ya wiki': other('Siku ya wiki: Jumatatu, Ijumaa.', 'Jumatatu, Jumanne, Jumatano, Alhamisi, Ijumaa, Jumamosi, Jumapili'),
	mwezi: other('Mwezi wa mwaka: Januari, Agosti.', 'Januari, Februari, Machi, Aprili, Mei, Juni, Julai, Agosti, Septemba, Oktoba, Novemba, Desemba'),
	sayari: noun('Sayari: Mirihi, Zohali, Dunia.', 'Zebaki, Zuhura, Dunia, Mirihi, Mshtarii, Zohali, Uranasi, Neptuni, Pluto'),
	filamu: other('Filamu: “Mfalme Simba”, “Black Panther”, “Titanic”.', '“Mfalme Simba”, “Black Panther”, “Titanic”, “Frozen”, “Nairobi Half Life”, “Harry Potter”, “Spider-Man”, “Shrek”, “Vita vya Nyota”'),
	wimbo: other('Wimbo: “Jambo Bwana”, “Malaika”.', '“Jambo Bwana”, “Malaika”, “Hakuna Matata”, “Sura Yako”, “Waka Waka”, “Happy Birthday”, “Nakupenda”, “Tunakutakia Heri”'),
	'kipindi cha tv': other('Kipindi cha TV: “Ubongo Kids”, “Akili and Me”, taarifa ya habari.', '“Ubongo Kids”, “Akili and Me”, “Papa Shirandula”, “Machachari”, taarifa ya habari, utabiri wa hali ya hewa, “Tom na Jerry”, “Vioja Mahakamani”'),
	chapa: other('Chapa au kampuni: M-Pesa, Azam, Bata.', 'M-Pesa, Safaricom, Azam, Bata, Blue Band, Kimbo, Royco, Coca-Cola, Toyota, Samsung, Lego'),
	somo: other('Somo la shule: hisabati, Kiswahili, jiografia.', 'hisabati, Kiswahili, Kiingereza, sayansi, jiografia, historia, michezo, muziki, sanaa, biolojia, kemia, fizikia, kilimo'),
	herufi: other('Herufi: A, J, Z.', 'A, B, J, K, M, Q, X, Z'),
	neno: other('Neno lolote.', 'ndizi, ghafla, soksi, kubwa, pu, chapati, ndiyo, bambalaa'),
	densi: noun('Densi: chakacha, lingala, kiduku.', 'chakacha, lingala, rhumba, mdundiko, sindimba, ndombolo, kiduku, lipala, mduara, waltz, breakdance, macarena'),
	hobi: other('Unachopenda kufanya wakati wa mapumziko: kuvua samaki, kuchora, kucheza bao.', 'kusoma vitabu, kuogelea, kuchora, kupika, kucheza bao, kuimba, kucheza mpira, kuvua samaki, kupanda milima, kucheza karata, kulima bustani, kusuka nywele, kucheza michezo ya video'),
};

/** Nouns whose class the prefix doesn't show, or shows wrongly: "gari" (5, "gari langu"), "chai" (9), "matatu" (9), "chakula" (7). */
export const CLASSES: Record<string, number> = {
	...Object.fromEntries(
		(
			'yai, gari, basi, lori, jahazi, garimoshi, embe, nanasi, papai, tikiti, chungwa, parachichi, fenesi, pera, limau, tufaha, dafu, komamanga, boga, tango, shati, koti, sikio, ' +
			'tumbo, goti, bega, kwapa, kabati, dawati, jokofu, bao, jembe, panga, shoka, koleo, duka, soko, shamba, ziwa, darasa, jangwa, pango, jumba, jua, joto, sanduku, godoro, ' +
			'wazo, wingu, ua, jani, gunia, dirisha, jambo, swali, neno, jibu, somo, jengo, kanisa, tunda, bomba, joka, zimwi, dude, puto'
		)
			.split(', ')
			.map((w) => [w, 5]),
	),
	...Object.fromEntries('chakula, chumba, choo, chuma, chombo, cheti, chama, chuo, chandarua, chanzo, cheo'.split(', ').map((w) => [w, 7])),
	...Object.fromEntries('matatu, mashine, maktaba, malaria, marimba, mashua, maski, muziki, jibini, jiografia, wiki, waya, chupa, chai'.split(', ').map((w) => [w, 9])),
	kurasa: 10,
	mbao: 10,
	nywele: 10,
	mbio: 10,
	funguo: 10,
	kuta: 10,
	nyimbo: 10,
	mahali: 16,
};

/** Plurals the prefix rules don't give: "jiwe" → "mawe", "daktari" → "madaktari", "uwanja" → "viwanja". */
export const PLURALS: Record<string, string> = {
	jiwe: 'mawe',
	jicho: 'macho',
	jino: 'meno',
	uso: 'nyuso',
	uzi: 'nyuzi',
	uwanja: 'viwanja',
	ugonjwa: 'magonjwa',
	mvuvi: 'wavuvi',
	mvulana: 'wavulana',
	daktari: 'madaktari',
	dereva: 'madereva',
	fundi: 'mafundi',
	rubani: 'marubani',
	seremala: 'maseremala',
	rafiki: 'marafiki',
	mwewe: 'mwewe',
	mchwa: 'mchwa',
	mjusi: 'mijusi',
	mzuka: 'mizuka',
	joka: 'majoka',
	zimwi: 'mazimwi',
	dude: 'madude',
	mwizi: 'wezi',
};

/** Nouns with no plural of their own, which stay as they are for a plural blank: "ugali", "upepo". */
export const NO_PLURAL = new Set('ugali, uji, wali, unga, upepo, ukungu, udongo, uyoga, umeme, upele, usingizi, uchovu, upweke, wivu, wasiwasi, mchanga, mchele, mchicha'.split(', '));

/** People written in a story (not blanks) that take class 1/2 agreement: "mama mzuri", "watoto wadogo". */
export const PEOPLE = 'mtu, mtoto, mwanamke, mwanamume, mwanaume, mvulana, msichana, rafiki, mgeni, jirani, mzee, bwana, mfalme, malkia, binti, mwana, kijana, mwanafunzi, mke, mume, bi harusi, bwana harusi'.split(', ');
