# Offisielle Fun Libs-historier på norsk (bokmål)

Hver historie er «## Tittel» (ny) eller «## [id] Tittel» (oppdaterer den raden), så en linje med «tags:» (emnene i
appen, på engelsk, og eventuelt «barnevennlig»), så teksten med luker som i redigeringen: (Adjektiv), (Navn 1).
Lag SQL med `node scripts/official-sql.mjs out.sql nb`. Lukene må være ordtyper spillet kjenner (src/game/nb/words.ts),
og testen i src/game/__tests__/official.test.ts sjekker det.

Spillet retter en/ei/et og adjektivendelser rundt svarene, men bare når ordene står rett ved siden av luka. Derfor:
- Bare tall på slutten gjentar samme svar: (Navn 1) to ganger er samme navn, (Navn) to ganger er to navn.
- Bruk (Guttenavn 1)/(Jentenavn 1) når «han»/«hun» viser til navnet senere.
- Ikke skriv et adjektiv mellom artikkel og substantivluke («en stor (Dyr)» blir «en stor ekorn»). Bruk en adjektivluke
  eller flytt adjektivet. Ikke vis tilbake til en substantivluke med «den/det» eller «sin/sitt».
- Ved eiendomsord og etter «den/det/hele» trengs bestemt form: (Kroppsdel i bestemt form), «hele (Dessert i bestemt form)».
- (Sted) har egen bestemt form («biblioteket», «stranda»): skriv «til (Sted)», «ved (Sted)», aldri en artikkel foran.
- (Utropsord) har med seg sitt eget utropstegn og (Sang) sine egne anførselstegn: skriv «(Utropsord)» og (Sang) uten
  ekstra tegn inni. Spillet fjerner punktum og komma etter «Hurra!» der det trengs.
- Adjektivluker etter «et», «den/det», «de», «mest», «noe», «Det var», et intetkjønnsord eller et flertallsord som
  «draktene var» får riktig endelse. Bruk (Substantiv i flertall)/(Dyr i flertall) osv. etter tall.

## Syttende mai
tags: Holiday, Kids; barnevennlig

Klokka (Tall 1) om morgenen våknet hele (By) av (Lyd) fra skolekorpset. Det var 17. mai, og (Navn 1) hoppet ut av senga.

Bunaden var blitt litt for liten siden i fjor, så (Navn 1) tok på seg en (Adjektiv 1) genser under og et par (Klesplagg i flertall) over. Det så nesten riktig ut.

I barnetoget gikk (Navn 1) rett bak en gutt som spilte (Instrument) så falskt at hundene i hele byen begynte å (Verb). Helt fremst gikk rektor og ropte «Hurra for (Navn 2)!», uten at noen skjønte hvorfor.

Etterpå spiste (Navn 1) (Tall 2) pølser og like mange is med smak av (Mat). Det var en (Adjektiv 2) idé.

Om kvelden lå (Navn 1) på sofaen, (Følelse) og stappmett, og hvisket: «(Utropsord) Neste år spiser jeg bare (Tall 3) pølser.»

## Hytteturen
tags: Funny, Adventure

Familien (Etternavn) skulle på hyttetur, og pappa hadde pakket bilen siden klokka (Tall). Takboksen var full av (Substantiv i flertall), og i baksetet satt (Navn) klemt mellom en (Dyr) og en kasse med (Mat).

Etter (Tidsrom 1) i bilen var de endelig framme. Hytta var mye mindre enn på bildene, og det luktet (Substantiv 1) inne.

«Ingen strøm og ingen internett», sa mamma (Adverb). «Nå skal vi kose oss på gamlemåten.»

De spilte kort i (Tidsrom 2), gikk på tur til et (Adjektiv 1) vann og fisket opp en gammel støvel, en (Substantiv 2) og en (Adjektiv 2) (Fisk).

Om natta hørte de (Lyd) fra utedoen. Pappa tok med seg lommelykta og en (Verktøy) og gikk ut for å se. Han kom tilbake (Tidsrom 3) senere, (Følelse) og uten tøfler.

«Vi snakker ikke om det», sa han. Neste år blir det Syden.

## Matpakken
tags: Food, School, Funny; barnevennlig

Mamma smører matpakke til (Navn 1) hver eneste morgen. Det er alltid to skiver med (Mat) og en (Frukt) som ingen spiser.

Men i dag var noe galt. Da (Navn 1) åpnet matboksen i storefri, lå det en (Adjektiv 1) (Substantiv) der, pakket inn i (Materiale).

Hele klassen samlet seg rundt. «Kanskje det er moderne kunst», sa (Jentenavn). «Kanskje det er et (Dyr) som sover», sa (Guttenavn).

Læreren, fru (Etternavn), kom bort og så (Adverb) på matpakken. Så tok hun en bit.

«(Utropsord)» sa hun. «Hvem har laget denne (Adjektiv 2) maten?»

Siden den dagen har hele klassen bestilt matpakke fra mamma til (Navn 1). Hun tar (Tall) kroner per skive og har kjøpt seg en (Kjøretøy).

## Værmeldingen
tags: Funny

God kveld, og velkommen til værmeldingen. Jeg heter (Navn) og står her i en (Adjektiv 1) (Klesplagg) fordi stylisten vår er syk.

I morgen blir det (Vær 1) i hele Sør-Norge, med innslag av (Vær 2) og flygende (Substantiv i flertall). Nordpå kan det komme opptil (Tall 1) centimeter med (Mat). Vi anbefaler alle å holde seg innendørs og (Verb).

På Vestlandet regner det, som vanlig. Det har regnet siden (Måned) i (Tall 2), og ingen husker lenger hvordan sola ser ut.

Lørdag får vi en (Adjektiv 2) og fin dag, men bare i (By), og bare mellom klokka (Tall 3) og et kvarter over.

Vi avslutter med et bilde fra en seer: et (Adjektiv 3) (Dyr) som sitter på taket av en bil og ser (Følelse) ut. Takk for oss, og husk paraplyen!

## Julebordet
tags: Holiday, Funny

Årets julebord ble holdt på et (Adjektiv 1) hotell i (By). Sjefen, (Navn 1), hadde pyntet seg med et slips formet som en (Substantiv) og en nisselue med (Tall) bjeller.

Til middag var det ribbe, (Mat) og en (Adjektiv 2) saus som smakte av (Drikke).

Etter maten holdt (Navn 2) fra regnskap en tale. Den varte i (Tidsrom) og handlet mest om (Dyr i flertall).

Så startet dansen. (Navn 1) danset (Dans) så (Adverb) at hele bordet med (Dessert) veltet. Resepsjonisten måtte komme med en (Verktøy) for å rydde opp.

Neste morgen sendte (Navn 1) en e-post til alle: «Takk for en (Adjektiv 3) kveld. Vi snakker aldri om det igjen.»

## Dugnaden
tags: Funny

Det var vårdugnad i borettslaget, og styreleder (Navn 1) hadde hengt opp en lapp: «Alle MÅ møte. Ta med (Verktøy) og godt humør.»

Klokka (Tall 1) stod (Tall 2) personer klare i bakgården. (Navn 2) fra tredje etasje hadde med seg en (Adjektiv 1) (Substantiv), men ingen skjønte hvorfor.

Først raket de løv. Så malte de den gamle benken (Farge). Til slutt fant de en (Adjektiv 2) (Dyr) under trampolinen. Dyret hadde visst bodd der siden (Måned).

(Navn 1) holdt en lang tale om (Substantiv i flertall) og fellesskap, mens alle andre spiste vafler med (Mat).

Det ble en (Adjektiv 3) dag. Neste år skal de visst (Verb) i stedet.

## Brunostkrisen
tags: Food, Funny

Det er krise i Norge: Butikkene er tomme for brunost.

«Dette er en (Adjektiv 1) dag for landet vårt», sier statsminister (Navn 1) på en pressekonferanse i (By 1).

Folk står i kø fra klokka (Tall 1) om morgenen. En mann fra (By 2) har byttet bort hele (Substantiv i bestemt form) mot én eneste skive.

Eksperter mener krisen skyldes en (Adjektiv 2) (Dyr) som har spist opp hele lageret. Dyret veier nå (Tall 2) kilo og nekter å flytte på seg.

I mellomtiden prøver folk å finne andre ting å ha på vaflene. Populære alternativer er (Mat), (Substantiv i flertall) og (Drikke).

«Det smaker ikke det samme», sier (Jentenavn), (Tall 3) år, mens hun (Verb i presens) nedover gata.

## Klasseturen
tags: School, Kids, Adventure; barnevennlig

Klasse 6B skulle på tur til (Sted), og lærer (Etternavn 1) hadde lovet at alt skulle gå (Adverb 1).

Det gjorde det ikke.

Først glemte (Navn 1) matpakken på bussen. Så fant (Navn 2) en (Adjektiv 1) (Insekt) og la den i lomma for å ta den med hjem.

Midt på dagen begynte det å (Verb 1). Hele klassen søkte ly under et (Adjektiv 2) tre, der de delte på noen (Mat i flertall).

På vei hjem sang de (Sang) (Tall 1) ganger på rad. Bussjåføren ble mer og mer (Følelse).

Da de kom tilbake til skolen, talte lærer (Etternavn 1) elevene. Det var (Tall 2) av dem. Om morgenen hadde det vært 24.

«Det går nok bra», sa hun (Adverb 2). «Noen har sikkert bare blitt igjen for å (Verb 2).»

## Kjærlighetsbrevet
tags: Romance, Funny

Kjære (Navn 1),

Helt siden jeg så deg for første gang i køen ved (Sted), har jeg ikke klart å tenke på noe annet. Du hadde på deg en (Adjektiv 1) (Klesplagg 1) og holdt en (Frukt) i hånda. Jeg ble helt (Følelse).

Øynene dine er som to (Adjektiv 2) (Substantiv i flertall), og latteren din høres ut som (Lyd).

Jeg drømmer om at vi en dag kan (Verb 1) sammen i (Land), spise (Mat) i solnedgangen og (Verb 2) til vi blir gamle.

Hvis du føler det samme, så møt meg ved (Bygning i bestemt form) klokka (Tall) i morgen. Jeg kommer til å ha på meg en (Klesplagg 2) og holde en (Dyr) i armene.

Din hemmelige beundrer,
(Navn 2)

## Bursdagsselskapet
tags: Kids, Funny; barnevennlig

(Navn 1) fylte (Tall 1) år og hadde invitert hele klassen i bursdag.

Mamma hadde bakt en kake formet som en (Dyr 1) og pyntet stua med (Tall 2) ballonger og en (Adjektiv 1) (Substantiv). (Navn 1) hadde på seg bursdagslue og et (Adjektiv 2) slips.

Først lekte de gjemsel. (Navn 2) gjemte seg så godt på (Rom i bestemt form) at ingen fant (Navn 2) før (Tidsrom) senere.

Så var det tid for kaka. Alle sang «Hurra for deg», og (Navn 1) blåste ut lysene så hardt at kremen havnet på (Substantiv i bestemt form).

Gavene var en (Instrument), et par (Klesplagg i flertall) og en (Dyr 2) i en eske med hull i lokket.

«Dette er en (Adjektiv 3) dag!» ropte (Navn 1) og (Verb i fortid) rundt i stua til alle gjestene var gått hjem.

## Skidagen
tags: School, Funny; barnevennlig

Det var skidag på skolen, og (Navn 1) hadde smurt skiene med (Mat 1) fordi skismøringen var borte.

Det var en (Adjektiv 1) idé. Skiene satt fast i snøen som (Substantiv i flertall), og (Navn 1) kom seg ingen vei.

Gymlæreren, kledd i en (Farge) (Klesplagg), suste forbi i (Tall) kilometer i timen og ropte «(Utropsord)».

Etter (Tidsrom) kom en (Dyr) bort og begynte å slikke på skiene. Til slutt måtte rektor komme med en (Kjøretøy) og trekke (Navn 1) ned bakken.

På vei hjem sa (Navn 1) (Adverb): «Neste år bruker jeg (Mat 2).»

## Fisketuren
tags: Adventure, Funny

Bestefar (Guttenavn) har fisket i (Tall 1) år og påstår at han en gang fikk en (Fisk 1) på størrelse med en (Kjøretøy).

I sommer fikk jeg bli med. Vi rodde ut på fjorden i en (Adjektiv 1) båt som lekket litt. Bestefar hadde med seg (Mat i flertall) som agn og en termos med (Drikke).

Vi satt der i (Tidsrom). Ingenting skjedde. Bestefar sang (Sang) for å lokke fisken.

Plutselig rykket det i snøret. Bestefar ropte «(Utropsord)» og dro og dro. Opp kom en (Adjektiv 2) (Substantiv), en (Klesplagg) og til slutt en bitteliten (Fisk 2).

«Den var mye større da den bet», sa bestefar (Adverb). Hjemme fortalte han alle at den var (Tall 2) meter lang.

## Kongen på besøk
tags: Funny, History; barnevennlig

Det var stor stas da kongen skulle besøke (By 1). Ordføreren, (Navn 1), hadde øvd på talen sin i (Tidsrom).

Hele byen var pyntet med flagg og (Substantiv i flertall). Skolekorpset hadde lært seg å spille (Sang) på (Instrument i flertall).

Da kongen gikk ut av bilen, snublet han i en (Adjektiv 1) (Dyr) som hadde lagt seg på den røde løperen.

«(Utropsord)» sa kongen. Så klappet han dyret og kalte det (Navn 2).

Etterpå spiste alle (Mat) og drakk (Drikke) i rådhuset. Kongen holdt en (Adjektiv 2) tale om (Hobby), og (Navn 1) (Verb i fortid) av glede.

Neste dag stod det i avisa: «Kongen fikk en ny venn i (By 1).»

## Morgenmøtet
tags: Funny

Hver mandag klokka (Tall 1) har vi morgenmøte på jobben. Sjefen, (Navn 1), starter alltid med å si at denne uka blir (Adjektiv 1).

I dag hadde (Navn 2) med seg en (Adjektiv 2) (Dyr 1) på møtet. Ingen sa noe om det.

Først snakket vi om (Substantiv i flertall) i (Tidsrom 1). Så viste (Navn 1) en presentasjon med (Tall 2) lysbilder om hvorfor vi må (Verb 1) mer.

Midt i presentasjonen begynte projektoren å (Verb 2). Det luktet (Mat) i hele rommet. (Navn 3) sovnet og snorket som en (Dyr 2).

Til slutt spurte sjefen om noen hadde spørsmål. (Navn 2) rakk opp hånda og spurte: «Når er det lunsj?»

Møtet varte i (Tidsrom 2). Neste mandag skal vi ha møte om møtene.

## Bestemors hemmelige vaffeloppskrift
tags: Food, Funny; barnevennlig

Du trenger:
– (Tall 1) egg
– en halv liter (Drikke 1)
– to kopper (Materiale)
– en klype (Mat 1)
– en (Adjektiv 1) (Frukt)

Visp eggene med en (Verktøy) til røra blir (Farge). Tilsett resten og la røra hvile i (Tidsrom), helst mens du (Verb i presens).

Varm opp vaffeljernet til det sier (Lyd). Stek vaflene til de får en (Adjektiv 2) farge.

Server med (Mat i flertall) og et glass (Drikke 2).

Bestemor sier at hemmeligheten er å (Verb) mens vaflene steker. Hun har aldri forklart hvorfor.

## Kattens dagbok
tags: Animals, Funny; barnevennlig

Kjære dagbok.

Dag (Tall 1) i fangenskap. Menneskene mine har igjen servert meg (Mat) til frokost. De tror ikke jeg merker det.

I dag dyttet jeg en (Substantiv) ned fra bordet. Mennesket ropte «(Utropsord)» og så (Adverb) på meg. Jeg så tilbake. Jeg vant.

Etter lunsj sov jeg i (Tidsrom 1) i en (Adjektiv 1) eske. Så sov jeg (Tidsrom 2) til i vinduskarmen.

Hunden i nabohuset, som heter (Navn), har begynt å (Verb 1). Det er under min verdighet å kommentere det.

I natt planlegger jeg å (Verb 2) klokka (Tall 2), rett ved siden av hodet til mennesket. Det blir en (Adjektiv 2) natt.

Til slutt: Jeg har sett en (Fugl) utenfor vinduet. Den må stoppes.

## Påskefjellet
tags: Holiday, Adventure

Hver påske drar familien (Etternavn) til fjells, og i år var intet unntak.

Vi pakket (Tall 1) appelsiner, (Tall 2) Kvikk Lunsj og en (Adjektiv 1) termos med (Drikke). Pappa insisterte på å ha med seg (Instrument i bestemt form).

Påskeaften gikk vi på ski i (Tidsrom). Mamma falt i en snøfonn og kom opp igjen med en (Dyr) på hodet.

Om kvelden løste vi påskekrim. Det var (Yrke i bestemt form) som hadde gjort det.

Første påskedag fant vi et påskeegg fylt med (Substantiv i flertall). Lillebror (Guttenavn) ble så (Følelse) at han måtte (Verb) i en halvtime.

Da vi kom hjem, var vi brune som (Mat i flertall).

## Supermamma
tags: Kids, Funny; barnevennlig

Ingen vet det, men mamma er egentlig en superhelt. Om dagen jobber hun som (Yrke). Om natta tar hun på seg en (Adjektiv 1) kappe og kaller seg (Superhelt 1).

Superkreftene hennes er (Substantiv i flertall), og hun kan (Verb) raskere enn lyset.

I går fikk hun beskjed om at en (Adjektiv 2) (Fantasivesen) hadde stjålet alt godteriet fra butikken i (By).

(Superhelt 1) fløy dit på en (Kjøretøy) og sa: «(Utropsord) Gi tilbake godteriet, ellers blir det ingen (Dessert) på deg!»

Skurken begynte å gråte og leverte alt tilbake.

Nå er mamma hjemme igjen og later som ingenting. Men jeg så at hun hadde (Mat) i håret.

## Langrennsreportasjen
tags: Funny

Velkommen til (By), der verdens beste langrennsløpere skal gå (Tall 1) kilometer i dag. Jeg heter (Navn 1), og ved siden av meg sitter ekspertkommentator (Navn 2).

Det er (Tall 2) minusgrader og (Vær) i løypa. Smøreteamene har visst brukt (Mat) under skiene.

Og der går starten! Den norske løperen (Guttenavn 1) går (Adverb 1) ut. Han har spist (Tall 3) vafler til frokost og ser (Følelse) ut.

Men hva skjer nå? En (Adjektiv 1) (Dyr) har kommet seg inn i løypa! Dyret løper (Adverb 2) ved siden av lederen!

«(Navn 2), hva tenker du?» «Dette har jeg aldri sett før, (Navn 1). Det minner meg om da jeg selv gikk på ski med (Klesplagg) på hodet.»

Mot slutten blir det spurt. (Guttenavn 1) kaster seg over målstreken og vinner med (Tidsrom)! Han feirer med å (Verb) foran kongen.

## Spøkelset på hytta
tags: Spooky, Kids; barnevennlig

Alle vet at det spøker på bestemors hytte utenfor (By). Om natta hører man (Lyd) fra loftet, og noen ganger lukter det (Mat) på kjøkkenet selv om ingen har laget mat.

I fjor bestemte (Navn 1) og (Navn 2) seg for å finne spøkelset. De tok med seg lommelykt, en (Verktøy) og (Tall) pølser, i tilfelle spøkelset var sultent.

Klokka tolv krøp de opp på loftet. Der, i et hjørne, satt et (Adjektiv 1) spøkelse med (Klesplagg) på hodet og (Verb i fortid).

«(Utropsord 1)» skrek (Navn 1).

«(Utropsord 2)» skrek spøkelset.

Det viste seg at spøkelset bare var bestefar, som hadde gjemt seg på loftet i (Tidsrom) for å slippe å (Verb).
