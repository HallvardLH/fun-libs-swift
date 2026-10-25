# Fun Libs’ officielle historier på dansk

Hver historie begynder med "## Titel" (ny) eller "## [id] Titel" (opdaterer den række), derefter en linje med "tags:" (appens temaer, på engelsk,
og eventuelt "børnevenlig"), derefter teksten med huller som i editoren: (Tillægsord), (Navn 1). Lav SQL med
`node scripts/official-sql.mjs out.sql da`. Hullerne skal være ordtyper, som spillet kender (src/game/da/words.ts); testen
src/game/__tests__/official.test.ts kontrollerer det.

Skriveregler (spillet retter en/et, min/mit og tillægsordets endelse omkring et hul):
- Før et navneordshul skrives bestemmeordet i en-form: "en", "min", "denne". Spillet laver det om til et/mit/dette, når svaret er et
  et-ord. Skriv "en (Dyr)" og "på en (Sted)", ikke "den (Dyr)" (det kræver en endelse på navneordet, som spillet ikke kan tilføje).
  "den" går kun med et tillægsord eller en ledsætning: "den (Tillægsord) kat", "den (Mad), der lå i skålen".
  Skriv aldrig et tillægsord i hånden mellem bestemmeordet og et navneordshul ("en stor (Dyr)", "min bedste (Tøj)").
  Henvis tilbage til et navneordshul med et skrevet navneord ("dyret", "gaven"), ikke med "den"/"det".
- Et tillægsord står lige mellem bestemmeordet og navneordshullet: "en (Tillægsord) (Dyr)", "min (Tillægsord) (Navneord)". Skriv aldrig
  et tillægsord i hånden lige efter et navneordshul. Efter "var" kan tillægsordshullet følge et navneordshul eller et skrevet
  en-ord ("Maden var (Tillægsord)").
- Udsagnsord bøjes ikke: (Udsagnsord) er infinitiv (efter "at", "vil", "kan"), (Udsagnsord i nutid) og (Udsagnsord i datid) står
  efter et grundled, og (Udsagnsord i tillægsform) efter "har". Et tillægsordshul efter "var"/"er" skal have et en-ord i ental
  som grundled ("Maden var (Tillægsord)"), ikke et flertal eller "Det var".
- (Udråb) og (Sang) tager deres egne tegn og citationstegn med: "(Udråb)", "synger (Sang)".

## Mormors fødselsdag
tags: Kids, Funny; børnevenlig

I dag har mormor (Pigenavn) fødselsdag. Klokken (Tal 1) står hele familien uden for hendes dør. Morbror (Drengenavn 1) kommer med en (Tillægsord) (Navneord) og en kurv fuld af (Navneord i flertal 1), og min kusine har en (Frugt) med, der er på størrelse med en fodbold.

Mormor puster alle lysene ud på én gang og ønsker sig (Navneord i flertal 2). Alle klapper, undtagen hunden, som i smug sluger en (Dessert).

Bagefter bliver der musik. Morbror (Drengenavn 1) danser (Dans) (Biord) og taber sin (Tøj). Mormor griner i (Tidsrum).

Før vi tager af sted, må vi love at komme udklædt som en (Dyr) næste år. "(Udråb)", siger far. Vi får se, hvem der tør.

## Skoleturen
tags: School, Animals, Kids; børnevenlig

Fru (Efternavn 1)s klasse skal på skoletur til en (Sted), og hun lover, at alt skal gå (Biord).

Det gør det ikke. Næppe er de steget ud af bussen, før en (Tillægsord) (Dyr 1) slipper ud af sit bur og tager (Drengenavn 2)s rygsæk. I den ligger madpakken, en (Frugt) og tre (Navneord i flertal).

Alle løber efter dyret i (Tidsrum). Fru (Efternavn 1) løber bagest og råber "(Udråb)".

Til sidst kommer dyret tilbage med rygsækken, men den (Mad), der lå i madpakken, er væk. I bussen hjem skriver (Drengenavn 2) i sin skrivebog: "I dag lærte jeg, at (Dyr i flertal) løber hurtigere end mig."

## Vejrudsigten
tags: Funny

Godaften og velkommen til vejrudsigten. Jeg hedder (Navn), og i aften har jeg en (Tillægsord 1) (Tøj) på, fordi vores stylist er syg.

I morgen venter der (Vejr 1) over hele landet med enkelte indslag af (Vejr 2) og et regnvejr af (Navneord i flertal). I nord falder der op til (Tal 1) centimeter (Materiale). Vi anbefaler, at I bliver hjemme og prøver at (Udsagnsord).

Ved kysten regner det som sædvanligt. Det har stået på siden (Måned), og ingen husker længere, hvordan solen ser ud.

Lørdag får vi en (Tillægsord 2) dag, men kun i (By) og kun mellem klokken (Tal 2) og (Tal 3).

Til sidst et billede fra en seer: en (Dyr) på taget af en bil med et (Følelse) blik. Tak, fordi I så med, og glem ikke paraplyen!

## Juleaften
tags: Holiday, Funny

I år holder vi juleaften hos moster (Pigenavn), som har pyntet træet med (Navneord i flertal 1) og en stjerne af (Materiale).

På menuen står and, en (Mad) og en (Tillægsord 1) suppe med smag af (Drikkevare).

Før vi spiser, holder morfar (Drengenavn) en tale, der varer i (Tidsrum) og handler om (Navneord i flertal 2).

Så dukker min fætter op udklædt som en (Eventyrvæsen), og katten flygter op på en (Møbel). Efter maden synger alle (Sang) (Biord) rundt om træet.

Da vi åbner gaverne, får jeg en (Tillægsord 2) (Legetøj), og min søster får en (Grøntsag). Ingen ved helt, hvem der blev mest skuffet.

## Fars frikadeller
tags: Food, Funny

Min far vil lave verdens bedste frikadeller til hele familien. Han tager en (Farve) (Tøj) på, finder en kæmpe gryde frem og går i gang, mens han lytter til (Sang).

Først kommer der lidt (Grøntsag) i, så lidt (Mad) og til sidst en (Frugt). "Det er farfars opskrift", siger han meget alvorligt.

Retten bliver så (Tillægsord 1), at naboerne, postbuddet (Drengenavn) og endda en (Dyr) kommer for at kigge.

Da vi endelig sætter os til bords, er maden (Tillægsord 2), men ingen siger noget. Far smiler, tager forklædet af og bestiller en (Mad 2) som takeaway.

## Kærlighedsbrevet
tags: Romance, Funny

Hej (Navn 1)!

Siden den dag ved en (Sted) kan jeg ikke tænke på andet. Dine øjne glimter som (Navneord i flertal), og dit smil får mig til at tænke på en (Dessert).

Hver morgen vågner jeg med lyst til at (Udsagnsord 1). Jeg drømmer om at tage til (By) med dig, spise en (Mad) i måneskin og (Udsagnsord 2), til vi bliver gamle.

Jeg lover dig en (Tillægsord) (Navneord) hver dag og at synge (Sang), selv om jeg synger falsk.

Din for evigt,
(Navn 2)

P.S. Hvis du ikke svarer inden (Ugedag), fortæller jeg alt til din (Slægtning).

## Første skoledag
tags: School, Kids; børnevenlig

I dag er det (Navn 1)s første skoledag. Med en (Farve) t-shirt og en rygsæk fuld af (Navneord i flertal) går (Navn 1) mod skolen.

Ved døren venter fru (Efternavn) med et stort smil. Hun råber alle op, og (Navn 1) skal præsentere sig: "Jeg hedder (Navn 1), jeg kan lide (Hobby), og mit yndlingsdyr er en (Dyr)."

I frikvarteret giver en dreng (Navn 1) en (Slik), og (Navn 1) svarer med et højt "(Lyd)". Det er begyndelsen på et godt venskab.

På vejen hjem siger (Navn 1) til sin (Slægtning): "I morgen vil jeg (Udsagnsord) igen." Men først skal (Navn 1) sove.

## Ferieturen i bil
tags: Adventure, Funny

Vi, familien (Efternavn), kører hjemmefra klokken (Tal 1) om morgenen. I bagagerummet ligger (Navneord i flertal), en (Kæledyr) i et bur og en køletaske fuld af (Frugt i flertal).

Efter (Tidsrum 1) i bilen spørger min bror: "Er vi der snart?" og far svarer helt roligt: "Næsten."

Vi holder ind i (By) for at spise en (Mad), men restauranten er lukket. Så spiser vi en (Frugt) i bilen. Mor sætter sin yndlingssang på, (Sang), og alle synger (Biord), til et dæk punkterer.

En (Job) hjælper os med at skifte hjul, men det tager (Tidsrum 2), fordi far ryster på hænderne.

Ved midnat når vi frem til hotellet, trætte, pjuskede og uden (Navneord). Men det er den bedste ferie nogensinde.

## Min kats dagbog
tags: Animals, Funny; børnevenlig

Kære dagbog,

I dag vågnede jeg klokken (Tal), fordi jeg var sulten. Mit menneske (Navn 1) sov som en (Dyr), så jeg gik på (Navn 1)s (Kropsdel).

I skålen lå der en (Mad 1), men jeg ville have en (Mad 2), så jeg væltede skålen. Bagefter jagtede jeg en (Insekt) i (Tidsrum). Jeg fangede ingenting, men det var ret sjovt.

Om eftermiddagen sov jeg på (Navn 1)s (Møbel 1). Om natten hørte jeg en mærkelig lyd: "(Lyd)". Jeg gemte mig under en (Møbel 2), til det blev lyst.

Konklusion: (Navn 1) er (Tillægsord), men jeg kan alligevel godt lide (Navn 1). Vi ses i morgen.

## Børnefødselsdagen
tags: Kids, Funny; børnevenlig

Til (Navn 1)s fødselsdag leger alle stolelegen. Under en stol ligger (Slik i flertal 1), (Slik i flertal 2) og, ved en fejl, en (Navneord).

Først er det (Navn 2)s tur. Med en (Tøj) på hovedet drejer (Navn 2) så meget rundt, at alle griner, så de græder.

Så slår (Navn 3) i bordet, og kagen falder på gulvet. "(Udråb)", råber en.

Til sidst finder alle slikket, og familiens (Dyr) (Udsagnsord i nutid) i (Tidsrum) af bare glæde. Om aftenen siger (Navn 1), at det var verdens bedste fødselsdag, og alle er enige.

## Spøgelset i det gamle hus
tags: Spooky, Kids; børnevenlig

I kvarteret siger alle, at der bor et spøgelse i det gamle hus på (Efternavn)vej. En nat med (Vejr) beslutter (Navn 1) og (Navn 2) sig for at gå ind med en lommelygte og en pose (Slik i flertal).

Døren går op med en knirken: "(Lyd)". Indenfor er der spindelvæv, en (Møbel) uden ben og en lugt af (Mad).

Pludselig dukker spøgelset op. Det er hvidt, har en stemme som en (Dyr) og en (Tøj) på hovedet.

"Bøh!" siger det. "Der er gået (Tidsrum), siden jeg sidst fik besøg."

Børnene ser på hinanden. Så giver (Navn 1) spøgelset en (Slik), og spøgelset bliver så glad, at det lærer dem at (Udsagnsord 1). Siden går de tre venner hver fredag tilbage til huset for at (Udsagnsord 2) til midnat.

## Fodboldkampen
tags: Funny

Goddag og velkommen til (Efternavn) Stadion! I dag spiller (Dyr i flertal 1) fra (By 1) mod (Dyr i flertal 2) fra (By 2).

Dommeren, (Drengenavn 1), fløjter kampen i gang. I minut (Tal 1) får spilleren (Drengenavn 2) bolden, dribler forbi (Tal 2) modstandere og skyder med sin (Kropsdel).

"(Udråb)" Sikke en chance! Målmanden, der slet ikke så bolden, kan ikke gøre noget.

Fansene synger (Sang), mens en (Dyr) løber ind på banen og tager bolden.

Slutresultat: (Tal 3)-(Tal 3). Spillerne omfavner hinanden, og publikum (Udsagnsord i nutid). Det var (Navn) ved mikrofonen, og husk: fodbold er som en æske fuld af (Navneord i flertal).

## Flyttedagen
tags: Funny

I dag er det flyttedag. Far lejer en (Køretøj) og hyrer (Drengenavn 1), som kalder sig "flyttespecialist".

Det første, der skal ud, er en (Møbel). Døren er for smal, så vi må bruge vinduet, en (Værktøj) og (Tal 1) naboer.

I en kasse mærket "(Rum 1)" ligger (Navneord i flertal), en (Tøj), der tilhører mormor, og min brors (Legetøj 1).

Da det hele er færdigt, vil (Drengenavn 1) have (Tal 2) kroner og går. På vejen fløjter han (Sang).

Om aftenen sover vi på gulvet i den nye (Rum 2), tæt på en (Legetøj 2). Lejligheden er (Tillægsord), men vi savner allerede den gamle.

## Piratskatten
tags: Adventure, Kids; børnevenlig

Kaptajn (Efternavn) er en (Tillægsord 1) pirat på de syv have. Hans skib hedder "Havets (Dyr 1)", og mandskabet består af (Tal 1) sømænd, der kun kan (Udsagnsord).

En dag finder de et skattekort. Der står: "Gå (Tal 2) skridt mod nord, hop over en (Dyr 2), og grav ved siden af en (Frugt)."

De graver i (Tidsrum) og finder til sidst en kiste. I den er der hverken guld eller juveler, men en (Mad), (Navneord i flertal) og en seddel: "Tak for besøget. Venlig hilsen, (Navn)."

Kaptajnen bliver ikke vred. Han råber "(Udråb)" og spiser hele skatten.

## Nytårsaften
tags: Holiday, Funny

Hver nytårsaften hopper min familie ned fra en stol præcis ved midnat. I år har moster (Pigenavn) desuden erstattet kransekagen med tolv (Frugt i flertal). "Det er sundere", forklarer hun.

Morfar sætter en (Tøj) på hovedet for lykkens skyld. Lige før midnat sidder alle ved bordet med mad i munden, og uret er ved at (Udsagnsord).

Ved sidste slag råber min fætter "(Udråb)", og (Navn) får næsten en (Frugt) galt i halsen. Så ønsker vi os noget: jeg ønsker mig (Navneord i flertal).

Efter en tradition, vi har lånt fra Colombia, går vi en tur om blokken med en kuffert, så vi kommer ud at rejse. I år drømmer vi om at tage til (Land).

Da vi kommer ind, har en (Dyr) (Udsagnsord i tillægsform) blandt resterne. Det bliver et (Tillægsord) år.

## Mormors hemmelige opskrift
tags: Food, Funny; børnevenlig

Hele familien ved, at mormor (Pigenavn) laver en (Dessert), som alle elsker, men ingen kender hendes hemmelige opskrift. En dag gemmer (Drengenavn 2) sig bag gardinet, helt stille, for at se det hele.

Først hælder mormor (Tal) spiseskefulde (Drikkevare) i skålen og en knivspids (Materiale). Så synger hun (Sang) (Biord) og danser (Dans) tre gange.

Til sidst giver hun dejen et knus. "Er det hemmeligheden?" spørger (Drengenavn 2) og træder frem.

Mormor smiler. "Selvfølgelig ikke. Den rigtige hemmelighed er at gøre alt med masser af (Navneord i flertal)."

## Mandagsmødet
tags: Funny

Hver mandag klokken (Tal 1) er der møde på kontoret. I dag kommer chefen, (Drengenavn), med en (Tillægsord) (Navneord) og siger: "Jeg har (Tal 2) nyheder."

Den første: fra i dag er der en automat med (Drikkevare) på hver etage. Den anden: på fredag fejrer vi "Dagen for (Navneord i flertal)", og alle skal komme udklædt som en (Dyr).

Imens (Udsagnsord i nutid) (Drengenavn 2) fra regnskab på sin stol. Ingen forstår noget, men alle nikker (Biord).

Mødet varer (Tidsrum). Før alle går, minder chefen om: "Næste mandag tager alle en (Mad) med."

## En nat i telt
tags: Adventure, Funny

På campingturen tager familien et telt, (Tal 1) lommelygter og en (Tillægsord 1) (Mad 1) til aftensmad med.

Det tager (Tidsrum) at slå teltet op, fordi (Navn 1) har læst vejledningen bagvendt. Til sidst ligner det en (Navneord). De tænder et bål og griller en (Mad 2) og en (Frugt) over gløderne.

Da natten falder på, hører de en lyd: "(Lyd)". De kigger efter med deres lygter og opdager en (Tillægsord 2) (Dyr), og alle stivner.

"Rør jer ikke", hvisker (Navn 2). "Tænk, hvis det er en (Eventyrvæsen)?"

De skriger "(Udråb)" og styrter ind i teltet, som falder sammen over dem. De sover klemt sammen som (Navneord i flertal) i en æske.

Næste morgen er madpakken væk, og nogen har (Udsagnsord i tillægsform) i teltet hele natten.

## Far laver mad
tags: Funny, Kids; børnevenlig

Mor er bortrejst, og far meddeler stolt: "I dag laver jeg mad!" Han tager et forklæde på med et billede af en (Dyr), åbner kogebogen på side (Tal 1) og sukker.

Opskriften siger: "Skær en (Grøntsag) i små stykker, tilsæt et glas (Drikkevare 1), og rør i (Tidsrum)."

Far smider det hele i en gryde, tilsætter (Tal 2) spiseskefulde (Drikkevare 2) for en sikkerheds skyld og sætter musik på: (Sang).

Da alle endelig sidder ved bordet, ligner maden en (Navneord). Min søster smager og siger "(Udråb)". Jeg smager også. Maden er (Tillægsord), men jeg spiser det hele, så far ikke bliver ked af det.

Om aftenen bestiller vi en (Mad) som takeaway, og far lover at bruge mikroovnen næste gang.

## Overraskelsesprøven
tags: School, Funny; børnevenlig

Det er mandag, og (Navn 1) går smilende ind i klassen. Pludselig siger læreren, hr. (Efternavn): "I dag har vi overraskelsesprøve i (Skolefag)."

(Navn 1)s (Kropsdel i flertal) begynder at ryste. Første spørgsmål lyder: "Hvem opfandt (Navneord i flertal)?" (Navn 1) tænker et øjeblik og skriver: "Det var (Historisk person) i år (Tal 1)."

Andet spørgsmål er endnu sværere: "Forklar med dine egne ord, hvad en (Navneord) er." (Navn 1) ved ikke, hvad der skal stå, og tegner en (Dyr) med teksten "(Opfundetord)".

Da læreren samler prøverne ind, bryder han ud i latter. "Din tegning er (Tillægsord)", siger han. "Karakter: (Tal 2)."

Om eftermiddagen fortæller (Navn 1) derhjemme, at prøven gik (Biord).
