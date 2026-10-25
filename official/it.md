# Le storie ufficiali di Fun Libs in italiano

Ogni storia inizia con "## Titolo" (nuova) o "## [id] Titolo" (aggiorna quella riga), poi una riga "tags:" (i temi dell’app, in inglese,
ed eventualmente "adatta ai bambini"), poi il testo con gli spazi come nell’editor: (Aggettivo), (Nome 1). Crea l’SQL con
`node scripts/official-sql.mjs out.sql it`. Gli spazi devono essere tipi di parola che il gioco conosce (src/game/it/words.ts); il test
src/game/__tests__/official.test.ts lo controlla.

Regole di scrittura (il gioco sistema il/lo/l’/la, un/uno/una, al/allo/alla, del/della, quel/quella, mio/mia e gli aggettivi intorno a uno spazio):
- L’articolo prima di uno spazio-nome si scrive al maschile, e con la preposizione nella forma maschile contratta: "il", "un", "quel", "il mio",
  "al", "del", "dal", "nel", "sul". Il gioco mette la/una/quella/mia, alla, della, dalla, nella, sulla, l’, all’, uno, lo… secondo la
  risposta. Mai "la", "una", "lo", "l’", "alla" o "della" prima di uno spazio. Con "di" senza articolo scrivi "di (Bevanda)".
- Un aggettivo va subito dopo o subito prima del nome che descrive: "un (Animale) (Aggettivo)", "un (Aggettivo) (Animale)". Non scrivere mai
  a mano un aggettivo subito dopo uno spazio-nome. Con un soggetto scritto: "la casa era (Aggettivo)". Davanti al nome di una persona non
  mettere articoli; se serve l’accordo usa (Nome maschile) o (Nome femminile).
- I verbi non si coniugano: (Verbo) è l’infinito, (Verbo al presente) e (Verbo all’imperfetto) vanno solo dopo un soggetto singolare (lui/lei),
  (Verbo al participio passato) dopo "ha" o "hanno" e (Verbo al gerundio) dopo "stava".
- (Esclamazione) e (Canzone) portano la propria punteggiatura e le virgolette: «(Esclamazione)», "canta (Canzone)".
- Niente aggettivi o participi scritti a mano che devono accordarsi con uno spazio ("una (Frutta) avvelenata", "il (Sostantivo) è caduto"):
  il gioco non li corregge. Con "essere" usa un soggetto scritto o (Nome maschile)/(Nome femminile); altrimenti riformula con "avere".
- Con "di" e le quantità usa il plurale per le cose che si contano: "un sacchetto di (Caramella al plurale)". I paesi vanno con "in":
  "in (Paese)", mai "nel/del/dal (Paese)". "mio (Parente)" senza articolo; il gioco aggiunge "i miei" al plurale e toglie l’articolo
  da "il mio (Parente)" con zia, nonno, fratello…

## Il compleanno della nonna
tags: Kids, Funny; adatta ai bambini

Oggi è il compleanno della nonna (Nome femminile). Alle (Numero 1) tutta la famiglia è davanti alla sua porta. Lo zio (Nome maschile 1) porta un (Sostantivo) (Aggettivo) e un cesto pieno di (Sostantivo al plurale 1), e mia cugina arriva con un (Frutta) grande come un pallone.

La nonna spegne tutte le candeline in un colpo solo e desidera (Sostantivo al plurale 2). Tutti applaudono, tranne il cane, che di nascosto si mangia un (Dolce).

Poi c’è la musica. Lo zio (Nome maschile 1) balla il (Ballo) (Avverbio) e perde il suo (Indumento). La nonna ride per (Durata).

Prima di andare via ci fa promettere di venire travestiti da (Animale) l’anno prossimo. «(Esclamazione)», dice papà. Vedremo chi avrà il coraggio.

## La gita scolastica
tags: School, Animals, Kids; adatta ai bambini

La classe della maestra (Cognome 1) va in gita al (Luogo), e lei promette che andrà tutto (Avverbio).

Non è così. Appena scesi dal pullman, un (Animale 1) (Aggettivo) scappa dalla gabbia e porta via lo zaino di (Nome maschile 1). Dentro ci sono la merenda, un (Frutta) e tre (Sostantivo al plurale).

Tutti corrono dietro all’animale per (Durata). La maestra (Cognome 1) corre per ultima e grida «(Esclamazione)».

Alla fine il (Animale 1) restituisce lo zaino, ma tiene il (Cibo). Sul pullman del ritorno (Nome maschile 1) scrive sul quaderno: «Oggi ho imparato che gli (Animale al plurale) corrono più veloci di me.»

## Le previsioni del tempo
tags: Funny

Buonasera e benvenuti alle previsioni del tempo. Io sono (Nome) e questa sera indosso un (Indumento) (Aggettivo 1) perché la nostra stilista è malata.

Domani avremo (Meteo 1) su tutto il Paese, con tratti di (Meteo 2) e una pioggia di (Sostantivo al plurale). Al nord cadranno fino a (Numero 1) centimetri di (Materiale). Si consiglia di restare a casa e di provare a (Verbo).

Lungo la costa piove, come al solito. Va avanti da (Mese) e nessuno ricorda più che faccia abbia il sole.

Sabato avremo una giornata (Aggettivo 2), ma solo a (Città) e solo tra le (Numero 2) e le (Numero 3).

Per finire, la foto di uno spettatore: un (Animale) sul tetto di un’auto, con uno sguardo (Emozione). Grazie per l’attenzione e non dimenticate l’ombrello!

## La vigilia di Natale
tags: Holiday, Funny

Quest’anno la vigilia di Natale si festeggia dalla zia (Nome femminile), che ha decorato l’albero con (Sostantivo al plurale 1) e una stella di (Materiale).

Il menu prevede pesce, un (Cibo) e una zuppa (Colore) con il gusto di (Bevanda).

Prima di mangiare, il nonno (Nome maschile) fa un discorso che dura (Durata) e parla di (Sostantivo al plurale 2).

Poi arriva mio cugino travestito da (Creatura), e il gatto, spaventato, si rifugia sul (Mobile). Dopo cena tutti cantano (Canzone) (Avverbio).

Quando apriamo i regali, io ricevo un (Giocattolo) (Aggettivo 2) e mia sorella una (Verdura). Non si sa ancora chi sia rimasto più deluso.

## Il ragù di papà
tags: Food, Funny

Mio padre vuole preparare il ragù perfetto per tutta la famiglia. Indossa un (Indumento) (Colore), tira fuori una pentola enorme e comincia a cucinare ascoltando (Canzone).

Prima aggiunge un po’ di (Verdura), poi del (Cibo) e infine un (Frutta). «È la ricetta di mio nonno», dice serissimo.

Il piatto diventa così (Aggettivo 1) che i vicini, il postino (Nome maschile) e perfino un (Animale) vengono a vedere.

Quando ci mettiamo finalmente a tavola, il ragù è (Aggettivo 2), ma nessuno dice niente. Papà sorride, si toglie il grembiule e ordina un (Cibo 2) a domicilio.

## La lettera d’amore
tags: Romance, Funny

Ciao (Nome 1)!

Da quel giorno al (Luogo) non riesco a pensare ad altro. I tuoi occhi brillano come (Sostantivo al plurale) e il tuo sorriso mi ricorda un (Dolce).

Ogni mattina mi sveglio con la voglia di (Verbo 1). Sogno di andare a (Città) con te, di mangiare un (Cibo) al chiaro di luna e di (Verbo 2) finché non saremo vecchi.

Ti prometto un (Sostantivo) (Aggettivo) ogni giorno e di cantare (Canzone), anche se canto malissimo.

Con amore per sempre,
(Nome 2)

P.S. Se non rispondi entro (Giorno della settimana), racconto tutto a tuo (Parente).

## Il primo giorno di scuola
tags: School, Kids; adatta ai bambini

Oggi è il primo giorno di scuola di (Nome 1). Con una maglietta (Colore) e uno zaino pieno di (Sostantivo al plurale), (Nome 1) si avvia verso la scuola.

Alla porta aspetta la maestra (Cognome) con un gran sorriso. Fa l’appello e (Nome 1) deve presentarsi: «Mi chiamo (Nome 1), il mio passatempo preferito è il (Hobby) e il mio animale preferito è il (Animale).»

Alla ricreazione un compagno regala una (Caramella) a (Nome 1), che risponde con un «(Suono)» fortissimo. È l’inizio di una bella amicizia.

Sulla strada di casa (Nome 1) dice a suo (Parente): «Domani voglio (Verbo) ancora.» Ma prima bisogna dormire.

## Il viaggio in macchina
tags: Adventure, Funny

La famiglia (Cognome) parte alle (Numero 1) del mattino. Nel bagagliaio ci sono (Sostantivo al plurale), un (Animale domestico) nella sua gabbia e una borsa frigo piena di (Frutta al plurale).

Dopo (Durata 1) di viaggio il figlio più piccolo chiede: «Quanto manca?» e il papà risponde, calmissimo: «Quasi arrivati.»

Si fermano a (Città) per mangiare un (Cibo), ma il ristorante è chiuso. Allora mangiano un (Frutta) in macchina. La mamma mette la sua canzone preferita, (Canzone), e tutti cantano (Avverbio) finché non si fora una gomma.

Un (Mestiere) li aiuta a cambiare la ruota, ma ci mette (Durata 2), perché ha le mani che tremano.

A mezzanotte arrivano in albergo, stanchi, spettinati e senza (Sostantivo). Ma è il viaggio più bello della loro vita.

## Il diario del mio gatto
tags: Animals, Funny; adatta ai bambini

Caro diario,

Oggi mi sono svegliato alle (Numero) del mattino perché avevo fame. Il mio umano (Nome 1) dormiva come un (Animale), così gli sono salito sul (Parte del corpo).

Nella ciotola c’era un (Cibo 1), ma io volevo un (Cibo 2), quindi ho rovesciato la ciotola. Poi ho inseguito un (Insetto) per (Durata). Non ho preso niente, ma mi sono divertito moltissimo.

Nel pomeriggio ho dormito sul (Mobile 1) di (Nome 1). Di notte ho sentito uno strano rumore: «(Suono)». Mi sono nascosto sotto il (Mobile 2) fino al mattino.

Conclusione: (Nome 1) è un tipo (Aggettivo), ma voglio bene a (Nome 1) lo stesso. A domani.

## La festa di compleanno
tags: Kids, Funny; adatta ai bambini

Alla festa di compleanno di (Nome 1) tutti giocano al gioco delle sedie. Sotto una sedia ci sono (Caramella al plurale 1), (Caramella al plurale 2) e, per errore, un (Sostantivo).

Per primo tocca a (Nome 2), che si mette in testa un (Indumento) e comincia a girare. (Nome 2) gira così tanto che tutti ridono fino alle lacrime.

Poi (Nome 3) batte sul tavolo e fa cadere la torta. «(Esclamazione)», grida qualcuno.

Alla fine tutti trovano le caramelle, e un (Animale 2) di casa (Verbo al presente) per (Durata). La sera (Nome 1) dice che è stata la festa più bella del mondo, e tutti sono d’accordo.

## Il fantasma della vecchia casa
tags: Spooky, Kids; adatta ai bambini

Nel quartiere dicono tutti che un fantasma abita nella vecchia casa di via (Cognome). Una notte di (Meteo), (Nome 1) e (Nome 2) decidono di entrare con una torcia e un sacchetto di (Caramella al plurale).

La porta si apre cigolando: «(Suono)». Dentro ci sono ragnatele, un (Mobile) senza gambe e un odore di (Cibo).

All’improvviso appare il fantasma. È bianco, ha una voce da (Animale) e un (Indumento) in testa.

«Buuu!», dice. «Aspetto una visita da (Durata).»

I ragazzi si guardano. Allora (Nome 1) offre una (Caramella) al fantasma, che è così contento da insegnare loro a (Verbo 1). Da allora, ogni venerdì, i tre amici tornano nella vecchia casa a (Verbo 2) fino a mezzanotte.

## La partita di calcio
tags: Funny

Buongiorno a tutti e benvenuti allo stadio (Cognome)! Oggi gli (Animale al plurale 1) di (Città 1) affrontano gli (Animale al plurale 2) di (Città 2).

L’arbitro, (Nome maschile 1), fischia l’inizio. Al minuto (Numero 1) il giocatore (Nome maschile 2) riceve il pallone, dribbla (Numero 2) avversari e tira con il (Parte del corpo).

«(Esclamazione)» Che azione! Il portiere, che non ha nemmeno visto il pallone, non può fare niente.

I tifosi cantano (Canzone) mentre un (Animale) entra in campo e ruba il pallone.

Fine partita: (Numero 3) a (Numero 3). I giocatori si abbracciano e il pubblico (Verbo al presente). Per oggi è tutto: dalla tribuna stampa vi saluta (Nome). E ricordate: il calcio è come una scatola piena di (Sostantivo al plurale).

## Il trasloco
tags: Funny

Oggi è il giorno del trasloco. Papà noleggia un (Veicolo) e ingaggia (Nome maschile 1), che si presenta come «specialista in traslochi».

La prima cosa da portare giù è il (Mobile). Non passa dalla porta, quindi bisogna usare la finestra, un (Attrezzo) e (Numero 1) vicini.

In uno scatolone con scritto «(Stanza 1)» ci sono (Sostantivo al plurale), un (Indumento) della nonna e il (Giocattolo 1) di mio fratello.

Quando è tutto finito, (Nome maschile 1) chiede (Numero 2) euro e se ne va. Per strada fischietta (Canzone).

La sera dormiamo per terra nel (Stanza 2), stretti a un (Giocattolo 2). La casa è (Aggettivo), ma la vecchia ci manca già.

## Il tesoro del pirata
tags: Adventure, Kids; adatta ai bambini

Il capitano (Cognome) è il pirata più (Aggettivo 1) dei sette mari. La sua nave si chiama «Il (Animale 1) del mare» e l’equipaggio conta (Numero 1) marinai che sanno solo (Verbo).

Un giorno trovano una mappa del tesoro. C’è scritto: «Fa’ (Numero 2) passi verso nord, salta un (Animale 2) e scava accanto a un (Frutta).»

Scavano per (Durata) e alla fine trovano uno scrigno. Dentro non ci sono né oro né gioielli, ma un (Cibo), (Sostantivo al plurale) e un biglietto: «Grazie della visita. Cordiali saluti, (Nome).»

Il capitano non si arrabbia. Grida «(Esclamazione)» e si mangia tutto il tesoro.

## Il cenone di Capodanno
tags: Holiday, Funny

A Capodanno da noi si mangiano lenticchie e cotechino, perché portano soldi. Quest’anno però la zia (Nome femminile) ha sostituito le lenticchie con (Frutta al plurale). «È più sano», spiega.

Il nonno, per portare fortuna, indossa qualcosa di rosso: un (Indumento). Poco prima di mezzanotte tutti sono a tavola con la bocca piena, e l’orologio sta per (Verbo).

Al conto alla rovescia mio cugino grida «(Esclamazione)» e (Nome) rischia di strozzarsi con un (Frutta). Poi esprimiamo i desideri: io desidero (Sostantivo al plurale).

Secondo una vecchia tradizione, a mezzanotte si butta dalla finestra qualcosa di vecchio. Papà propone le foto delle vacanze in (Paese), ma la mamma non è d’accordo.

Quando torniamo a tavola, un (Animale) di casa ha (Verbo al participio passato) tutte le lenticchie rimaste. Sarà un anno (Aggettivo).

## La ricetta segreta della nonna
tags: Food, Funny; adatta ai bambini

Tutta la famiglia sa che la nonna (Nome femminile) prepara un (Dolce) che tutti adorano, ma nessuno conosce la sua ricetta segreta. Un giorno (Nome maschile 2) si nasconde dietro la tenda, zitto zitto, per vedere tutto.

Prima la nonna versa (Numero) cucchiai di (Bevanda) nella ciotola e un pizzico di (Materiale). Poi canta (Canzone) (Avverbio) e balla il (Ballo) tre volte.

Alla fine dà un bacio all’impasto. «È questo il segreto?», chiede (Nome maschile 2) uscendo dal nascondiglio.

La nonna sorride. «Ma certo che no. Il vero segreto è fare tutto con amore… e un (Sostantivo) nell’impasto.»

## La riunione del lunedì
tags: Funny

Ogni lunedì alle (Numero 1) del mattino c’è la riunione in ufficio. Oggi il capo, (Nome maschile), arriva con un (Sostantivo) (Aggettivo) e annuncia: «Ho (Numero 2) novità.»

La prima: da oggi a ogni piano c’è un distributore di (Bevanda). La seconda: venerdì si festeggia la «Giornata dei (Sostantivo al plurale)» e tutti devono venire travestiti da (Animale).

Intanto (Nome maschile 2) della contabilità (Verbo al presente) sulla sedia. Nessuno capisce niente, ma tutti annuiscono (Avverbio).

La riunione dura (Durata). Prima di andare, il capo ricorda: «Lunedì prossimo ognuno porta un (Cibo).»

## Una notte in tenda
tags: Adventure, Funny

Per il campeggio la famiglia porta una tenda, (Numero 1) torce e un (Cibo 1) (Aggettivo 1) per la cena.

Montare la tenda richiede (Durata), perché (Nome 1) ha letto le istruzioni al contrario. Alla fine sembra un (Sostantivo). Accendono un fuoco e arrostiscono un (Cibo 2) e un (Frutta) sulla brace.

Quando scende la notte sentono un rumore: «(Suono)». Vanno a controllare con le torce e scoprono un (Animale) (Aggettivo 2), e tutti restano immobili.

«Non muovetevi», sussurra (Nome 2). «E se fosse un (Creatura)?»

Gridano «(Esclamazione)» e corrono nella tenda, che crolla loro addosso. Dormono stretti come (Sostantivo al plurale) in una scatola.

La mattina dopo qualcuno ha (Verbo al participio passato) tutta la loro merenda.

## Papà cucina
tags: Funny, Kids; adatta ai bambini

La mamma è in viaggio e papà annuncia orgoglioso: «Oggi cucino io!» Indossa un grembiule con il disegno di un (Animale), apre il libro di ricette a pagina (Numero 1) e sospira.

La ricetta dice: «Tagliate un (Verdura) a pezzetti, aggiungete un bicchiere di (Bevanda 1) e mescolate per (Durata).»

Papà butta tutto in una pentola, aggiunge (Numero 2) cucchiai di (Bevanda 2) per sicurezza e mette la musica: (Canzone).

Quando finalmente tutti sono a tavola, il piatto sembra un (Sostantivo). Mia sorella assaggia e dice «(Esclamazione)». Assaggio anch’io. Il piatto è (Aggettivo), ma mangio tutto per non offendere papà.

La sera ordiniamo un (Cibo) a domicilio e papà promette di usare il microonde la prossima volta.

## L’interrogazione a sorpresa
tags: School, Funny; adatta ai bambini

È lunedì e (Nome 1) entra in classe sorridendo. All’improvviso il professor (Cognome) annuncia: «Oggi interrogazione a sorpresa di (Materia scolastica).»

Le (Parte del corpo al plurale) di (Nome 1) cominciano a tremare. La prima domanda è: «Chi ha inventato un (Sostantivo 1)?» (Nome 1) ci pensa un attimo e scrive: «È stato (Personaggio storico), nel (Numero 1).»

La seconda domanda è ancora più difficile: «Spiega con parole tue che cos’è un (Sostantivo 2).» (Nome 1) non sa cosa scrivere e disegna un (Animale) con la scritta «(Parola buffa)».

Quando il professore ritira i compiti, scoppia a ridere. «Un disegno così (Aggettivo) non l’avevo mai visto», dice. «Voto: (Numero 2).»

Il pomeriggio (Nome 1) racconta a casa che l’interrogazione è andata (Avverbio).
