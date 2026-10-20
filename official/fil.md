# Mga opisyal na kuwento ng Fun Libs sa Filipino

Bawat kuwento ay nagsisimula sa "## Pamagat" (bago) o "## [id] Pamagat" (ina-update ang row na iyon), sunod ang linyang "tags:" (mga tema ng
app, sa Ingles, at kung kailangan ay "; pambata"), sunod ang teksto ng kuwento na may mga patlang gaya sa editor: (Pang-uri), (Pangalan 1).
Gumawa ng SQL gamit ang `node scripts/official-sql.mjs out.sql fil`. Ang mga patlang ay dapat uri ng salitang kilala ng laro
(src/game/fil/words.ts); sinusuri ito ng test na src/game/__tests__/official.test.ts.

Mga tuntunin sa pagsulat (sinusulat ng manlalaro ang salita sa payak na anyo, at inaayos ng laro ang mga salita sa paligid nito):
- Pang-angkop: sa pagitan ng patlang na naglalarawan at ng pangngalan, isulat ang mahabang "na" na may espasyo: "(Pang-uri) na (Hayop)",
  "(Hayop) na (Pang-uri)", "(Kulay) na damit", "(Numero) na piso". Ginagawa itong -ng ng laro pagkatapos ng patinig ("malaking aso", "asong
  malaki", "tatlong piso"), -g pagkatapos ng -n ("luntiang damo"), at iniiwang "na" pagkatapos ng ibang katinig ("bilog na mata"), ng salitang
  Ingles ("cute na aso") at ng numerong digit ("100 piso"). Huwag kailanman idikit ang -ng sa patlang.
- Kapag sinulat mo mismo ang salita bago ang patlang, ikaw ang maglagay ng tamang pang-angkop: "malaking (Hayop)", "bahay na (Pang-uri)",
  "gustong (Pandiwa)".
- Ang "na" kasunod mismo ng patlang na pang-uri, kulay, damdamin, pangngalan o numero ay laging pang-angkop. Huwag maglagay ng "na" (already)
  doon; iba ang ayos ng pangungusap ("Tulog na ang (Hayop).").
- Pantukoy: "ang/ng/sa" bago ang patlang na pangngalan, lugar, lungsod, bansa o kamag-anak ("ang (Hayop)", "sa (Lugar)", "ng (Pagkain)");
  "si/ni/kay" bago ang patlang na tao: (Pangalan), (Pangalan ng lalaki), (Pangalan ng babae), (Apelyido), (Superhero), (Makasaysayang tao),
  (Sikat na tao). Inaayos ng laro ang mali at ginagawang sina/nina/kina kapag dalawang pangalan ang sagot.
- Maramihan: isulat ang "mga" bago ang patlang: "ang mga (Hayop)". Huwag gumamit ng "mga" pagkatapos ng numero.
- (Pandiwa) ay pawatas na aktor-pokus (tumalon, kumanta, maglaro). Gamitin lang ito kung saan bagay ang pawatas: "gustong (Pandiwa)",
  "ayaw (Pandiwa)", "nagsimulang (Pandiwa)", "kailangang (Pandiwa)", "marunong (Pandiwa)", "para (Pandiwa)", "bago (Pandiwa)",
  "Huwag kang (Pandiwa)!". Hindi bilang pangunahing pandiwang may aspekto ("(Pandiwa) siya kahapon", "biglang (Pandiwa)").
- (Pang-abay) ay pagkatapos ng "nang": "tumakbo siya nang (Pang-abay)".
- (Padamdam) ay may sariling "!": isulat ang “(Padamdam)” nang walang dagdag na bantas. Ang (Pelikula), (Kanta) at (Palabas sa TV) ay may
  sariling panipi.
- Huwag magdikit ng panlapi sa patlang: walang "napaka(Pang-uri)", "mag-(Isport)" o "(Pangngalan)ng". Isulat na lang "maglaro ng (Isport)".

## Ang Kaarawan ni Lola
tags: Funny, Kids; pambata

Ngayon ang kaarawan ni Lola (Pangalan ng babae), at (Numero) na taon na siya. Maaga pa lang, nagluluto na si Tita ng isang kalderong (Pagkain) at isang (Pang-uri) na cake na hugis (Hayop).

Dumating ang buong pamilya. May dalang regalo si Kuya (Pangalan ng lalaki) na nakabalot sa (Kulay) na papel. Nang buksan ito ni Lola, isang (Pangngalan 1) pala! Napasigaw si Lola, “(Padamdam)”

Pagkatapos kumain, kinanta ng lahat ang (Kanta). Sumayaw naman si Lola ng (Sayaw) nang (Pang-abay) sa gitna ng sala, at pati ang (Alagang hayop) namin ay napasayaw.

Bago umuwi ang lahat, nagpasalamat si Lola. “Sa susunod na taon po,” sabi niya, “gusto ko ulit ng (Pangngalan 1)!”

## Field Trip ng Grade 4
tags: School, Animals, Kids; pambata

Sumakay ng bus ang buong Grade 4 para sa field trip sa (Lugar). Bago umalis, paalala ni Ma'am (Apelyido 1): “Bawal (Pandiwa) sa loob ng bus!”

Pero wala pang (Tagal ng oras), kinakanta na ng lahat ang (Kanta), at umiiyak na si (Pangalan 1) dahil naiwan niya ang baon niyang (Pagkain).

Pagdating doon, may nakita silang (Pang-uri) na (Hayop) na nakasuot ng (Damit). “Siya ang bago nating tour guide,” sabi ng guard. Ang buong klase ay (Damdamin).

Habang naglilibot, nawala si (Pangalan 1). Hinanap siya ng lahat nang (Pang-abay), at natagpuan siya sa gift shop, kumakain ng (Matamis). Sa bus pauwi, isinulat ni Ma'am (Apelyido 1) sa notebook niya: “Susunod na taon, sa classroom na lang tayo.”

## Ang Kasal ng Pinsan Ko
tags: Romance, Funny

Ikakasal na ang pinsan kong si (Pangalan ng babae 1) at ang nobyo niyang si (Pangalan ng lalaki 1). Ginanap ang kasal sa isang (Pang-uri) na simbahan sa (Lungsod), at ang reception ay sa (Lugar).

Suot ng groom ang (Kulay) na barong, at ang belo ng bride ay kasinghaba ng (Sasakyan). Sa reception, may lechon, isang bandehadong (Pagkain) at isang malaking tray ng (Matamis).

Sa money dance, nagdikit ang mga bisita ng pera sa damit ng bagong kasal, at may isang tito pang nagdikit ng (Pangngalan). Si Lolo (Pangalan ng lalaki 2) naman ay sumayaw ng (Sayaw) nang (Pang-abay) at muntik nang matumba.

Sa huli, nagsalita si (Pangalan ng lalaki 1): “Mahal na mahal kita, mas mahal pa kaysa sa (Prutas)!” Kinilig ang lahat, pati ang (Hayop) na nakatambay sa labas ng venue.

## Paskong Pinoy sa Bahay
tags: Holiday, Kids; pambata

Disyembre na, kaya isinabit na namin sa bintana ang parol na gawa sa (Materyales). Gabi-gabi, kumikislap ito ng (Kulay) na ilaw.

Siyam na madaling-araw kaming nagsimba sa Simbang Gabi. Pagkatapos ng misa, bumibili kami ng puto bumbong at (Inumin) sa labas ng simbahan. Laging antok na antok si Kuya (Pangalan ng lalaki), kaya yakap-yakap niya ang (Pangngalan) pauwi.

Sa Noche Buena, punong-puno ang mesa: hamon, keso de bola, (Pagkain) at (Numero) na plato ng (Matamis). Dumating din si Tita (Pangalan ng babae) galing sa (Bansa). May dala siyang balikbayan box na kasinlaki ng (Muwebles).

Pagbukas namin nito, lumabas ang mga (Laruan), mga tsokolate at isang (Pang-uri) na laruang (Hayop). Sabay-sabay kaming napasigaw, “(Padamdam)”

## Salubong sa Bagong Taon
tags: Holiday, Funny; pambata

Bisperas ng Bagong Taon, at abalang-abala ang buong pamilya. Naghanda si Nanay ng labindalawang bilog na prutas sa mesa: may ubas, may dalandan, at may isang (Prutas) na kasinlaki ng (Pangngalan). Polka dots ang suot naming lahat para swertehin, pati ang (Alagang hayop) namin.

Bago mag-alas-dose, binigyan ako ni Tito (Pangalan ng lalaki) ng torotot. Hinipan ko ito nang (Pang-abay), at ang lumabas na tunog ay “(Tunog)”. Sa labas, nagpapaputok ang mga kapitbahay, pero ang pinakamaingay ay si Lola (Pangalan ng babae), na sumisigaw ng “(Padamdam)” bawat minuto.

Pagsapit ng hatinggabi, tumalon kaming lahat nang (Numero) na beses para tumangkad. Sa sobrang taas ng talon ni Kuya, tumama ang (Bahagi ng katawan) niya sa (Muwebles).

Pagkatapos, kumain kami ng (Pagkain) at (Matamis) hanggang mag-umaga. “Manigong Bagong Taon!” sigaw naming lahat.

## Fiesta sa Barangay
tags: Food, Funny

Fiesta na sa barangay namin! Kulay (Kulay) ang mga banderitas sa bawat kalye, at amoy (Pagkain 1) ang buong plaza.

Bukas ang bawat bahay para sa mga bisita. Kina Aling (Pangalan ng babae), kumain ako ng tatlong plato ng (Pagkain 2). Sa kabilang bahay, pinilit akong kumain ng (Matamis) ni Mang (Pangalan ng lalaki).

Sa gabi, may palaro sa plaza: palosebo, (Isport) at paligsahan sa pagkain ng (Prutas). Nanalo si (Pangalan). Nakaubos siya ng (Numero) na piraso sa loob ng (Tagal ng oras)!

Pagkatapos, may sayawan. Sumayaw ng (Sayaw) si Kapitan (Apelyido) nang (Pang-abay), at sumabay pa ang (Hayop) ng kapitbahay. Pag-uwi ko, sobrang (Pang-uri) ng tiyan ko. Sa susunod na taon ulit!

## Finals sa Liga
tags: Funny

Finals na ng liga sa basketball court ng barangay. Kami ang mga (Hayop) ng Purok (Numero), at ang kalaban namin ay may sentrong kasintangkad ng (Gusali).

Ang star player namin ay si (Pangalan ng lalaki 1). Bago ang laro, kumain siya ng tatlong (Pagkain) para lumakas. Pero sa unang quarter pa lang, nadulas na siya sa (Pangngalan) na nakakalat sa court. Naubos pa ang tubig, kaya ininom na lang namin ang (Inumin) ng coach.

Tabla ang score, at limang segundo na lang ang natitira. Ipinasa ang bola kay (Pangalan ng lalaki 1). Tumakbo siya nang (Pang-abay), tumalon, at sumigaw ng “(Padamdam)” Pasok ang bola!

Panalo kami! Ang premyo: isang tropeo, isang sakong (Gulay) at libreng (Matamis) para sa buong team. Umiyak sa tuwa ang (Kamag-anak) ko sa bleachers.

## Sakay sa Jeep
tags: Funny, Adventure

Papasok ako bilang (Trabaho), kaya sumakay ako ng jeep papuntang (Lugar). Kulay (Kulay) ang jeep, at may malaking drawing ng (Mahiwagang nilalang) sa hood.

Puno na ang jeep, pero sabi ng barker, “Kasya pa! Usog lang po!” Kaya umusog kami. Katabi ko ang isang lalaking may dalang (Hayop) at isang lolang may sakong (Gulay).

“Bayad po!” sabi ko, at ipinasa ko ang (Numero) na piso. Dumaan ito sa sampung kamay bago umabot sa tsuper, at ang sukling ibinalik sa akin ay isang (Pangngalan). Biglang nag-preno ang tsuper nang (Pang-abay), at lumipad ang sumbrero ng katabi ko.

Sa radyo, tumugtog ang (Kanta), at kumanta nang malakas ang lahat ng pasahero. Sa wakas, sumigaw ako ng “Para po!” Pagbaba ko, nasa (Lungsod) na pala ako. Pagdating ko sa opisina, sabi ng boss ko, “(Padamdam)”

## Tag-ulan at Baha
tags: Funny, Adventure; pambata

Hunyo na, at nagsimula na ang tag-ulan. Tatlong araw nang walang tigil ang ulan, at may (Panahon) pa. Walang pasok! Sigaw naming magkakapatid, “(Padamdam)”

Bumaha hanggang (Bahagi ng katawan) sa kalye namin. Sumakay si Kuya (Pangalan ng lalaki) sa isang batya, at ginawa niyang sagwan ang (Kasangkapan).

Nag-brownout pa, kaya nagsindi si Nanay ng kandila at nagluto ng mainit na (Pagkain). Habang kumakain kami, nagkuwento si Lola (Pangalan ng babae) tungkol sa (Mahiwagang nilalang) na nakatira raw sa puno ng (Prutas).

Kinabukasan, sumikat ang araw. Paglabas namin, may (Isda) na lumalangoy sa garahe at isang (Pang-uri) na (Hayop) na nakaupo sa bubong ng (Sasakyan) ng kapitbahay. Sabi ni Tatay, oras na para (Pandiwa).

## Ang Lumang Bahay sa Dulo ng Kalye
tags: Spooky, Funny

May multo raw sa lumang bahay sa dulo ng kalye. Kaya noong (Araw ng linggo) ng gabi, pumunta roon ang barkada namin, dala ang flashlight at isang supot ng (Matamis).

Pagbukas namin ng pinto, narinig namin ang “(Tunog)” mula sa (Kuwarto). Nanginig ang (Bahagi ng katawan) ko. Nagtago si (Pangalan) sa likod ng (Muwebles) at bumulong, “(Padamdam)”

Dahan-dahang lumabas ang isang (Pang-uri) na anino. Mahaba ang buhok nito, nakasuot ito ng (Damit), at may hawak itong (Pangngalan). Tumakbo kami palabas nang (Pang-abay).

“Huwag kayong (Pandiwa)!” tawag ng anino. “Ako lang ito, si Lola (Pangalan ng babae)! Naghahanap lang ako ng (Pagkain) sa ref!” Mula noon, doon na kami nagmemerienda tuwing gabi.

## Ang Malaking Family Reunion
tags: Funny

Taon-taon, nagkikita-kita ang buong Pamilya (Apelyido) sa (Lugar). Ngayong taon, umabot kami sa (Numero 1) na tao!

Ang pinakamahirap ay alalahanin ang pangalan ng lahat. May tatlo akong tita na pare-parehong (Pangalan ng babae) ang pangalan. At pareho ang sinasabi ng bawat isa: “Ang laki mo na! Parang kahapon lang, kasinlaki mo lang ang (Prutas)!”

Sa kainan, may lechon at isang kalderong (Pagkain). Si Tito (Pangalan ng lalaki) ang unang kumanta ng (Kanta) sa videoke, at nakakuha siya ng score na (Numero 2).

Sa parlor games, naglaro kami ng (Isport) at nagpasahan ng (Pangngalan) gamit ang (Bahagi ng katawan). Nanalo ang (Kamag-anak) ko, at ang premyo niya ay isang (Pang-uri) na tabo. Sa group picture, sabay-sabay naming sinabi, “(Padamdam)”

## Araw ng Palengke sa Panahon ng Galyon
tags: History, Funny

Noong panahon ng kalakalang galyon, isang araw sa Maynila, dumating ang galyon mula sa (Bansa 1)! Nagkagulo ang buong palengke sa tabi ng Ilog Pasig. Kahit hindi pa siya ipinapanganak, nandoon din daw si (Makasaysayang tao), namimili ng (Gulay).

Ang mga mangangalakal ay may dalang seda, porselana at isang (Pang-uri) na (Pangngalan) na hindi pa nakikita ng kahit sino. Nagtitinda naman ng (Pagkain) si Aling (Pangalan ng babae), at ang presyo ay (Numero) na piraso ng pilak.

May isang dayuhang mandaragat na nakasuot ng (Damit) at may alagang (Ibon) sa balikat. Paulit-ulit na sinasabi ng ibon, “(Padamdam)”

Ipinagpalit ni Mang (Pangalan ng lalaki) ang kanyang (Hayop) sa isang kahon ng (Prutas). Sa dulo ng araw, umalis ang galyon nang (Pang-abay) pabalik sa (Bansa 1). Iyan daw ang tunay na kasaysayan, sabi ng guro namin sa (Asignatura). Siguro.

## Kilig sa Karinderya
tags: Romance, Funny

Araw-araw, kumakain si (Pangalan ng lalaki) sa karinderya sa kanto. Hindi dahil masarap ang (Pagkain) doon, kundi dahil sa cashier na si (Pangalan ng babae 1). Tuwing magbabayad siya, nanginginig ang (Bahagi ng katawan) niya at nakakalimutan niya ang sarili niyang pangalan.

Isang (Araw ng linggo), nagpasya siyang umamin. Walang bulaklak sa palengke, kaya nagdala siya ng isang bungkos ng (Gulay). Sumulat din siya ng tula: “Ang mata mo ay parang (Pang-uri) na (Prutas), at ang ngiti mo ay mas matamis pa sa (Matamis).”

Binasa niya ito nang (Pang-abay) sa harap ng lahat. Tumahimik ang buong karinderya. Pati ang (Alagang hayop) ng may-ari ay tumigil sa pagkain.

Ngumiti si (Pangalan ng babae 1) at sumagot, “(Padamdam) Kanina pa kita hinihintay! Tara, (Pandiwa) tayo sa (Lugar) sa Sabado!” Mula noon, libre na ang (Inumin) niya tuwing tanghalian.

## Isang Araw sa Zoo
tags: Animals, Kids; pambata

Dinala kami ni Tatay sa zoo noong (Araw ng linggo). Ang una naming nakita ay ang (Hayop 1) na kumakain ng (Pagkain).

Sa kabilang kulungan, may (Pang-uri) na (Hayop 2) na marunong (Pandiwa). Pinakain naman ng bunso namin ang (Ibon) ng (Prutas). Sa aquarium, kinawayan kami ng isang (Isda) na nakasuot ng (Damit). Hindi namin alam kung paano nangyari iyon.

Biglang nawala si (Pangalan). Hinanap namin siya nang (Tagal ng oras). Nakita namin siya sa loob ng kulungan ng (Hayop 1), naglalaro ng (Isport) kasama nito. Napasigaw ang zookeeper, “(Padamdam)”

Bago kami umuwi, bumili kami ng souvenir: isang (Kulay) na laruang (Hayop 2).

## Namalengke Kami ni Nanay
tags: Food, Funny; pambata

Linggo ng umaga, isinama ako ni Nanay sa palengke. Basa ang sahig at amoy (Isda 1) ang hangin. Bilin ni Nanay: “Huwag kang (Pandiwa) dito, ha?”

Una kaming pumunta sa puwesto ni Aling (Pangalan ng babae), na nagtitinda ng (Gulay) at (Prutas). Tumawad si Nanay: “Ate, (Numero) na piso na lang po!” Sumagot ang tindera, “(Padamdam)”

Sa isdaan, may nakita akong (Pang-uri) na (Isda 2). Itinuro ko ito, at bigla itong tumalon sa (Bahagi ng katawan) ni Mang (Pangalan ng lalaki).

Pauwi, bumili kami ng (Matamis) at (Inumin) sa labas ng palengke, at sumakay kami ng (Sasakyan) na punong-puno ng supot. Pagdating sa bahay, saka lang napansin ni Nanay na nakalimutan namin ang talagang bibilhin namin: ang (Pangngalan).

## Araw ng Exam
tags: School, Funny

Bukas na ang exam namin sa (Asignatura), kaya nagpuyat ako sa pag-aaral nang (Tagal ng oras). Uminom ako ng (Numero 1) na tasa ng (Inumin) para hindi antukin. Kinaumagahan, (Damdamin) ako.

Pagpasok ko sa classroom, nakasuot si Sir (Apelyido) ng (Damit) at may hawak na (Kasangkapan). “Walang kokopya,” sabi niya nang (Pang-abay).

Unang tanong: “Ilan ang paa ng (Insekto)?” Isinulat ko ang sagot: (Salita). Ikalawang tanong: “Sino ang sumulat ng Noli Me Tangere?” Isinulat ko: si (Sikat na tao). Biglang tumunog ang cellphone ng kaklase ko: “(Tunog)”. Ang ringtone pala niya ay (Kanta).

Makalipas ang isang linggo, lumabas ang resulta. Nakakuha ako ng score na (Numero 2), at isinulat ni Sir sa papel ko: “(Padamdam)”

## Shooting ng Teleserye
tags: Funny, Romance

Napili ako bilang extra sa bagong teleserye na “Pag-ibig sa (Lugar)”. Ang bida ay si (Sikat na tao). Isa raw akong (Trabaho) na nakatayo sa likod at kunwaring umiinom ng (Inumin).

Ang direktor, si Direk (Pangalan ng lalaki), ay sumisigaw ng “Cut!” tuwing limang minuto. Sa eksena, iiyak ang bida sa ilalim ng ulan, pero walang ulan, kaya binuhusan siya ng tubig gamit ang (Pangngalan). Pagkatapos, sasampalin niya ang kontrabida gamit ang isang (Isda).

Pagkatapos ng (Numero) na take, bigla akong bumahing nang (Pang-abay). Natumba ang ilaw, tumakbo sa set ang (Hayop) ni Direk, at nadulas ang bida sa (Pagkain).

Pero sabi ni Direk, “Perfect! Iyan ang ending!” Ipapalabas ito sa (Buwan). Abangan ang (Pang-uri) na extra sa likod. Ako iyon!

## Bakasyon sa Palawan
tags: Adventure, Funny; pambata

Summer na! Nag-ipon kami nang (Tagal ng oras) para makapunta sa Palawan. Sumakay kami ng eroplano, tapos ng van, tapos ng (Sasakyan) papunta sa isla. Kulay (Kulay) ang tubig, at kasinlambot ng (Pangngalan) ang buhangin.

Nag-island hopping kami sakay ng bangka. Nag-snorkeling si Tito (Pangalan ng lalaki) at nakakita siya ng (Isda) na kasinlaki ng (Muwebles). Sa sobrang gulat, sumigaw siya, “(Padamdam)”

Sa tanghalian sa tabing-dagat, nag-ihaw kami ng (Pagkain) at uminom ng malamig na (Inumin). Nakatulog si Lola sa duyan at nagising na may (Insekto) sa ilong.

Sa huling gabi, sumayaw kaming lahat ng (Sayaw) sa ilalim ng mga bituin. Pag-uwi namin, sunog na sunog ang (Bahagi ng katawan) ko, pero sulit na sulit!

## Si Pagong at si Matsing
tags: Animals, Kids; pambata

Noong unang panahon, magkaibigan si Pagong at si Matsing. Isang araw, nakakita sila ng lumulutang na puno ng (Prutas 1) sa ilog, at hinati nila ito. Kinuha ni Matsing ang itaas dahil marami itong (Kulay) na dahon. Napunta kay Pagong ang bahaging may ugat.

Itinanim ni Pagong ang kanya nang (Pang-abay), at kinakantahan pa niya ito ng (Kanta) araw-araw. Nalanta ang kay Matsing makalipas ang (Tagal ng oras). Pero lumaki ang kay Pagong at namunga ito ng (Numero) na (Prutas 1).

Hindi marunong umakyat si Pagong, kaya si Matsing ang umakyat. Pagdating sa itaas, kinain niya ang lahat ng bunga at ang itinapon lang niya kay Pagong ay balat at isang lumang (Pangngalan).

Kaya naglagay si Pagong ng mga (Pang-uri) na tinik sa puno. Pagbaba ni Matsing, natusok ang (Bahagi ng katawan) niya, at napasigaw siya, “(Padamdam)” Ang aral: matutong magbahagi, lalo na ng (Prutas 1).

## Programa sa Linggo ng Wika
tags: School, Funny; pambata

Agosto na, kaya Linggo ng Wika sa paaralan namin! Naka-barong ang mga lalaki at naka-Filipiniana ang mga babae, pero dumating si (Pangalan ng lalaki) na nakasuot ng (Damit).

Unang bilang: sumayaw ng (Sayaw) ang Grade 3 habang may (Pangngalan) sa ulo nila. Sumunod, bumigkas ng tula si (Pangalan ng babae) tungkol sa (Hayop). Nakalimutan niya ang huling linya, kaya ang sinabi na lang niya ay “(Padamdam)”

Sa sabayang pagbigkas, (Numero) na estudyante ang dapat may iisang boses, pero laging nauuna ang isa nang (Tagal ng oras). Sa huling bilang, kumanta ng (Kanta) si Ma'am (Apelyido) habang tumutugtog ng (Instrumento).

Nanalo ng unang gantimpala ang klase namin! Ang premyo: isang malaking (Matamis) at isang araw na walang (Asignatura). “Mabuhay ang wikang Filipino!” sigaw naming lahat.
