# Fun Libs officiella berättelser på svenska

Varje berättelse börjar med "## Titel" (ny) eller "## [id] Titel" (uppdaterar den raden), sedan en rad med "tags:" (appens teman, på engelska,
och eventuellt "barnvänlig"), sedan texten med luckor som i redigeraren: (Adjektiv), (Namn 1). Skapa SQL med
`node scripts/official-sql.mjs out.sql sv`. Luckorna måste vara ordtyper som spelet känner till (src/game/sv/words.ts); testet
src/game/__tests__/official.test.ts kontrollerar det.

Skrivregler (spelet rättar en/ett, min/mitt och adjektivets ändelse runt en lucka):
- Före en substantivlucka skrivs bestämningsordet i en-form: "en", "min", "denna". Spelet gör om det till ett/mitt/detta när svaret är ett
  ett-ord. Skriv "en (Djur)" och "på ett (Plats)", inte "den (Djur)" (det kräver en ändelse på substantivet som spelet inte kan lägga till).
- Ett adjektiv står precis mellan bestämningsordet och substantivluckan: "en (Adjektiv) (Djur)", "min (Adjektiv) (Substantiv)". Skriv aldrig
  ett adjektiv för hand direkt efter en substantivlucka. Efter "var" kan adjektivluckan följa en substantivlucka eller ett skrivet
  en-ord ("Maten var (Adjektiv)").
- Verb böjs inte: (Verb) är infinitiv, (Verb i presens) och (Verb i preteritum) står bara efter ett subjekt i singular (han/hon) och
  (Verb i supinum) efter "har".
- (Utrop) och (Låt) tar med sin egen skiljetecken och sina citattecken: "(Utrop)", "sjunger (Låt)".

## Mormors födelsedag
tags: Kids, Funny; barnvänlig

Idag fyller mormor (Flicknamn) år. Klockan (Tal 1) står hela släkten utanför hennes dörr. Morbror (Pojknamn 1) kommer med en (Adjektiv) (Substantiv) och en korg full med (Substantiv i plural), och min kusin har tagit med en (Frukt) stor som en fotboll.

Mormor blåser ut alla ljusen på en gång och önskar sig (Substantiv i plural 2). Alla klappar händerna, utom hunden, som i smyg stoppar i sig en (Efterrätt).

Sedan blir det musik. Morbror (Pojknamn 1) dansar (Dans) (Adverb) och tappar sin (Klädesplagg). Mormor skrattar i (Tidsperiod).

Innan vi går får vi lova att komma utklädda till en (Djur) nästa år. "(Utrop)", säger pappa. Vi får se vem som vågar.

## Skolresan
tags: School, Animals, Kids; barnvänlig

Fröken (Efternamn 1)s klass ska på skolresa till ett (Plats), och hon lovar att allt ska gå (Adverb).

Det gör det inte. Knappt har de klivit av bussen förrän en (Adjektiv) (Djur 1) rymmer ur sin bur och tar (Pojknamn 2)s ryggsäck. I den ligger fikat, en (Frukt) och tre (Substantiv i plural).

Alla springer efter djuret i (Tidsperiod). Fröken (Efternamn 1) springer sist och ropar "(Utrop)".

Till slut lämnar en (Djur 1) tillbaka ryggsäcken, men behåller (Mat). På bussen hem skriver (Pojknamn 2) i sin skrivbok: "Idag lärde jag mig att (Djur i plural) springer fortare än jag."

## Väderrapporten
tags: Funny

God kväll och välkommen till väderrapporten. Jag heter (Namn) och i kväll har jag en (Adjektiv 1) (Klädesplagg) på mig eftersom vår stylist är sjuk.

I morgon väntar (Väder 1) över hela landet, med inslag av (Väder 2) och ett regn av (Substantiv i plural). I norr faller upp till (Tal 1) centimeter (Material). Vi rekommenderar att ni stannar hemma och försöker (Verb).

Längs kusten regnar det som vanligt. Det har pågått sedan (Månad), och ingen minns längre hur solen ser ut.

På lördag blir det en (Adjektiv 2) dag, men bara i (Stad) och bara mellan klockan (Tal 2) och (Tal 3).

Och till sist en bild från en tittare: en (Djur) på taket av en bil, med en (Känsla) blick. Tack för att ni tittade, och glöm inte paraplyet!

## Julafton
tags: Holiday, Funny

I år firar vi julafton hos faster (Flicknamn), som har pyntat granen med (Substantiv i plural 1) och en stjärna av (Material).

Julbordet består av skinka, en (Mat) och en (Adjektiv 1) soppa med smak av (Dryck).

Innan vi äter håller morfar (Pojknamn) ett tal som varar i (Tidsperiod) och handlar om (Substantiv i plural 2).

Sedan dyker min kusin upp utklädd till ett (Sagoväsen), och katten flyr upp på en (Möbel). Efter maten sjunger alla (Låt) (Adverb).

När vi öppnar paketen får jag en (Adjektiv 2) (Leksak) och min syster får en (Grönsak). Ingen vet riktigt vem som blev mest besviken.

## Pappas köttbullar
tags: Food, Funny

Min pappa vill laga världens bästa köttbullar åt hela familjen. Han tar på sig en (Färg) (Klädesplagg), drar fram en gigantisk kastrull och börjar laga mat medan han lyssnar på (Låt).

Först tillsätter han lite (Grönsak), sedan lite (Mat) och till sist en (Frukt). "Det är farfars recept", säger han mycket allvarligt.

Rätten blir så (Adjektiv 1) att grannarna, brevbäraren (Pojknamn) och till och med en (Djur) kommer för att titta.

När vi äntligen sätter oss vid bordet är maten (Adjektiv 2), men ingen säger något. Pappa ler, tar av sig förklädet och beställer en (Mat 2) som hemkörning.

## Kärleksbrevet
tags: Romance, Funny

Hej (Namn 1)!

Sedan den dagen på ett (Plats) kan jag inte tänka på något annat. Dina ögon glittrar som (Substantiv i plural) och ditt leende får mig att tänka på en (Efterrätt).

Varje morgon vaknar jag med lust att (Verb 1). Jag drömmer om att åka till (Stad) med dig, äta en (Mat) i månsken och (Verb 2) tills vi blir gamla.

Jag lovar dig en (Adjektiv) (Substantiv) varje dag och att sjunga (Låt), även om jag sjunger falskt.

Din för alltid,
(Namn 2)

PS. Om du inte svarar före (Veckodag) berättar jag allt för din (Släkting).

## Första skoldagen
tags: School, Kids; barnvänlig

Idag är det (Namn 1)s första skoldag. Med en (Färg) t-shirt och en ryggsäck full av (Substantiv i plural) går (Namn 1) mot skolan.

Vid dörren väntar fröken (Efternamn) med ett stort leende. Hon ropar upp alla och (Namn 1) ska presentera sig: "Jag heter (Namn 1), jag gillar (Hobby) och mitt favoritdjur är (Djur)."

På rasten bjuder en kille (Namn 1) på godis, och (Namn 1) svarar med ett högt "(Ljud)". Det är början på en fin vänskap.

På vägen hem säger (Namn 1) till sin (Släkting): "I morgon vill jag (Verb) igen." Men först ska vi sova.

## Bilsemestern
tags: Adventure, Funny

Familjen (Efternamn) åker hemifrån klockan (Tal 1) på morgonen. I bagaget ligger (Substantiv i plural), ett (Husdjur) i en bur och en kylväska full av (Frukt i plural).

Efter (Tidsperiod 1) i bilen frågar min bror: "Är vi snart framme?" och pappa svarar lugnt: "Nästan."

De stannar i (Stad) för att äta en (Mat), men restaurangen har stängt. Då äter de en (Frukt 2) i bilen. Mamma sätter på sin favoritlåt, (Låt), och alla sjunger (Adverb) tills ett däck punkterar.

En (Yrke) hjälper dem att byta hjul, men det tar (Tidsperiod 2), för händerna darrar.

Vid midnatt kommer de fram till hotellet, trötta, rufsiga och utan (Substantiv). Men det är den bästa semestern någonsin.

## Min katts dagbok
tags: Animals, Funny; barnvänlig

Kära dagbok,

Idag vaknade jag klockan (Tal) på morgonen eftersom jag var hungrig. Min människa (Namn 1) sov som en (Djur), så jag gick på (Namn 1)s (Kroppsdel).

I skålen låg en (Mat 1), men jag ville ha en (Mat 2), så jag välte skålen. Sedan jagade jag en (Insekt) i (Tidsperiod). Jag fångade ingenting, men det var jättekul.

På eftermiddagen sov jag på (Namn 1)s (Möbel 1). På natten hörde jag ett konstigt ljud: "(Ljud)". Jag gömde mig under en (Möbel 2) till morgonen.

Slutsats: (Namn 1) är (Adjektiv), men jag tycker om (Namn 1) ändå. Vi ses i morgon.

## Kalaset
tags: Kids, Funny; barnvänlig

På (Namn 1)s kalas leker alla stolleken. Under en stol ligger (Godis i plural 1), (Godis i plural 2) och, av misstag, en (Substantiv).

Först är det (Namn 2)s tur, som sätter en (Klädesplagg) på huvudet och börjar springa runt. (Namn 2) snurrar så mycket att alla skrattar så de gråter.

Sedan slår (Namn 3) i bordet och tårtan faller i golvet. "(Utrop)", skriker någon.

Till slut hittar alla godiset, och en (Djur 2) hemma (Verb i preteritum) i (Tidsperiod). På kvällen säger (Namn 1) att det var världens bästa kalas, och alla håller med.

## Spöket i det gamla huset
tags: Spooky, Kids; barnvänlig

I kvarteret säger alla att ett spöke bor i det gamla huset på (Efternamn)gatan. En natt med (Väder) bestämmer sig (Namn 1) och (Namn 2) för att gå in med en ficklampa och en påse (Godis i plural).

Dörren öppnas med ett knarr: "(Ljud)". Därinne finns spindelnät, en (Möbel) utan ben och en lukt av (Mat).

Plötsligt dyker spöket upp. Det är vitt, det har en röst som en (Djur) och en (Klädesplagg) på huvudet.

"Bu!", säger det. "Det var (Tidsperiod) sedan jag fick besök."

Barnen tittar på varandra. Då ger (Namn 1) spöket en (Godis), och spöket blir så glatt att det lär dem att (Verb 1). Sedan dess går de tre vännerna varje fredag tillbaka till huset för att (Verb 2) till midnatt.

## Fotbollsmatchen
tags: Funny

God dag och välkomna till (Efternamn) Arena! Idag möts (Djur i plural 1) från (Stad 1) och (Djur i plural 2) från (Stad 2).

Domaren, (Pojknamn 1), blåser igång matchen. I minut (Tal 1) får spelaren (Pojknamn 2) bollen, dribblar förbi (Tal 2) motståndare och skjuter med sin (Kroppsdel).

"(Utrop)" Vilken chans! Målvakten, som inte ens såg bollen, kan inte göra något.

Supportrarna sjunger (Låt) medan en (Djur) springer in på planen och tar bollen.

Slutresultat: (Tal 3) lika. Spelarna kramas och publiken (Verb i presens). Det var (Namn) i mikrofonen, och kom ihåg: fotboll är som en låda full av (Substantiv i plural).

## Flyttdagen
tags: Funny

Idag är det flyttdagen. Pappa hyr en (Fordon) och anlitar (Pojknamn 1), som kallar sig "flyttspecialist".

Det första som ska ut är en (Möbel). Dörren är för smal, så vi måste använda fönstret, en (Verktyg) och (Tal 1) grannar.

I en kartong märkt "(Rum 1)" ligger (Substantiv i plural), ett (Klädesplagg) som tillhör mormor och min brors (Leksak 1).

När allt är klart vill (Pojknamn 1) ha (Tal 2) kronor och går. På vägen visslar han (Låt).

På kvällen sover vi på golvet i ett (Rum 2), tätt intill en (Leksak 2). Lägenheten är (Adjektiv), men vi saknar redan den gamla.

## Piratskatten
tags: Adventure, Kids; barnvänlig

Kapten (Efternamn) är en (Adjektiv 1) pirat på de sju haven. Hans skepp heter "Havets (Djur 1)", och besättningen består av (Tal 1) sjömän som bara kan (Verb).

En dag hittar de en skattkarta. Där står: "Gå (Tal 2) steg norrut, hoppa över en (Djur 2) och gräv bredvid en (Frukt)."

De gräver i (Tidsperiod) och hittar till slut en kista. I den finns varken guld eller juveler, utan en (Mat), (Substantiv i plural) och en lapp: "Tack för besöket. Hälsningar, (Namn)."

Kaptenen blir inte arg. Han ropar "(Utrop)" och äter upp hela skatten.

## Nyårsnatten
tags: Holiday, Funny

Varje nyår brukar min familj äta tolv druvor, en för varje klockslag vid midnatt. I år har faster (Flicknamn) bytt ut druvorna mot tolv (Frukt i plural). "Det är nyttigare", förklarar hon.

Morfar sätter en (Klädesplagg) på huvudet för lyckans skull. Strax före midnatt sitter alla vid bordet med mat i munnen, och klockan är på väg att (Verb).

Vid sista slaget ropar min kusin "(Utrop)" och (Namn) får nästan en (Frukt) i halsen. Sedan önskar vi oss saker: jag önskar mig (Substantiv i plural).

Enligt traditionen går man ut med en resväska för att få åka på resa. I år drömmer vi om att åka till (Land).

När vi kommer in har en (Djur) (Verb i supinum) bland druvorna som var kvar. Det blir ett (Adjektiv) år.

## Mormors hemliga recept
tags: Food, Funny; barnvänlig

Hela familjen vet att mormor (Flicknamn) gör en (Efterrätt) som alla älskar, men ingen känner till hennes hemliga recept. En dag gömmer sig (Pojknamn 2) bakom gardinen, helt tyst, för att se allt.

Först häller mormor (Tal) matskedar (Dryck) i skålen och en nypa (Material). Sedan sjunger hon (Låt) (Adverb) och dansar (Dans) tre gånger.

Till sist ger hon smeten en puss. "Är det där hemligheten?", frågar (Pojknamn 2) och kliver fram.

Mormor ler. "Såklart inte. Den riktiga hemligheten är att göra allt med mycket (Substantiv)."

## Måndagsmötet
tags: Funny

Varje måndag klockan (Tal 1) är det möte på kontoret. Idag kommer chefen, (Pojknamn), med en (Adjektiv) (Substantiv) och säger: "Jag har (Tal 2) nyheter."

Den första: från och med idag finns det en automat med (Dryck) på varje våning. Den andra: på fredag firar vi "Dagen för (Substantiv i plural)", och alla ska komma utklädda till en (Djur).

Under tiden (Verb i presens) (Pojknamn 2) från ekonomi på sin stol. Ingen förstår något, men alla nickar (Adverb).

Mötet varar i (Tidsperiod). Innan alla går påminner chefen: "Nästa måndag tar var och en med sig en (Mat)."

## En natt i tält
tags: Adventure, Funny

På campingsemestern tar familjen med sig ett tält, (Tal 1) ficklampor och en (Adjektiv 1) (Mat 1) till middagen.

Det tar (Tidsperiod) att sätta upp tältet, eftersom (Namn 1) har läst instruktionerna baklänges. När det är klart ser det ut som en (Substantiv). De gör upp en brasa och grillar en (Mat 2) och en (Frukt) över glöden.

När natten faller hör de ett ljud: "(Ljud)". De tittar efter med sina lampor och upptäcker en (Adjektiv 2) (Djur), och alla blir stela.

"Rör er inte", viskar (Namn 2). "Tänk om det är ett (Sagoväsen)?"

De skriker "(Utrop)" och rusar in i tältet, som rasar ihop över dem. De sover hoptryckta som (Substantiv i plural) i en ask.

Nästa morgon har någon (Verb i supinum) upp hela vårt fika.

## Pappa lagar mat
tags: Funny, Kids; barnvänlig

Mamma är bortrest och pappa meddelar stolt: "Idag lagar jag maten!" Han tar på sig ett förkläde med en bild av en (Djur), öppnar kokboken på sidan (Tal 1) och suckar.

Receptet säger: "Skär en (Grönsak) i små bitar, tillsätt ett glas (Dryck 1) och rör i (Tidsperiod)."

Pappa slänger allt i en kastrull, tillsätter (Tal 2) matskedar (Dryck 2) för säkerhets skull och sätter på musik: (Låt).

När alla äntligen sitter vid bordet ser maten ut som en (Substantiv). Min syster smakar och säger "(Utrop)". Jag smakar också. Maten är (Adjektiv), men jag äter upp allt så att pappa inte ska bli ledsen.

På kvällen beställer vi en (Mat) som hemkörning, och pappa lovar att använda mikron nästa gång.

## Överraskningsprovet
tags: School, Funny; barnvänlig

Det är måndag och (Namn 1) går leende in i klassrummet. Plötsligt säger läraren, herr (Efternamn): "Idag har vi ett överraskningsprov i (Skolämne)."

(Namn 1)s (Kroppsdel i plural) börjar skaka. Första frågan lyder: "Vem uppfann en (Substantiv 1)?" (Namn 1) funderar en stund och skriver: "Det var (Historisk person), år (Tal 1)."

Andra frågan är ännu svårare: "Förklara med egna ord vad en (Substantiv 2) är." (Namn 1) vet inte vad som ska stå och ritar en (Djur) med texten "(Hittepåord)".

När läraren samlar in proven brister han ut i skratt. "Din teckning är (Adjektiv)", säger han. "Betyg: (Tal 2)."

På eftermiddagen berättar (Namn 1) hemma att provet gick (Adverb).
