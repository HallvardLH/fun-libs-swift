// Function: generate-lib
// Writes a new Fun Libs story from a short idea with OpenAI. Used by the app and the website.
// GET with the user's access token: { plus, limit, left } for the user's plan.
// POST { idea: string, kidFriendly?: boolean, length?: "short" | "medium" | "long", language?: "en" | "nb" | "es" | "de" | "pt" | "fr" }:
//   { title, text, left, plus } where `text` uses the editor's "(Adjective)" blank syntax, in `language` (English by default).
// Error messages come back in `language` too.
// Secrets: OPENAI_API_KEY, REVENUECAT_SECRET_KEY to recognise Fun Libs Plus subscribers, and optionally
// AI_TESTER_EMAILS (comma-separated) for accounts that get the Plus limit without subscribing.

import OpenAI from "npm:openai@7.24.0";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.117.2";

const MODEL = "gpt-5.5";
const MAX_IDEA_LENGTH = 300;

// Free accounts get 2 AI stories and Plus subscribers 100, per calendar month (UTC).
// Keep in sync with FREE_AI_LIMIT and PLUS_AI_LIMIT in both clients' ai.ts.
const FREE_LIMIT = 2;
const PLUS_LIMIT = 100;
// The RevenueCat entitlement that Fun Libs Plus unlocks.
const PLUS_ENTITLEMENT = "plus";

// Keep in sync with src/game/quality.ts, so generated stories are never hidden as low quality.
const MIN_LETTERS = 40;
const MIN_LETTERS_PER_BLANK = 4;
const MIN_BLANKS = 4;
const MAX_BLANKS = 30;

const LENGTHS = {
  short: "60 to 110 words, with 6 to 9 blanks",
  medium: "100 to 170 words, with 10 to 14 blanks",
  long: "160 to 260 words, with 16 to 22 blanks",
} as const;
type Length = keyof typeof LENGTHS;

// The app's languages (its i18n Language type). Older apps and the website send none, which means English.
type Language = "en" | "nb" | "es" | "de" | "pt" | "fr" | "sv" | "da" | "it" | "nl" | "hi" | "zh" | "ja" | "id" | "ko" | "vi" | "tr" | "bn" | "ru" | "pl" | "uk" | "th" | "mr" | "ta" | "te" | "fil" | "sw" | "ms";

// Added to the instructions for stories that aren't in English. The blank types follow the app's editor in that language
// (create.blankTypes in src/i18n/nb.ts, es.ts, de.ts, pt.ts, fr.ts, sv.ts, da.ts, it.ts and nl.ts); the placement rules keep answers from clashing with gendered words around them.
const LANGUAGE_NOTES: Record<Language, string> = {
  en: "",
  nb: `

Language: write the title, the story, the blanks and any "message" in Norwegian (Bokmål).
- Instead of the English word types above, use these, as written: (Adjektiv), (Substantiv), (Substantiv i flertall), (Verb), (Verb i fortid), (Adverb), (Navn), (Sted), (Dyr), (Mat), (Drikke), (Følelse), (Yrke), (Lyd), (Klesplagg), (Vær), (Tall), (Superhelt), (Historisk person), (Instrument), (Materiale).
- Norwegian nouns and adjectives change with gender and definiteness, and players type an answer without seeing the sentence. The game fixes en/ei/et and the adjective endings around the answers when it knows the noun, so write them as usual ("en (Adjektiv) (Dyr)" is fine), but keep an adjective blank right between the article and the noun blank or right before a noun written in the story. After "var/er" an adjective blank takes the neuter form if the subject is a neuter noun, so it works with a noun blank or a written noun before it.`,
  es: `

Language: write the title, the story, the blanks and any "message" in Spanish. Use neutral Latin American Spanish: "tú" (never "vosotros"), and words that are understood across the Spanish-speaking world.
- Instead of the English word types above, use these, as written: (Adjetivo), (Sustantivo), (Sustantivo en plural), (Verbo), (Verbo en pasado), (Verbo en gerundio), (Adverbio), (Nombre), (Lugar), (Animal), (Comida), (Bebida), (Emoción), (Profesión), (Sonido), (Prenda), (Clima), (Número), (Superhéroe), (Personaje histórico), (Instrumento), (Material).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Verbo) only for an infinitive ("quiere (Verbo)", "empezó a (Verbo)"), (Verbo en gerundio) for -ando/-iendo ("está (Verbo en gerundio)") and (Verbo en pasado) only right after a singular he/she subject ("(Nombre) (Verbo en pasado)"). Never use a blank for any other conjugated form.
- (Lugar) comes with its own article ("la biblioteca", "el parque"), so write "fue a (Lugar)" and never put el, la, al or del right before it.
- Spanish nouns and adjectives have gender and number. The game fixes un/una, el/la and adjective endings around the answers, so write them as usual next to a noun or adjective blank, but keep an adjective blank right before or after the noun it describes ("una (Adjetivo) (Animal)", "un (Animal) (Adjetivo)").`,
  pt: `

Language: write the title, the story, the blanks and any "message" in neutral Portuguese that reads naturally in both Brazil and Portugal: spelling of the 1990 agreement, words both countries use (avoid "ônibus/autocarro", "celular/telemóvel", "café da manhã/pequeno-almoço", "time/equipa", "trem/comboio" and similar), no gerunds ("cantando"/"a cantar"), and no "tu" or "você" (tell the story in the third person or "nós").
- Instead of the English word types above, use these, as written: (Adjetivo), (Substantivo), (Substantivo no plural), (Verbo), (Verbo no passado), (Advérbio), (Nome), (Lugar), (Animal), (Comida), (Bebida), (Emoção), (Profissão), (Som), (Roupa), (Clima), (Número), (Super-herói), (Personagem histórica), (Instrumento), (Material).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Verbo) only as an infinitive ("quer (Verbo)", "começou a (Verbo)") and (Verbo no passado) only right after a singular he/she subject ("(Nome) (Verbo no passado)"). Never use a blank for any other conjugated form.
- (Lugar) is a noun without an article. Write the article in the masculine form with the preposition: "foi ao (Lugar)", "mora no (Lugar)", "voltou do (Lugar)", "passou pelo (Lugar)", and "o (Animal)", "um (Animal)". The game turns it into a/à/na/da/pela/uma for the answer. Never write "à", "na", "da" or a feminine article before a blank.
- Keep an adjective blank right before or after the noun it describes ("uma (Adjetivo) (Animal)", "um (Animal) (Adjetivo)"), or after a written noun and "era/estava" ("a casa era (Adjetivo)"). Never write an adjective by hand right after a noun blank.`,
  fr: `

Language: write the title, the story, the blanks and any "message" in standard French that reads naturally in France, Belgium, Switzerland and Quebec, informal "tu" when the story addresses someone. Use typographic apostrophes (’) and « guillemets » for quotes.
- Instead of the English word types above, use these, as written: (Adjectif), (Nom commun), (Nom commun au pluriel), (Verbe), (Verbe à l’imparfait), (Verbe en -ant), (Adverbe), (Prénom), (Lieu), (Animal), (Plat), (Boisson), (Émotion), (Métier), (Bruit), (Vêtement), (Météo), (Nombre), (Super-héros), (Personnage historique), (Instrument), (Matériau).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Verbe) only as an infinitive ("veut (Verbe)", "commence à (Verbe)"), (Verbe en -ant) only after "en" ("il est parti en (Verbe en -ant)") and (Verbe à l’imparfait) only right after a singular he/she subject ("(Prénom) (Verbe à l’imparfait) toute la journée"). Never use a blank for any other conjugated form.
- French nouns have a gender and start with a vowel or a consonant. The game picks le/la/l', un/une, ce/cet/cette, mon/ma and the adjective endings for the answer, but it needs the article written in the MASCULINE form, and with a preposition as au/du: "le (Animal)", "un (Animal)", "ce (Animal)", "mon (Animal)", "il va au (Lieu)", "il revient du (Lieu)", "au (Pays)" ("en France", "au Canada"). Never write la, une, cette, ma, à la, de la, l' or d' before a blank. For "de" with no article write "de (Boisson)" (the game gives d'eau).
- Keep an adjective blank right before or after the noun it describes ("un (Adjectif) (Animal)", "un (Animal) (Adjectif)"), or after a written noun and "était" ("la maison était (Adjectif)"). Never write an adjective by hand right after a noun blank.`,
  de: `

Language: write the title, the story, the blanks and any "message" in German (standard German, informal "du").
- Instead of the English word types above, use these, as written: (Adjektiv), (Substantiv), (Substantiv im Plural), (Verb), (Verb im Präteritum), (Verb mit -end), (Adverb), (Name), (Ort), (Tier), (Essen), (Getränk), (Gefühl), (Beruf), (Geräusch), (Kleidungsstück), (Wetter), (Zahl), (Superheld), (Historische Person), (Instrument), (Material).
- German nouns have a gender and case, and players type an answer without seeing the sentence. The game picks der/die/das, ein/eine and the adjective endings for the answer, but it needs the article written in the MASCULINE form of the case the sentence needs: nominative "der/ein", accusative "den/einen", dative "dem/einem" (also "im", "zum", "vom", "beim", "am", "ins"), genitive "des/eines". Write "Sie spielt mit dem (Tier)", "Er sah einen (Tier)", "Der (Tier) schläft", never "mit der" or "eine" before a noun blank.
- Put an attributive adjective blank right between the article and the noun blank ("einen (Adjektiv) (Tier)"). Predicative adjectives need nothing special ("Das Tier ist (Adjektiv)").
- Use (Ort) as a noun after a preposition ("im (Ort)", "zum (Ort)"), not on its own. Use (Verb) only as an infinitive ("will (Verb)"), (Verb im Präteritum) only right after a singular he/she subject ("(Name) (Verb im Präteritum) laut"), and never put a verb blank where a different verb form or word order would be needed. Avoid separable verbs.`,
  sv: `

Language: write the title, the story, the blanks and any "message" in Swedish (standard Swedish, informal "du").
- Instead of the English word types above, use these, as written: (Adjektiv), (Substantiv), (Substantiv i plural), (Verb), (Verb i preteritum), (Verb i supinum), (Adverb), (Namn), (Plats), (Djur), (Mat), (Dryck), (Känsla), (Yrke), (Ljud), (Klädesplagg), (Väder), (Tal), (Superhjälte), (Historisk person), (Instrument), (Material).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Verb) only as an infinitive ("vill (Verb)", "började (Verb)"), (Verb i supinum) only right after "har"/"hade" ("hon har (Verb i supinum)") and (Verb i preteritum) only right after a singular he/she subject ("(Namn) (Verb i preteritum) högt"). Never use a blank for any other conjugated form.
- Swedish nouns are en-words or ett-words. The game fixes en/ett, den/det, min/mitt and the adjective endings around the answers when it knows the noun, so write the determiner in the en-form as usual ("en (Djur)", "den (Substantiv)", "min (Djur)") and keep an adjective blank right between the determiner and the noun blank, or right before a noun written in the story. Never write an adjective by hand right after a noun blank.`,
  da: `

Language: write the title, the story, the blanks and any "message" in Danish (standard Danish, informal "du").
- Instead of the English word types above, use these, as written: (Tillægsord), (Navneord), (Navneord i flertal), (Udsagnsord), (Udsagnsord i datid), (Udsagnsord i tillægsform), (Biord), (Navn), (Sted), (Dyr), (Mad), (Drikkevare), (Følelse), (Job), (Lyd), (Tøj), (Vejr), (Tal), (Superhelt), (Historisk person), (Instrument), (Materiale).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Udsagnsord) only as an infinitive ("vil (Udsagnsord)", "begyndte at (Udsagnsord)"), (Udsagnsord i tillægsform) only right after "har"/"havde" and (Udsagnsord i datid) only right after a singular he/she subject ("(Navn) (Udsagnsord i datid) højt"). Never use a blank for any other conjugated form.
- Danish nouns are en-words or et-words. The game fixes en/et, den/det, min/mit and the adjective endings around the answers when it knows the noun, so write the determiner in the en-form as usual ("en (Dyr)", "den (Navneord)", "min (Dyr)") and keep an adjective blank right between the determiner and the noun blank, or right before a noun written in the story. Never write an adjective by hand right after a noun blank.`,
  it: `

Language: write the title, the story, the blanks and any "message" in Italian (standard Italian, informal "tu" when the story addresses someone). Use typographic apostrophes (’) and « » for quotes.
- Instead of the English word types above, use these, as written: (Aggettivo), (Sostantivo), (Sostantivo al plurale), (Verbo), (Verbo all’imperfetto), (Verbo al participio passato), (Verbo al gerundio), (Avverbio), (Nome), (Luogo), (Animale), (Cibo), (Bevanda), (Emozione), (Mestiere), (Suono), (Indumento), (Meteo), (Numero), (Supereroe), (Personaggio storico), (Strumento musicale), (Materiale).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Verbo) only as an infinitive ("vuole (Verbo)", "ha iniziato a (Verbo)"), (Verbo al participio passato) only right after "ha"/"hanno" ("lei ha (Verbo al participio passato)"), (Verbo al gerundio) only in "stava (Verbo al gerundio)" style and (Verbo all’imperfetto) only right after a singular he/she subject ("(Nome) (Verbo all’imperfetto) tutto il giorno"). Never use a blank for any other conjugated form.
- Italian nouns have a gender and start with a vowel, a consonant or s+consonant. The game picks il/lo/l'/la, un/uno/una, quel/quello/quella, mio/mia, the contractions (al, allo, alla, all', del, della, nel, sul, dal…) and the adjective endings for the answer, but it needs the article written in the MASCULINE form, and with a preposition as the masculine contraction: "il (Animale)", "un (Animale)", "quel (Animale)", "il mio (Animale)", "va al (Luogo)", "torna dal (Luogo)", "vive nel (Luogo)", "sul (Mobile)", "il tetto del (Edificio)". Never write la, una, lo, l', alla, della, nella, dalla or sulla before a blank. Never write an article before (Nome).
- Keep an adjective blank right before or after the noun it describes ("un (Aggettivo) (Animale)", "un (Animale) (Aggettivo)"), or after a written noun and "era" ("la casa era (Aggettivo)"). Never write an adjective by hand right after a noun blank.`,
  nl: `

Language: write the title, the story, the blanks and any "message" in Dutch (standard Dutch, informal "je" when the story addresses someone).
- Instead of the English word types above, use these, as written: (Bijvoeglijk naamwoord), (Zelfstandig naamwoord), (Zelfstandig naamwoord in het meervoud), (Werkwoord), (Werkwoord in de verleden tijd), (Werkwoord in het voltooid deelwoord), (Bijwoord), (Naam), (Plek), (Dier), (Eten), (Drinken), (Gevoel), (Beroep), (Geluid), (Kleding), (Weer), (Getal), (Superheld), (Historisch figuur), (Muziekinstrument), (Materiaal).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for the subject. Use (Werkwoord) only as an infinitive ("wil (Werkwoord)", "begon te (Werkwoord)"), (Werkwoord in het voltooid deelwoord) only right after "heeft"/"had" ("ze heeft (Werkwoord in het voltooid deelwoord)") and (Werkwoord in de verleden tijd) only right after a singular he/she subject ("(Naam) (Werkwoord in de verleden tijd) hard"). Never use a blank for any other conjugated form, and avoid separable verbs.
- Dutch nouns are de-words or het-words. The game fixes de/het, deze/dit, die/dat, elke/elk and the adjective endings around the answers when it knows the noun, so write the determiner in the de-form as usual ("de (Dier)", "deze (Zelfstandig naamwoord)", "elke (Dier)"; "een" never changes) and keep an adjective blank right between the determiner and the noun blank, or right before a noun written in the story ("een (Bijvoeglijk naamwoord) (Dier)"). Predicative adjectives need nothing special ("Het dier is (Bijvoeglijk naamwoord)"). Never write an adjective by hand right after a noun blank.`,
  hi: `

Language: write the title, the story, the blanks and any "message" in Hindi, in Devanagari: natural everyday Hindi (Hindustani) as spoken across North India, with the English loanwords Indians commonly use, informal "tum" when the story addresses someone. End sentences with the danda "।". Set the story in India unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (विशेषण), (संज्ञा), (संज्ञा बहुवचन), (क्रिया), (क्रियाविशेषण), (नाम), (लड़के का नाम), (लड़की का नाम), (जगह), (जानवर), (खाना), (पेय), (भावना), (पेशा), (आवाज़), (कपड़ा), (मौसम), (संख्या), (सुपरहीरो), (ऐतिहासिक व्यक्ति), (वाद्य यंत्र), (सामग्री).
- Players type an answer without seeing the sentence, and Hindi verbs agree with the gender of their subject (and, after "ने", of their object). So a noun blank or (नाम) must never be the subject of a verb or hand-written adjective that shows gender (था/थी, रहा/रही, गया/गई, -ता/-ती): put it after a postposition ("(जानवर) ने केला खाया", "(नाम) को भूख लगी", "(जगह) में"), or use it only with "है/हैं" ("मेज़ पर एक (संज्ञा) है"). If the object of a "ने" sentence is a blank, add "को": "दादी ने (जानवर) को पकड़ा". For characters who act, use (लड़के का नाम 1) or (लड़की का नाम 1) and write the verbs in that gender.
- The game fixes the words around the answers: write का, मेरा, उसका, अपना and adjectives in -आ right before a noun blank in the masculine singular ("राजा का (संज्ञा)", "मेरा (जानवर)", "एक बड़ा (संज्ञा)") and a noun blank before a postposition as it is ("(जानवर) ने", "(जगह) में"); the game gives की/के, मेरी/मेरे and the oblique form ("घोड़े ने"). Keep an adjective blank right before the noun it describes, or before a written था/थी/है ("खाना (विशेषण) था"). Never write an adjective by hand right after a noun blank.
- (क्रिया) is the infinitive in -ना ("उसे (क्रिया) पसंद है"). For other forms glue a suffix to the blank: "(क्रिया)ने लगा", "(क्रिया)ने के लिए", "(क्रिया)कर", "(क्रिया)ते हुए". Never use a blank for a past tense form.`,
  zh: `

Language: write the title, the story, the blanks and any "message" in Simplified Chinese (standard Mandarin, as used in mainland China and Singapore), with Chinese punctuation (，。！？“”). Set the story in a Chinese-speaking setting unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (形容词), (名词), (动词), (副词), (名字), (男孩名字), (女孩名字), (地方), (动物), (食物), (饮料), (心情), (职业), (声音), (衣服), (天气), (数字), (超级英雄), (历史人物), (乐器), (材料).
- Chinese has no plurals, so there is no plural word type. Write 的 and 地 yourself: "(形容词)的(动物)", "(副词)跑了". Before a noun blank write 个 as the measure word ("一个(动物)", "两个(名词)", "这个(食物)"); the game swaps in the right one (一只猫, 两本书).
- (动词) is a plain verb: use it where any verb works on its own ("开始(动词)", "想(动词)", "一边(动词)一边…"), never with an object the verb may not take.
- (感叹词) answers bring their own "！": write “(感叹词)” without adding punctuation.`,
  ja: `

Language: write the title, the story, the blanks and any "message" in natural Japanese (casual narration, plain form; polite です/ます only in dialogue that calls for it), with Japanese punctuation (、。！？「」). Set the story in Japan unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (形容詞), (名詞), (動詞), (動詞の過去形), (副詞), (名前), (男の子の名前), (女の子の名前), (場所), (動物), (食べ物), (飲み物), (気持ち), (職業), (音), (服), (天気), (数字), (スーパーヒーロー), (歴史上の人物), (楽器), (素材).
- Players type an answer without seeing the sentence, so verbs can't be conjugated for them. Use (動詞) only where the dictionary form fits ("(動詞)のが好き", "(動詞)ことにした", "(動詞)ために") and (動詞の過去形) only where the plain past fits ("(動詞の過去形)ら", "(動詞の過去形)ことがある", or at the end of a plain-form sentence). Never use a blank for the て-form or ます-form.
- Put an adjective blank right before a noun ("(形容詞)ネコ") or before です ("とても(形容詞)です"); the game adds な or の after a な-adjective before a noun. Never write な, の or だった right after an adjective blank, and never conjugate it (no -くて, -かった, -すぎる).
- (感嘆詞) answers bring their own "！": write 「(感嘆詞)」 without adding punctuation. (映画) and (歌) answers bring their own 『』 or 「」.`,
  id: `

Language: write the title, the story, the blanks and any "message" in Indonesian: natural, friendly everyday Bahasa Indonesia (not stiff formal language, not heavy slang), "kamu" when the story addresses someone. Set the story in Indonesia unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (Kata sifat), (Kata benda), (Kata benda jamak), (Kata kerja), (Kata keterangan), (Nama), (Nama laki-laki), (Nama perempuan), (Tempat), (Hewan), (Makanan), (Minuman), (Perasaan), (Pekerjaan), (Suara), (Pakaian), (Cuaca), (Angka), (Pahlawan super), (Tokoh sejarah), (Alat musik), (Bahan).
- Before a noun blank that needs a classifier write "sebuah", or "buah" after a number ("sebuah (Hewan)", "dua buah (Makanan)"); the game turns it into seekor, seorang, sepiring… for the answer. Adjective blanks come after the noun as usual ("seekor kucing (Kata sifat)", "rumah yang (Kata sifat)").
- (Kata kerja) is the verb as used in a sentence (menari, berlari, makan): put it where any verb fits ("mulai (Kata kerja)", "suka (Kata kerja)", "sambil (Kata kerja)").`,
  ko: `

Language: write the title, the story, the blanks and any "message" in natural Korean. Narrate in the plain written style (해라체: "~했다"); dialogue as people really talk. Set the story in Korea unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (형용사), (명사), (동사), (부사), (이름), (남자 이름), (여자 이름), (장소), (동물), (음식), (음료), (기분), (직업), (소리), (옷), (날씨), (숫자), (슈퍼히어로), (역사 인물), (악기), (재료).
- Glue particles straight onto a blank in either form ("(동물)이", "(음식)를", "(이름)은", "(장소)으로", "(이름)아" when calling someone); the game picks 이/가, 을/를, 은/는, 으로/로, 아/야 for the answer.
- (형용사) and (기분) are the form that goes before a noun ("큰", "신난"): use them only right before a noun ("(형용사) 고양이"). (동사) is the dictionary form; glue only these endings to it: 고, 기, 는, 지, 게 ("(동사)고 싶었다", "(동사)기 시작했다", "(동사)는 것을 좋아했다"). Never another conjugation.
- (감탄사) answers bring their own "!": write "(감탄사)" with nothing added.`,
  vi: `

Language: write the title, the story, the blanks and any "message" in natural, friendly Vietnamese that reads well in both the North and the South (avoid strongly regional words). Set the story in Vietnam unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (Tính từ), (Danh từ), (Động từ), (Trạng từ), (Tên), (Tên con trai), (Tên con gái), (Địa điểm), (Con vật), (Món ăn), (Đồ uống), (Cảm xúc), (Nghề nghiệp), (Âm thanh), (Quần áo), (Thời tiết), (Số), (Siêu anh hùng), (Nhân vật lịch sử), (Nhạc cụ), (Chất liệu).
- Before a noun blank that needs a classifier write "cái" ("một cái (Con vật)", "hai cái (Món ăn)"); the game turns it into con, quả, chiếc… for the answer. Adjective blanks come after the noun as usual ("con mèo (Tính từ)", "rất (Tính từ)").
- (Câu cảm thán) answers bring their own "!": write "(Câu cảm thán)" with nothing added.`,
  tr: `

Language: write the title, the story, the blanks and any "message" in natural, friendly Turkish (standard Istanbul Turkish, "sen" when the story addresses someone). Set the story in Türkiye unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (Sıfat), (İsim), (Fiil), (Zarf), (Ad), (Erkek adı), (Kız adı), (Yer), (Hayvan), (Yemek), (İçecek), (Duygu), (Meslek), (Ses), (Giysi), (Hava), (Sayı), (Süperkahraman), (Tarihi kişi), (Çalgı), (Malzeme).
- Glue case and plural endings straight onto a blank in either harmony form, without an apostrophe: "(Yer)de", "(Yer)den", "(Yer)e", "(Hayvan)ı", "(Hayvan)ın", "(Hayvan)la", "(Hayvan)lar"; the game fits them to the answer (okulda, kediye, Ali'ye). Never glue any other suffix (no possessives like "(Hayvan)ım", no verb endings).
- (Fiil) is the infinitive (dans etmek): use it alone ("(Fiil) istedi", "(Fiil) için") or with "e", "ı" or "ten" glued on ("(Fiil)e başladı", "(Fiil)ı sever", "(Fiil)ten korktu"). Never another verb form. Adjectives come before the noun ("(Sıfat) bir kedi").
- (Ünlem) answers bring their own "!": write "(Ünlem)" with nothing added.`,
  bn: `

Language: write the title, the story, the blanks and any "message" in standard colloquial Bengali (চলিত ভাষা) in Bengali script, using words that read the same in West Bengal and Bangladesh (avoid pairs like জল/পানি, নমস্কার/সালাম). Use "তুমি" when the story addresses someone and the danda "।" to end sentences. Set the story in Bengal unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (বিশেষণ), (বিশেষ্য), (ক্রিয়া), (ক্রিয়া-বিশেষণ), (নাম), (ছেলের নাম), (মেয়ের নাম), (জায়গা), (প্রাণী), (খাবার), (পানীয়), (অনুভূতি), (পেশা), (আওয়াজ), (পোশাক), (আবহাওয়া), (সংখ্যা), (সুপারহিরো), (ঐতিহাসিক ব্যক্তি), (বাদ্যযন্ত্র), (উপকরণ).
- Glue case endings straight onto a noun or name blank, in any of their forms: "(প্রাণী)র", "(জায়গা)তে", "(প্রাণী)রা", "(প্রাণী)দের", "(প্রাণী)কে", "(প্রাণী)টা", "(প্রাণী)গুলো"; the game picks -এর/-র/-য়ের, -এ/-য়/-তে and so on for the answer.
- (ক্রিয়া) is the -তে form ("নাচতে"): use it only where that fits ("(ক্রিয়া) শুরু করল", "(ক্রিয়া) চাইল", "(ক্রিয়া) ভালোবাসে"). Never another verb form.
- (চিৎকার) answers bring their own "!": write "(চিৎকার)" with nothing added.`,
  ru: `

Language: write the title, the story, the blanks and any "message" in natural Russian, informal "ты" when the story addresses someone, with « » quotes and the em dash for dialogue. Set the story in Russia unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (Прилагательное), (Существительное), (Существительное во мн. ч.), (Глагол), (Наречие), (Имя), (Мужское имя), (Женское имя), (Место), (Животное), (Еда), (Напиток), (Чувство), (Профессия), (Звук), (Одежда), (Погода), (Число), (Супергерой), (Историческая личность), (Музыкальный инструмент), (Материал).
- Players type nouns and adjectives in the nominative and the game declines them. It reads the case from the preposition right before the blank (в, на, о, при: prepositional; с, под, над, перед, за: instrumental; к, по: dative; без, для, до, из, от, у, после: genitive; про, через: accusative). Where that isn't enough, write a case marker right before the blank, which players never see: {в} accusative ("съел {в}(Еда)", "поехал в {в}(Место)"), {р} genitive ("нет {р}(Существительное)"), {д} dative, {т} instrumental, {п} prepositional. A blank with no preposition or marker stays nominative.
- Verbs agree with their subject in the past tense, and the player can't see it: a noun blank must not be the subject of a past-tense verb ("(Животное) прыгнул" is wrong). Tell those parts in the present tense ("Вдруг входит (Животное)") or make a written character or a (Мужское имя)/(Женское имя) the subject. Plural noun blanks only in the nominative, or after в/на/о, с or к/по.
- Put an adjective blank right before the noun blank it describes ("о (Прилагательное) (Животное)") or after "(Существительное) — очень"; the game declines it too. (Глагол) is the infinitive: use it after "хочет", "начал", "любит", "пора". (Восклицание) answers bring their own "!".`,
  th: `

Language: write the title, the story, the blanks and any "message" in natural, polite-friendly Thai (plain written narration; ครับ/ค่ะ only in dialogue where they fit). Thai has no spaces between words: glue blanks straight to the text ("ฉันเห็น(สัตว์)อันหนึ่ง") and use a space only between sentences or clauses, with no full stop. Set the story in Thailand unless the idea says otherwise. Never joke about the monarchy or the royal family (leave them out), religion, monks or real people; a temple may appear only respectfully.
- Instead of the English word types above, use these, as written: (คำคุณศัพท์), (คำนาม), (คำกริยา), (คำกริยาวิเศษณ์), (ชื่อ), (ชื่อผู้ชาย), (ชื่อผู้หญิง), (สถานที่), (สัตว์), (อาหาร), (เครื่องดื่ม), (ความรู้สึก), (อาชีพ), (เสียง), (เสื้อผ้า), (สภาพอากาศ), (ตัวเลข), (ซูเปอร์ฮีโร่), (บุคคลในประวัติศาสตร์), (เครื่องดนตรี), (วัสดุ). Number repeated blanks with Arabic digits: (ชื่อ 1).
- When a noun blank is counted or pointed at, write the classifier อัน right after it, with a number before it or หนึ่ง/นี้/นั้น/เดียว/ที่ after it ("(สัตว์)อันหนึ่ง", "(อาหาร)สามอัน", "(เครื่องดื่ม)อันนี้", "(สัตว์)(ตัวเลข)อัน"); the game swaps in the right classifier for the answer (แมวตัวหนึ่ง, ส้มตำสามจาน, ชาเย็นแก้วนี้). Never write ตัว, คน, ลูก, จาน… yourself right after a blank; an uncounted noun blank needs no classifier.
- Adjective blanks follow the noun with no "เป็น" ("แมว(คำคุณศัพท์)", "บ้าน(คำคุณศัพท์)มาก"); with a classifier, put the adjective blank right before or right after อัน ("(สัตว์)(คำคุณศัพท์)อันหนึ่ง"). (คำกริยา) is a plain verb: use it where any verb works on its own ("เริ่ม(คำกริยา)", "ชอบ(คำกริยา)"), never with an object it may not take; (คำกริยาวิเศษณ์) goes after a verb.
- (คำอุทาน) answers bring their own "!": write “(คำอุทาน)” with nothing added.`,
  uk: `

Language: write the title, the story, the blanks and any "message" in natural Ukrainian, informal "ти" when the story addresses someone, with « » quotes and the em dash for dialogue. Set the story in Ukraine unless the idea says otherwise. Keep it warm and funny: no war, no politics.
- Instead of the English word types above, use these, as written (with a plain ' in Ім'я): (Прикметник), (Іменник), (Іменник мн.), (Дієслово), (Прислівник), (Ім'я), (Чоловіче ім'я), (Жіноче ім'я), (Місце), (Тварина), (Їжа), (Напій), (Почуття), (Професія), (Звук), (Одяг), (Погода), (Число), (Супергерой), (Історична особа), (Музичний інструмент), (Матеріал).
- Players type nouns and adjectives in the nominative and the game declines them. It reads the case from the preposition right before the blank (у/в, на, по, при: locative; з/із/зі, над, під, перед, між, за: instrumental; до, від, без, для, біля, після, серед, замість: genitive; про, через, крізь: accusative) and picks у/в and з/із/зі itself. A preposition covers only the blank right after it. Where that isn't enough, write a case marker right before the blank, which players never see: {з} accusative ("з'їв {з}(Їжа)", "поїхав у {з}(Місце)"), {р} genitive ("немає {р}(Іменник)", "з {р}(Місце)" = from, "у {р}(Ім'я) є" = has), {д} dative, {о} instrumental, {м} locative, {к} vocative ("Привіт, {к}(Ім'я)!"). A blank with no preposition or marker stays nominative.
- Verbs agree with their subject in the past tense, and the player can't see it: a noun blank must not be the subject of a past-tense verb ("(Тварина) стрибнув" is wrong). Tell those parts in the present tense ("Раптом заходить (Тварина)") or make a written character or a (Чоловіче ім'я)/(Жіноче ім'я) the subject. Plural noun blanks only in the nominative, or after у/в/на/по/при, з or над/під/за.
- Put an adjective blank right before the noun blank it describes ("з (Прикметник) (Тварина)") or after "(Іменник) — дуже"; the game declines it too. Never put a noun blank right after a number. (Дієслово) is the infinitive: use it after "хоче", "почав", "любить", "пора". (Супергерой), (Історична особа) and surnames stay in the nominative. Exclamation answers bring their own "!".`,
  pl: `

Language: write the title, the story, the blanks and any "message" in natural Polish, informal "ty" when the story addresses someone, with „ ” quotes and the em dash for dialogue. Set the story in Poland unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (Przymiotnik), (Rzeczownik), (Rzeczownik w l.mn.), (Czasownik), (Przysłówek), (Imię), (Imię męskie), (Imię żeńskie), (Miejsce), (Zwierzę), (Jedzenie), (Napój), (Uczucie), (Zawód), (Dźwięk), (Ubranie), (Pogoda), (Liczba), (Superbohater), (Postać historyczna), (Instrument muzyczny), (Materiał).
- Players type nouns and adjectives in the nominative and the game declines them. It reads the case from the preposition right before the blank (w, na, o, przy, po: locative; z, nad, pod, przed, między, za: instrumental; do, od, bez, dla, u, obok, podczas: genitive; ku, dzięki: dative; przez: accusative), and makes "w"/"z" into "we"/"ze" and "w"/"do" into "na" where needed. Where that isn't enough, write a case marker right before the blank, which players never see: {b} accusative ("zjadł {b}(Jedzenie)", "jedziemy w {b}(Miejsce)"), {d} genitive ("nie ma {d}(Rzeczownik)", "wrócił z {d}(Miejsce)" for "from"), {c} dative, {n} instrumental ("został {n}(Zawód)"), {ms} locative, {w} vocative ("Cześć, {w}(Imię)!"). A blank with no preposition or marker stays nominative.
- Verbs agree with their subject's gender in the past tense, and the player can't see it: a noun blank or a plain (Imię) must not be the subject of a past-tense verb ("(Zwierzę) skoczył" is wrong). Tell those parts in the present tense ("Nagle wchodzi (Zwierzę)") or make a written character or an (Imię męskie)/(Imię żeńskie) the subject. Plural noun blanks only in the nominative, with {b}, or after w/na/o/przy, z/nad/pod/za or dzięki; never after a number, "dużo", "bez" or "nie ma".
- Put an adjective blank right before the noun blank it describes ("o (Przymiotnik) (Zwierzę)") or after "(Zwierzę) jest bardzo"; the game declines it too. Never hand-write an adjective or "mój/ten" next to a noun blank. (Czasownik) is the infinitive: use it after "chce", "zaczął", "lubi", "musi", "pora". (Nazwisko), (Superbohater), (Postać historyczna) stay in the nominative. (Okrzyk) answers bring their own "!".`,
  ta: `

Language: write the title, the story, the blanks and any "message" in Tamil script: modern standard written Tamil, friendly and easy (not heavily literary), "நீ" when the story addresses someone, sentences ending with ".", quotes “ ”. Set the story in Tamil Nadu or the Tamil diaspora unless the idea says otherwise; temples, festivals and ஜல்லிக்கட்டு only respectfully, no real film stars or politicians mocked, no caste names.
- Instead of the English word types above, use these, as written: (பெயரடை), (பெயர்ச்சொல்), (வினைச்சொல்), (வினையடை), (பெயர்), (ஆண் பெயர்), (பெண் பெயர்), (இடம்), (விலங்கு), (உணவு), (பானம்), (உணர்வு), (தொழில்), (ஒலி), (உடை), (வானிலை), (எண்), (சூப்பர் ஹீரோ), (வரலாற்று நபர்), (இசைக்கருவி), (மூலப்பொருள்). For a plural write "(பெயர்ச்சொல்)கள்".
- Glue case endings straight onto a noun or person blank, only in these spellings: "(விலங்கு)ஐ", "(விலங்கு)க்கு", "(இடம்)இல்", "(இடம்)இலிருந்து", "(விலங்கு)உடன்", "(விலங்கு)இன்", "(விலங்கு)ஆல்", "(விலங்கு)இடம்", "(விலங்கு)கள்" (and "களை", "களுக்கு", "களில்"), "(விலங்கு)உம்", "(உணர்வு)ஆக"; the game joins them to the answer (மரத்தில், வீட்டுக்கு, பூனையை, பசுவை, பூக்கள்). Write the doubling consonant after an ending yourself ("(விலங்கு)ஐப் பார்த்தான்", "(இடம்)க்குப் போனாள்"), but not after அந்த/இந்த/எந்த or (வினைச்சொல்): the game adds those.
- Tamil verbs agree with their subject, and the player's answer is unknown: a non-human blank as subject takes neuter verbs only ("(விலங்கு) வந்தது", "(விலங்கு)கள் வந்தன"); (ஆண் பெயர்) takes -ஆன் ("வந்தான்"), (பெண் பெயர்) -ஆள் ("வந்தாள்"); (பெயர்), (தொழில்) and other people blanks never take -ஆன்/-ஆள்: use the respectful -ஆர் ("வந்தார்") or a form without gender ("வரவில்லை", "வர வேண்டும்", "(பெயர்)க்குப் பசித்தது"), and "அவர்", never "அவன்/அவள்", for them.
- (வினைச்சொல்) is the infinitive in -அ ("ஓட", "பாட"): use it only before தொடங்கினான், விரும்பியது, வேண்டும், முடியவில்லை, போனாள் ("(வினைச்சொல்) தொடங்கினான்"). Never another verb form. Put (பெயரடை) right before a noun ("ஒரு (பெயரடை) பூனை"), never as a predicate. Glue nothing to (பெயரடை), (வினையடை), (எண்) or (ஆச்சரியச் சொல்); (ஆச்சரியச் சொல்) answers bring their own "!".`,
  te: `

Language: write the title, the story, the blanks and any "message" in modern standard spoken-written Telugu (వ్యావహారిక) in Telugu script, friendly and natural in both Andhra Pradesh and Telangana. Use "నువ్వు" when the story addresses someone and end sentences with ".". Set the story in Andhra Pradesh or Telangana unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (విశేషణం), (నామవాచకం), (క్రియ), (క్రియా విశేషణం), (పేరు), (అబ్బాయి పేరు), (అమ్మాయి పేరు), (ప్రదేశం), (జంతువు), (ఆహారం), (పానీయం), (భావం), (వృత్తి), (శబ్దం), (దుస్తులు), (వాతావరణం), (సంఖ్య), (సూపర్ హీరో), (చారిత్రక వ్యక్తి), (సంగీత వాయిద్యం), (పదార్థం).
- Players type nouns in their dictionary form (పుస్తకం, పిల్లి, ఇల్లు). Glue a case ending straight onto a noun or name blank in its plain spelling: "(జంతువు)ని", "(జంతువు)కి", "(ప్రదేశం)లో", "(ప్రదేశం)లోకి", "(జంతువు)తో", "(పేరు)ది", plural "(జంతువు)లు", "(జంతువు)లను", "(జంతువు)లకు", "(జంతువు)లతో"; the game builds the right form (పుస్తకాన్ని, రాముడికి, ఇంట్లో, పిల్లులు). Write నుండి, కోసం, దగ్గర, గురించి, మీద, వల్ల, కంటే after a space ("(ప్రదేశం) నుండి"); glue లా and గా. Glue nothing else, and nothing to (విశేషణం), (క్రియా విశేషణం) or exclamations. After a number the noun takes "లు": "(సంఖ్య) (జంతువు)లు".
- Verbs agree with the subject's gender and the player can't see it: a thing, animal or place blank as subject takes the non-masculine form ("(జంతువు) వచ్చింది", plural "(జంతువు)లు వచ్చాయి"); (వృత్తి), relatives and famous people take the respectful "-ారు" ("(వృత్తి) వచ్చారు"). Never make (పేరు) the subject of a "-ాడు"/"-ింది" verb: use (అబ్బాయి పేరు) with "-ాడు" or (అమ్మాయి పేరు) with "-ింది", or a dative sentence ("(పేరు)కి ఆకలి వేసింది").
- (విశేషణం) goes right before a noun ("ఒక (విశేషణం) (జంతువు)"). (క్రియ) is the -డం verbal noun (ఎగరడం): use it before "మొదలుపెట్టాడు", "అంటే ఇష్టం", "నేర్చుకుంది", or with "కి"/"లో" glued ("(క్రియ)కి వెళ్ళింది", "(క్రియ)లో దిట్ట"). Never another verb form. Exclamation answers bring their own "!".`,
  mr: `

Language: write the title, the story, the blanks and any "message" in natural standard Marathi in Devanagari, informal "तू" when the story addresses someone. End sentences with a full stop "." (not the danda "।") and use “ ” quotes for speech. Set the story in Maharashtra unless the idea says otherwise.
- Instead of the English word types above, use these, as written: (विशेषण), (नाम), (नाम अनेकवचन), (क्रियापद), (क्रियाविशेषण), (नाव), (मुलाचे नाव), (मुलीचे नाव), (ठिकाण), (प्राणी), (खाद्यपदार्थ), (पेय), (भावना), (व्यवसाय), (आवाज), (कपडा), (हवामान), (संख्या), (सुपरहिरो), (ऐतिहासिक व्यक्ती), (वाद्य), (सामग्री). (नाम) is a thing, (नाव) a person's name.
- Glue endings straight onto a noun, name or place blank: "(प्राणी)ला", "(ठिकाण)त", "(प्राणी)ने", "(प्राणी)चा", "(प्राणी)बरोबर", "(ठिकाण)मध्ये", "(प्राणी)साठी", "(नाम)वर"; the game builds the oblique form of the answer ("घोड्याला", "शाळेत", "घरात", "मांजरीला"). Right before a noun blank write चा, माझा, आपला, राजाचा, हा and adjectives in -आ in the masculine singular ("माझा (प्राणी)", "राजाचा (नाम)", "(प्राणी 1)चा (नाम)त"); the game gives माझी/माझे, ची/चे/च्या and मोठी/मोठे/मोठ्या. Before a written noun, write the possessive that fits it ("(प्राणी)ची शेपटी").
- Players type an answer without seeing the sentence, and Marathi verbs show the gender of their subject (गेला/गेली/गेले, जातो/जाते, होता/होती). So a singular noun blank or (नाव) must never be the subject of such a verb or of a hand-written adjective in -आ: give it an ending ("(प्राणी)ला भूक लागली", "(प्राणी)ने केळे खाल्ले"), use the future ("(प्राणी) नाचेल") or "आहे" ("टेबलावर एक (नाम) आहे"). In a past sentence with "ने" the verb agrees with the object, so glue "ला" to an object blank ("आजीने (प्राणी)ला पकडले") or use a tense that agrees with the written subject ("आजी (नाम) घेऊन आली"). For characters who act, use (मुलाचे नाव 1) or (मुलीचे नाव 1) and write the verbs in that gender. Never put a noun blank right after a number.
- Keep an adjective blank right before the noun it describes ("एक (विशेषण) (प्राणी)") or before a written "आहे/होता/होती" ("(प्राणी) खूप (विशेषण) आहे"). (क्रियापद) is the verbal noun in -णे ("नाचणे"): use it as is ("त्याला (क्रियापद) आवडते") or glue "ायला", "त", "ून" or a postposition to it: "(क्रियापद)ायला लागला" → नाचायला, "(क्रियापद)त आला" → नाचत, "(क्रियापद)ून दमला" → नाचून, "(क्रियापद)साठी" → नाचण्यासाठी. Never use a blank for a past tense form. (उद्गार) answers bring their own "!".`,
  ms: `

Language: write the title, the story, the blanks and any "message" in Malaysian Malay (Bahasa Melayu as used in Malaysia, not Indonesian: kereta, bas, teksi, basikal, polis, emak, kedai, wang, kawan, cikgu; "baharu", "muzik", "televisyen"): natural, friendly everyday language, "kamu" when the story addresses someone. Set the story in Malaysia unless the idea says otherwise, welcoming Malay, Chinese, Indian and Bornean traditions alike; festivals only as festive settings, nothing about religious practice, nothing political.
- Instead of the English word types above, use these, as written: (Kata Sifat), (Kata Nama), (Kata Nama Jamak), (Kata Kerja), (Kata Keterangan), (Nama), (Nama Lelaki), (Nama Perempuan), (Tempat), (Haiwan), (Makanan), (Minuman), (Perasaan), (Pekerjaan), (Bunyi), (Pakaian), (Cuaca), (Nombor), (Adiwira), (Tokoh Sejarah), (Alat Muzik), (Bahan).
- Before a noun blank that needs a classifier write "sebuah", or "buah" after a number ("sebuah (Haiwan)", "dua buah (Makanan)", "(Nombor) buah (Kata Nama)"); the game turns it into seekor, seorang, sebiji, sekeping, secawan, sepinggan… for the answer. Never write seekor, seorang or sebiji yourself before a blank. Adjective blanks come after the noun as usual ("seekor kucing (Kata Sifat)", "rumah yang (Kata Sifat)"). After a number use the singular; "(Haiwan Jamak)" gives "kucing-kucing".
- (Kata Kerja) is the verb as used in a sentence (menari, berlari, makan): put it where any verb fits ("mula (Kata Kerja)", "suka (Kata Kerja)", "sambil (Kata Kerja)"). Never glue prefixes or suffixes such as "-nya" to a blank. (Seruan) answers bring their own "!".`,
  fil: `

Language: write the title, the story, the blanks and any "message" in natural, friendly Filipino (Tagalog as spoken in Metro Manila, with light natural Taglish where people really use English words; "po/opo" with elders in dialogue). Set the story in the Philippines unless the idea says otherwise. Be respectful about religion and leave out politics.
- Instead of the English word types above, use these, as written: (Pang-uri), (Pangngalan), (Pandiwa), (Pang-abay), (Pangalan), (Pangalan ng lalaki), (Pangalan ng babae), (Lugar), (Hayop), (Pagkain), (Inumin), (Damdamin), (Trabaho), (Tunog), (Damit), (Panahon), (Numero), (Superhero), (Makasaysayang tao), (Instrumento), (Materyales). (Pangngalan) is a noun, (Pangalan) a name.
- Between a modifier blank and its noun write the long linker "na" with spaces: "(Pang-uri) na (Hayop)", "(Hayop) na (Pang-uri)", "(Numero) na piso"; the game turns it into -ng or -g when the answer needs it ("malaking aso", "asong malaki"). Never glue -ng or any affix onto a blank, and never put the adverb "na" (already) right after an adjective, noun or number blank. When you write the word before a blank, add its linker yourself ("malaking (Hayop)", "gustong (Pandiwa)").
- Write ang/ng/sa before noun and place blanks and si/ni/kay before name, superhero and historical-figure blanks ("si (Pangalan)", "sa (Lugar)"); write "mga" before a blank for more than one ("ang mga (Hayop)"), never after a number.
- (Pandiwa) is the actor-focus infinitive (tumalon, kumanta, maglaro): use it only after "gustong", "ayaw", "nagsimulang", "kailangang", "marunong", "para" or "bago", never as a tensed main verb. (Pang-abay) goes after "nang". (Padamdam) answers bring their own "!".`,
  sw: `

Language: write the title, the story, the blanks and any "message" in natural standard Swahili (Kiswahili sanifu), set in East Africa unless the idea says otherwise. Use the English word types above, as written; the Swahili rules for the game aren't finished yet.`,
};

const MESSAGES: Record<Language, Record<"signIn" | "describe" | "busy" | "failed" | "declined" | "wrong" | "usedPlus" | "usedFree" | "stillUsed" | "generic", string> & { tooLong: (max: number) => string }> = {
  en: {
    signIn: "Sign in to write stories with AI.",
    describe: "Describe what the story should be about.",
    busy: "Lots of people are writing stories right now. Try again in a minute.",
    failed: "Couldn't write a story right now. Try again in a moment.",
    declined: "That idea can't be turned into a Fun Libs story. Try a different one.",
    wrong: "The story came out wrong. Try again.",
    usedPlus: "You've used this month's AI stories. More next month!",
    usedFree: "You've used this month's free AI stories. Get Fun Libs Plus for more.",
    stillUsed: "This still used one of your AI stories.",
    generic: "Something went wrong. Try again.",
    tooLong: (max) => `Keep the idea under ${max} characters.`,
  },
  nb: {
    signIn: "Logg inn for å skrive historier med KI.",
    describe: "Beskriv hva historien skal handle om.",
    busy: "Mange skriver historier akkurat nå. Prøv igjen om et minutt.",
    failed: "Kunne ikke skrive en historie akkurat nå. Prøv igjen om litt.",
    declined: "Den idéen kan ikke bli en Fun Libs-historie. Prøv en annen.",
    wrong: "Historien ble ikke riktig. Prøv igjen.",
    usedPlus: "Du har brukt opp månedens KI-historier. Flere neste måned!",
    usedFree: "Du har brukt opp månedens gratis KI-historier. Få Fun Libs Plus for flere.",
    stillUsed: "Dette brukte likevel en av KI-historiene dine.",
    generic: "Noe gikk galt. Prøv igjen.",
    tooLong: (max) => `Hold idéen under ${max} tegn.`,
  },
  es: {
    signIn: "Inicia sesión para escribir historias con IA.",
    describe: "Describe de qué debe tratar la historia.",
    busy: "Mucha gente está escribiendo historias ahora mismo. Inténtalo de nuevo en un minuto.",
    failed: "No se pudo escribir una historia ahora mismo. Inténtalo de nuevo en un momento.",
    declined: "Esa idea no se puede convertir en una historia de Fun Libs. Prueba con otra.",
    wrong: "La historia no salió bien. Inténtalo de nuevo.",
    usedPlus: "Ya usaste las historias con IA de este mes. ¡Habrá más el mes que viene!",
    usedFree: "Ya usaste las historias gratis con IA de este mes. Consigue Fun Libs Plus para tener más.",
    stillUsed: "Esto igualmente gastó una de tus historias con IA.",
    generic: "Algo salió mal. Inténtalo de nuevo.",
    tooLong: (max) => `Mantén la idea por debajo de ${max} caracteres.`,
  },
  de: {
    signIn: "Melde dich an, um Geschichten mit KI zu schreiben.",
    describe: "Beschreibe, wovon die Geschichte handeln soll.",
    busy: "Gerade schreiben viele Leute Geschichten. Versuche es in einer Minute noch einmal.",
    failed: "Gerade konnte keine Geschichte geschrieben werden. Versuche es gleich noch einmal.",
    declined: "Aus dieser Idee lässt sich keine Fun-Libs-Geschichte machen. Probiere eine andere.",
    wrong: "Die Geschichte ist nicht gelungen. Versuche es noch einmal.",
    usedPlus: "Du hast die KI-Geschichten dieses Monats aufgebraucht. Nächsten Monat gibt es mehr!",
    usedFree: "Du hast die kostenlosen KI-Geschichten dieses Monats aufgebraucht. Hol dir Fun Libs Plus für mehr.",
    stillUsed: "Das hat trotzdem eine deiner KI-Geschichten verbraucht.",
    generic: "Etwas ist schiefgelaufen. Versuche es noch einmal.",
    tooLong: (max) => `Halte die Idee unter ${max} Zeichen.`,
  },
  pt: {
    signIn: "Entre para escrever histórias com IA.",
    describe: "Descreva o assunto da história.",
    busy: "Muita gente está a escrever histórias agora. Tente de novo daqui a um minuto.",
    failed: "Não foi possível escrever uma história agora. Tente de novo daqui a pouco.",
    declined: "Essa ideia não pode virar uma história Fun Libs. Experimente outra.",
    wrong: "A história não saiu bem. Tente de novo.",
    usedPlus: "Já usou as histórias com IA deste mês. No mês que vem há mais!",
    usedFree: "Já usou as histórias grátis com IA deste mês. Obtenha o Fun Libs Plus para ter mais.",
    stillUsed: "Isto gastou mesmo assim uma das suas histórias com IA.",
    generic: "Algo correu mal. Tente de novo.",
    tooLong: (max) => `Mantenha a ideia abaixo de ${max} caracteres.`,
  },
  fr: {
    signIn: "Connecte-toi pour écrire des histoires avec l’IA.",
    describe: "Décris le sujet de l’histoire.",
    busy: "Beaucoup de monde écrit des histoires en ce moment. Réessaie dans une minute.",
    failed: "Impossible d’écrire une histoire pour le moment. Réessaie dans un instant.",
    declined: "Cette idée ne peut pas devenir une histoire Fun Libs. Essaie-en une autre.",
    wrong: "L’histoire n’a pas marché. Réessaie.",
    usedPlus: "Tu as utilisé toutes les histoires avec l’IA de ce mois-ci. Il y en aura d’autres le mois prochain !",
    usedFree: "Tu as utilisé les histoires gratuites avec l’IA de ce mois-ci. Passe à Fun Libs Plus pour en avoir plus.",
    stillUsed: "Cela a tout de même utilisé l’une de tes histoires avec l’IA.",
    generic: "Quelque chose s’est mal passé. Réessaie.",
    tooLong: (max) => `Garde l’idée sous ${max} caractères.`,
  },
  sv: {
    signIn: "Logga in för att skriva berättelser med AI.",
    describe: "Beskriv vad berättelsen ska handla om.",
    busy: "Många skriver berättelser just nu. Försök igen om en minut.",
    failed: "Det gick inte att skriva en berättelse just nu. Försök igen om en stund.",
    declined: "Den idén kan inte bli en Fun Libs-berättelse. Prova en annan.",
    wrong: "Berättelsen blev inte rätt. Försök igen.",
    usedPlus: "Du har använt månadens AI-berättelser. Fler nästa månad!",
    usedFree: "Du har använt månadens gratis AI-berättelser. Skaffa Fun Libs Plus för fler.",
    stillUsed: "Det här använde ändå en av dina AI-berättelser.",
    generic: "Något gick fel. Försök igen.",
    tooLong: (max) => `Håll idén under ${max} tecken.`,
  },
  da: {
    signIn: "Log ind for at skrive historier med AI.",
    describe: "Beskriv, hvad historien skal handle om.",
    busy: "Mange skriver historier lige nu. Prøv igen om et minut.",
    failed: "Kunne ikke skrive en historie lige nu. Prøv igen om lidt.",
    declined: "Den idé kan ikke blive til en Fun Libs-historie. Prøv en anden.",
    wrong: "Historien blev ikke rigtig. Prøv igen.",
    usedPlus: "Du har brugt månedens AI-historier. Der kommer flere næste måned!",
    usedFree: "Du har brugt månedens gratis AI-historier. Få Fun Libs Plus for at få flere.",
    stillUsed: "Det her brugte alligevel en af dine AI-historier.",
    generic: "Noget gik galt. Prøv igen.",
    tooLong: (max) => `Hold idéen under ${max} tegn.`,
  },
  it: {
    signIn: "Accedi per scrivere storie con l’IA.",
    describe: "Descrivi di cosa parla la storia.",
    busy: "Molte persone stanno scrivendo storie in questo momento. Riprova tra un minuto.",
    failed: "Impossibile scrivere una storia in questo momento. Riprova tra poco.",
    declined: "Questa idea non può diventare una storia di Fun Libs. Provane un’altra.",
    wrong: "La storia non è venuta bene. Riprova.",
    usedPlus: "Hai usato le storie con l’IA di questo mese. Il mese prossimo ce ne saranno altre!",
    usedFree: "Hai usato le storie gratuite con l’IA di questo mese. Prendi Fun Libs Plus per averne di più.",
    stillUsed: "Questo ha comunque usato una delle tue storie con l’IA.",
    generic: "Qualcosa è andato storto. Riprova.",
    tooLong: (max) => `Tieni l’idea sotto i ${max} caratteri.`,
  },
  nl: {
    signIn: "Log in om verhalen met AI te schrijven.",
    describe: "Beschrijf waar het verhaal over gaat.",
    busy: "Veel mensen schrijven nu verhalen. Probeer het over een minuut opnieuw.",
    failed: "Er kon nu geen verhaal worden geschreven. Probeer het zo meteen opnieuw.",
    declined: "Van dit idee kan geen Fun Libs-verhaal worden gemaakt. Probeer een ander idee.",
    wrong: "Het verhaal is niet goed gelukt. Probeer het opnieuw.",
    usedPlus: "Je hebt de AI-verhalen van deze maand gebruikt. Volgende maand zijn er weer nieuwe!",
    usedFree: "Je hebt de gratis AI-verhalen van deze maand gebruikt. Neem Fun Libs Plus voor meer.",
    stillUsed: "Dit heeft toch een van je AI-verhalen gekost.",
    generic: "Er ging iets mis. Probeer het opnieuw.",
    tooLong: (max) => `Houd het idee onder de ${max} tekens.`,
  },
  hi: {
    signIn: "AI से कहानियाँ लिखवाने के लिए साइन इन करें।",
    describe: "बताइए कि कहानी किस बारे में हो।",
    busy: "अभी बहुत लोग कहानियाँ लिख रहे हैं। एक मिनट बाद फिर से कोशिश करें।",
    failed: "अभी कहानी नहीं लिखी जा सकी। थोड़ी देर बाद फिर से कोशिश करें।",
    declined: "इस आइडिया से Fun Libs कहानी नहीं बन सकती। कोई दूसरा आइडिया आज़माएँ।",
    wrong: "कहानी ठीक से नहीं बनी। फिर से कोशिश करें।",
    usedPlus: "आपने इस महीने की AI कहानियाँ इस्तेमाल कर ली हैं। अगले महीने और मिलेंगी!",
    usedFree: "आपने इस महीने की मुफ़्त AI कहानियाँ इस्तेमाल कर ली हैं। और कहानियों के लिए Fun Libs Plus लें।",
    stillUsed: "फिर भी इसमें आपकी एक AI कहानी इस्तेमाल हो गई।",
    generic: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    tooLong: (max) => `आइडिया ${max} अक्षरों से छोटा रखें।`,
  },
  zh: {
    signIn: "登录后才能用 AI 写故事。",
    describe: "说说这个故事要写什么吧。",
    busy: "现在写故事的人太多了，请过一分钟再试。",
    failed: "暂时没能写出故事，请稍后再试。",
    declined: "这个点子没法写成 Fun Libs 故事，换一个试试吧。",
    wrong: "故事生成出了点问题，请再试一次。",
    usedPlus: "你已用完本月的 AI 故事。下个月还有更多！",
    usedFree: "你已用完本月的免费 AI 故事。开通 Fun Libs Plus 就能写更多。",
    stillUsed: "这次仍然消耗了你的一个 AI 故事。",
    generic: "出了点问题，请再试一次。",
    tooLong: (max) => `点子请控制在 ${max} 个字以内。`,
  },
  ja: {
    signIn: "AI でストーリーを書くにはログインしてください。",
    describe: "どんなストーリーにしたいか教えてください。",
    busy: "ただいまストーリーを書いている人が多いです。1 分ほどしてからもう一度お試しください。",
    failed: "今はストーリーを書けませんでした。少ししてからもう一度お試しください。",
    declined: "このアイデアでは Fun Libs のストーリーを作れません。別のアイデアを試してください。",
    wrong: "ストーリーがうまくできませんでした。もう一度お試しください。",
    usedPlus: "今月の AI ストーリーを使い切りました。来月また使えます！",
    usedFree: "今月の無料 AI ストーリーを使い切りました。もっと書くなら Fun Libs Plus をどうぞ。",
    stillUsed: "今回も AI ストーリーを 1 件消費しました。",
    generic: "問題が発生しました。もう一度お試しください。",
    tooLong: (max) => `アイデアは ${max} 文字以内にしてください。`,
  },
  ko: {
    signIn: "AI로 이야기를 쓰려면 로그인해 주세요.",
    describe: "어떤 이야기를 원하는지 알려 주세요.",
    busy: "지금 이야기를 쓰는 사람이 너무 많아요. 1분 정도 뒤에 다시 시도해 주세요.",
    failed: "지금은 이야기를 쓰지 못했어요. 잠시 후 다시 시도해 주세요.",
    declined: "이 아이디어로는 Fun Libs 이야기를 만들 수 없어요. 다른 아이디어로 해 보세요.",
    wrong: "이야기가 제대로 만들어지지 않았어요. 다시 시도해 주세요.",
    usedPlus: "이번 달 AI 이야기를 다 썼어요. 다음 달에 다시 쓸 수 있어요!",
    usedFree: "이번 달 무료 AI 이야기를 다 썼어요. 더 쓰고 싶다면 Fun Libs Plus를 이용해 보세요.",
    stillUsed: "이번에도 AI 이야기 1개가 사용됐어요.",
    generic: "문제가 생겼어요. 다시 시도해 주세요.",
    tooLong: (max) => `아이디어는 ${max}자 이내로 적어 주세요.`,
  },
  id: {
    signIn: "Masuk dulu untuk menulis cerita dengan AI.",
    describe: "Ceritakan tentang apa cerita ini.",
    busy: "Lagi banyak yang menulis cerita sekarang. Coba lagi sekitar satu menit lagi, ya.",
    failed: "Ceritanya belum bisa ditulis sekarang. Coba lagi sebentar lagi.",
    declined: "Ide ini nggak bisa dijadikan cerita Fun Libs. Coba ide lain, ya.",
    wrong: "Ada yang salah saat membuat cerita. Coba lagi.",
    usedPlus: "Cerita AI bulan ini sudah kamu pakai semua. Bulan depan ada lagi!",
    usedFree: "Cerita AI gratis bulan ini sudah kamu pakai semua. Dapatkan Fun Libs Plus untuk menulis lebih banyak.",
    stillUsed: "Percobaan ini tetap memakai satu cerita AI-mu.",
    generic: "Ada yang salah. Coba lagi.",
    tooLong: (max) => `Idenya maksimal ${max} karakter, ya.`,
  },
  vi: {
    signIn: "Hãy đăng nhập để viết truyện cùng AI.",
    describe: "Hãy cho biết truyện nói về điều gì.",
    busy: "Hiện có rất nhiều người đang viết truyện. Hãy thử lại sau khoảng một phút nhé.",
    failed: "Lúc này chưa viết được truyện. Hãy thử lại sau ít phút.",
    declined: "Ý tưởng này không thể thành truyện Fun Libs. Hãy thử ý tưởng khác nhé.",
    wrong: "Truyện chưa được tạo đúng. Hãy thử lại.",
    usedPlus: "Bạn đã dùng hết truyện AI của tháng này. Tháng sau sẽ có thêm!",
    usedFree: "Bạn đã dùng hết truyện AI miễn phí của tháng này. Nhận Fun Libs Plus để viết thêm.",
    stillUsed: "Lần thử này vẫn tính là một truyện AI của bạn.",
    generic: "Đã có lỗi xảy ra. Hãy thử lại.",
    tooLong: (max) => `Ý tưởng tối đa ${max} ký tự thôi nhé.`,
  },
  tr: {
    signIn: "AI ile hikâye yazmak için giriş yap.",
    describe: "Hikâyenin ne hakkında olacağını anlat.",
    busy: "Şu an çok kişi hikâye yazıyor. Bir dakika kadar sonra tekrar dene.",
    failed: "Hikâye şu anda yazılamadı. Birkaç dakika sonra tekrar dene.",
    declined: "Bu fikirden bir Fun Libs hikâyesi çıkmıyor. Başka bir fikir dene.",
    wrong: "Hikâye düzgün oluşturulamadı. Tekrar dene.",
    usedPlus: "Bu ayki AI hikâyelerini kullandın. Gelecek ay yenileri gelecek!",
    usedFree: "Bu ayki ücretsiz AI hikâyelerini kullandın. Daha fazlasını yazmak için Fun Libs Plus al.",
    stillUsed: "Bu deneme yine de AI hikâyelerinden biri olarak sayıldı.",
    generic: "Bir şeyler ters gitti. Tekrar dene.",
    tooLong: (max) => `Fikir en fazla ${max} karakter olabilir.`,
  },
  bn: {
    signIn: "AI দিয়ে গল্প লেখাতে সাইন ইন করো।",
    describe: "গল্পটা কী নিয়ে হবে, বলো।",
    busy: "এখন অনেকে একসঙ্গে গল্প লিখছে। এক মিনিট পরে আবার চেষ্টা করো।",
    failed: "এই মুহূর্তে গল্প লেখা গেল না। একটু পরে আবার চেষ্টা করো।",
    declined: "এই আইডিয়া থেকে Fun Libs গল্প বানানো যাবে না। অন্য একটা আইডিয়া দাও।",
    wrong: "গল্পটা ঠিকমতো তৈরি হয়নি। আবার চেষ্টা করো।",
    usedPlus: "এ মাসের AI গল্পগুলো তুমি ব্যবহার করে ফেলেছ। পরের মাসে আবার পাবে!",
    usedFree: "এ মাসের ফ্রি AI গল্পগুলো তুমি ব্যবহার করে ফেলেছ। আরও গল্পের জন্য Fun Libs Plus নাও।",
    stillUsed: "তবুও এতে তোমার একটা AI গল্প খরচ হয়ে গেছে।",
    generic: "কিছু একটা গোলমাল হয়েছে। আবার চেষ্টা করো।",
    tooLong: (max) => `আইডিয়াটা ${max}টি অক্ষরের মধ্যে রাখো।`,
  },
  ru: {
    signIn: "Войди, чтобы писать истории с ИИ.",
    describe: "Опиши, о чём должна быть история.",
    busy: "Сейчас слишком много людей пишут истории. Попробуй ещё раз через минуту.",
    failed: "Сейчас не получилось написать историю. Попробуй чуть позже.",
    declined: "Из этой идеи не получится история Fun Libs. Попробуй другую идею.",
    wrong: "С историей что-то пошло не так. Попробуй ещё раз.",
    usedPlus: "Истории с ИИ на этот месяц закончились. В следующем месяце будут новые!",
    usedFree: "Бесплатные истории с ИИ на этот месяц закончились. Оформи Fun Libs Plus, чтобы писать больше.",
    stillUsed: "Эта попытка всё равно засчитана как одна история с ИИ.",
    generic: "Что-то пошло не так. Попробуй ещё раз.",
    tooLong: (max) => `Идея должна быть не длиннее ${max} символов.`,
  },
  fil: {
    signIn: "Mag-sign in para magsulat ng mga kuwento gamit ang AI.",
    describe: "Ilarawan kung tungkol saan ang kuwento.",
    busy: "Masyadong maraming nagsusulat ng kuwento ngayon. Subukan ulit pagkalipas ng isang minuto.",
    failed: "Hindi naisulat ang kuwento ngayon. Subukan ulit maya-maya.",
    declined: "Hindi makakagawa ng Fun Libs na kuwento mula sa ideyang ito. Sumubok ng ibang ideya.",
    wrong: "May nangyaring mali sa kuwento. Subukan ulit.",
    usedPlus: "Nagamit mo na ang mga AI story mo ngayong buwan. May bago ulit sa susunod na buwan!",
    usedFree: "Nagamit mo na ang mga libreng AI story mo ngayong buwan. Kunin ang Fun Libs Plus para makagawa pa.",
    stillUsed: "Bilang pa rin itong isa sa mga AI story mo.",
    generic: "May nangyaring mali. Subukan ulit.",
    tooLong: (max) => `Hanggang ${max} character lang ang ideya.`,
  },
  ms: {
    signIn: "Log masuk dahulu untuk menulis cerita dengan AI.",
    describe: "Terangkan tentang apa cerita ini.",
    busy: "Terlalu ramai orang sedang menulis cerita sekarang. Cuba lagi dalam seminit.",
    failed: "Cerita tidak dapat ditulis sekarang. Cuba lagi sebentar nanti.",
    declined: "Idea ini tidak boleh dijadikan cerita Fun Libs. Cuba idea lain.",
    wrong: "Ada sesuatu yang tidak kena semasa mencipta cerita. Cuba lagi.",
    usedPlus: "Anda sudah menggunakan semua cerita AI bulan ini. Bulan depan ada lagi!",
    usedFree: "Anda sudah menggunakan semua cerita AI percuma bulan ini. Dapatkan Fun Libs Plus untuk menulis lebih banyak.",
    stillUsed: "Percubaan ini tetap dikira sebagai satu cerita AI anda.",
    generic: "Ada sesuatu yang tidak kena. Cuba lagi.",
    tooLong: (max) => `Idea mestilah tidak melebihi ${max} aksara.`,
  },
  te: {
    signIn: "AIతో కథలు రాయించడానికి సైన్ ఇన్ చేయండి.",
    describe: "కథ దేని గురించి ఉండాలో చెప్పండి.",
    busy: "ప్రస్తుతం చాలామంది ఒకేసారి కథలు రాయిస్తున్నారు. ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.",
    failed: "ప్రస్తుతం కథ రాయడం కుదరలేదు. కాసేపాగి మళ్లీ ప్రయత్నించండి.",
    declined: "ఈ ఐడియాతో Fun Libs కథ తయారుచేయలేం. వేరే ఐడియా ప్రయత్నించండి.",
    wrong: "కథ సరిగ్గా తయారవలేదు. మళ్లీ ప్రయత్నించండి.",
    usedPlus: "ఈ నెల AI కథలన్నీ మీరు వాడేశారు. వచ్చే నెల మళ్లీ వస్తాయి!",
    usedFree: "ఈ నెల ఉచిత AI కథలన్నీ మీరు వాడేశారు. ఇంకా కథల కోసం Fun Libs Plus పొందండి.",
    stillUsed: "అయినా ఈ ప్రయత్నం ఒక AI కథగా లెక్కలోకి వచ్చింది.",
    generic: "ఏదో పొరపాటు జరిగింది. మళ్లీ ప్రయత్నించండి.",
    tooLong: (max) => `ఐడియా ${max} అక్షరాలకు మించకూడదు.`,
  },
  mr: {
    signIn: "AI कडून कथा लिहून घेण्यासाठी साइन इन कर.",
    describe: "कथा कशाबद्दल असावी ते सांग.",
    busy: "सध्या खूप जण कथा लिहून घेत आहेत. एका मिनिटाने पुन्हा प्रयत्न कर.",
    failed: "आत्ता कथा लिहिता आली नाही. थोड्या वेळाने पुन्हा प्रयत्न कर.",
    declined: "या कल्पनेवरून Fun Libs कथा बनू शकत नाही. दुसरी कल्पना वापरून बघ.",
    wrong: "कथेत काहीतरी गडबड झाली. पुन्हा प्रयत्न कर.",
    usedPlus: "तू या महिन्याच्या AI कथा वापरल्या आहेस. पुढच्या महिन्यात नवीन मिळतील!",
    usedFree: "तू या महिन्याच्या मोफत AI कथा वापरल्या आहेस. आणखी लिहून घेण्यासाठी Fun Libs Plus घे.",
    stillUsed: "हा प्रयत्नसुद्धा एक AI कथा म्हणून मोजला गेला आहे.",
    generic: "काहीतरी चुकलं. पुन्हा प्रयत्न कर.",
    tooLong: (max) => `कल्पना जास्तीत जास्त ${max} अक्षरांची असावी.`,
  },
  pl: {
    signIn: "Zaloguj się, żeby pisać historie z AI.",
    describe: "Opisz, o czym ma być historia.",
    busy: "Teraz za dużo osób pisze historie. Spróbuj jeszcze raz za minutę.",
    failed: "Nie udało się teraz napisać historii. Spróbuj trochę później.",
    declined: "Z tego pomysłu nie wyjdzie historia Fun Libs. Spróbuj innego pomysłu.",
    wrong: "Coś poszło nie tak z historią. Spróbuj jeszcze raz.",
    usedPlus: "Historie z AI na ten miesiąc się skończyły. W przyszłym miesiącu będą nowe!",
    usedFree: "Darmowe historie z AI na ten miesiąc się skończyły. Wykup Fun Libs Plus, żeby pisać więcej.",
    stillUsed: "Ta próba i tak liczy się jako jedna historia z AI.",
    generic: "Coś poszło nie tak. Spróbuj jeszcze raz.",
    tooLong: (max) => `Pomysł może mieć maksymalnie ${max} znaków.`,
  },
  uk: {
    signIn: "Увійди, щоб писати історії з ШІ.",
    describe: "Опиши, про що має бути історія.",
    busy: "Зараз забагато людей пишуть історії. Спробуй ще раз за хвилину.",
    failed: "Зараз не вдалося написати історію. Спробуй трохи згодом.",
    declined: "З цієї ідеї не вийде історія Fun Libs. Спробуй іншу ідею.",
    wrong: "З історією щось пішло не так. Спробуй ще раз.",
    usedPlus: "ШІ-історії на цей місяць закінчилися. Наступного місяця будуть нові!",
    usedFree: "Безкоштовні ШІ-історії на цей місяць закінчилися. Оформи Fun Libs Plus, щоб писати більше.",
    stillUsed: "Ця спроба все одно зарахована як одна ШІ-історія.",
    generic: "Щось пішло не так. Спробуй ще раз.",
    tooLong: (max) => `Ідея має бути не довшою за ${max} символів.`,
  },
  th: {
    signIn: "เข้าสู่ระบบเพื่อเขียนเรื่องด้วย AI",
    describe: "เล่าหน่อยว่าอยากให้เรื่องเกี่ยวกับอะไร",
    busy: "ตอนนี้มีคนเขียนเรื่องกันเยอะมาก ลองใหม่อีกครั้งในอีกสักนาทีนะ",
    failed: "ตอนนี้ยังเขียนเรื่องไม่ได้ ลองใหม่อีกสักพักนะ",
    declined: "ไอเดียนี้เอามาทำเป็นเรื่อง Fun Libs ไม่ได้ ลองไอเดียอื่นดูนะ",
    wrong: "เรื่องนี้มีบางอย่างผิดพลาด ลองอีกครั้งนะ",
    usedPlus: "คุณใช้เรื่อง AI ของเดือนนี้หมดแล้ว เดือนหน้าจะได้ใหม่!",
    usedFree: "คุณใช้เรื่อง AI ฟรีของเดือนนี้หมดแล้ว รับ Fun Libs Plus เพื่อเขียนได้มากขึ้น",
    stillUsed: "ครั้งนี้ยังนับเป็นเรื่อง AI หนึ่งเรื่องอยู่ดี",
    generic: "มีบางอย่างผิดพลาด ลองอีกครั้งนะ",
    tooLong: (max) => `ไอเดียต้องยาวไม่เกิน ${max} ตัวอักษร`,
  },
  sw: {
    signIn: "Ingia ili uandike hadithi kwa AI.",
    describe: "Eleza hadithi inahusu nini.",
    busy: "Watu wengi wanaandika hadithi sasa hivi. Jaribu tena baada ya dakika moja hivi.",
    failed: "Imeshindikana kuandika hadithi kwa sasa. Jaribu tena baada ya muda mfupi.",
    declined: "Wazo hili haliwezi kuwa hadithi ya Fun Libs. Jaribu wazo lingine.",
    wrong: "Kuna kitu kimeharibika wakati wa kutengeneza hadithi. Jaribu tena.",
    usedPlus: "Umetumia hadithi zako zote za AI za mwezi huu. Mwezi ujao utapata nyingine!",
    usedFree: "Umetumia hadithi zako zote za AI za bure za mwezi huu. Pata Fun Libs Plus ili uandike zaidi.",
    stillUsed: "Jaribio hili bado limehesabiwa kama hadithi moja ya AI.",
    generic: "Kuna kitu kimeharibika. Jaribu tena.",
    tooLong: (max) => `Wazo lisizidi herufi ${max}.`,
  },
  ta: {
    signIn: "AI மூலம் கதைகள் எழுத உள்நுழையுங்கள்.",
    describe: "கதை எதைப் பற்றியது என்று சொல்லுங்கள்.",
    busy: "இப்போது நிறைய பேர் கதைகள் எழுதுகிறார்கள். ஒரு நிமிடம் கழித்து மீண்டும் முயலுங்கள்.",
    failed: "இப்போது கதையை எழுத முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயலுங்கள்.",
    declined: "இந்த யோசனையை Fun Libs கதையாக மாற்ற முடியாது. வேறொரு யோசனையை முயலுங்கள்.",
    wrong: "கதை சரியாக உருவாகவில்லை. மீண்டும் முயலுங்கள்.",
    usedPlus: "இந்த மாதத்துக்கான AI கதைகளைப் பயன்படுத்திவிட்டீர்கள். அடுத்த மாதம் புதியவை கிடைக்கும்!",
    usedFree: "இந்த மாதத்துக்கான இலவச AI கதைகளைப் பயன்படுத்திவிட்டீர்கள். மேலும் எழுத Fun Libs Plus பெறுங்கள்.",
    stillUsed: "இந்த முயற்சியும் உங்கள் AI கதைகளில் ஒன்றாகக் கணக்கிடப்படும்.",
    generic: "ஏதோ தவறு நடந்துவிட்டது. மீண்டும் முயலுங்கள்.",
    tooLong: (max) => `யோசனை அதிகபட்சம் ${max} எழுத்துகள் வரை இருக்கலாம்.`,
  },
};

/** The language a request asks for, from the POST body or ?language= on a GET. */
function languageOf(value: unknown): Language {
  return value === "nb" || value === "es" || value === "de" || value === "pt" || value === "fr" || value === "sv" || value === "da" || value === "it" || value === "nl" || value === "hi" || value === "zh" || value === "ja" || value === "id" || value === "ko" || value === "vi" || value === "tr" || value === "bn" || value === "ru" || value === "pl" || value === "uk" || value === "th" || value === "mr" || value === "ta" || value === "te" || value === "fil" || value === "sw" || value === "ms" ? value : "en";
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const SYSTEM_PROMPT = `You write stories for Fun Libs, a fill-in-the-blank word game like Mad Libs. Players are asked for words (an adjective, a name, a food…) without seeing the story, then read the finished story out loud and laugh at how their random words fit.

The user gives you an idea for a story: a theme, an occasion, people involved or inside jokes. Write one story based on it.

How blanks work:
- A blank is a word type in round brackets, like (Adjective). Players fill it in without context, so the type must make sense on its own.
- Use these word types, as written: (Adjective), (Noun), (Plural noun), (Verb), (Verb -ing), (Verb -ed), (Adverb), (Name), (Place), (Animal), (Food), (Beverage), (Emotion), (Occupation), (Sound), (Article of clothing), (Weather), (Number), (Superhero), (Historical figure), (Instrument), (Material).
- To reuse one answer several times, number the blank and repeat it exactly, like (Name 1) … (Name 1). Use this for a character who appears more than once.
- Never use round brackets for anything other than blanks. The title has no blanks.

What makes a good story:
- Blanks spread evenly through the story, at the length given below.
- The story's own words carry the plot; blanks are the punchlines. Put blanks where any word makes the sentence funnier, not where the story needs a specific word to make sense.
- Real names and details from the idea go straight into the text, not into blanks.
- Warm, silly humour that's fun to read aloud at a party. No mean jokes about real people.
- A short, catchy title.

If the idea asks for sexual, hateful, violent or otherwise inappropriate content, or targets a real person cruelly, do not write it: set "declined" to true and explain briefly in "message". For anything that can be told in a friendly way, write a friendly version instead of declining.`;

const KID_FRIENDLY_NOTE =
  "\n\nThis story is for kids. Keep everything suitable for young children: no romance, alcohol, scary or gross-out content beyond mild silliness.";

const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    declined: { type: "boolean" },
    message: { type: "string", description: "Only when declined: a short, friendly reason shown to the user." },
    title: { type: "string" },
    story: { type: "string", description: "The story text with blanks in round brackets." },
  },
  required: ["declined", "message", "title", "story"],
  additionalProperties: false,
};

interface StoryOutput {
  declined: boolean;
  message: string;
  title: string;
  story: string;
}

interface Plan {
  plus: boolean;
  limit: number;
  /** Generations count from here: the start of this month (UTC). */
  since: string;
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

/** Whether the user has an active Fun Libs Plus entitlement in RevenueCat (app and web purchases). */
async function isPlus(userId: string): Promise<boolean> {
  const key = Deno.env.get("REVENUECAT_SECRET_KEY");
  if (!key) {
    console.error("REVENUECAT_SECRET_KEY is not set; treating everyone as free");
    return false;
  }
  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    if (!res.ok) {
      console.error("RevenueCat lookup failed", res.status);
      return false;
    }
    const body = await res.json();
    const entitlement = body?.subscriber?.entitlements?.[PLUS_ENTITLEMENT];
    if (!entitlement) return false;
    return entitlement.expires_date == null || new Date(entitlement.expires_date).getTime() > Date.now();
  } catch (e) {
    console.error("RevenueCat lookup failed", e);
    return false;
  }
}

/** Testers get the Plus plan without a subscription: a comma-separated list of emails in the AI_TESTER_EMAILS secret. */
function isTester(email: string | undefined): boolean {
  if (!email) return false;
  const testers = (Deno.env.get("AI_TESTER_EMAILS") ?? "").split(",").map((e) => e.trim().toLowerCase());
  return testers.includes(email.toLowerCase());
}

async function planFor(userId: string, email: string | undefined): Promise<Plan> {
  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  const plus = isTester(email) || (await isPlus(userId));
  return { plus, limit: plus ? PLUS_LIMIT : FREE_LIMIT, since };
}

async function leftOn(admin: SupabaseClient, userId: string, plan: Plan): Promise<number> {
  const { data, error } = await admin.rpc("ai_generations_since", { p_user: userId, p_since: plan.since });
  if (error) throw error;
  return Math.max(0, plan.limit - ((data as number | null) ?? 0));
}

/** The same checks the editor and the low-quality rule apply, so a generated story is publishable as is. */
function checkStory(story: string): string | null {
  const blanks = story.match(/\(([^)]+)\)/g) ?? [];
  // Numbered blanks like (Name 1) are filled once, however often they appear.
  const answered = new Set(blanks.map((b, i) => (/\d\)$/.test(b) ? b : `${b}#${i}`))).size;
  if (answered < MIN_BLANKS || answered > MAX_BLANKS) return `has ${answered} blanks`;
  const letters = story.replace(/\(([^)]+)\)/g, "").replace(/[^\p{L}]/gu, "").length;
  if (letters < Math.max(MIN_LETTERS, MIN_LETTERS_PER_BLANK * answered)) return "is mostly blanks";
  return null;
}

async function writeStory(client: OpenAI, idea: string, kidFriendly: boolean, length: Length, language: Language): Promise<StoryOutput> {
  const m = MESSAGES[language];
  let response;
  try {
    response = await client.responses.create({
      model: MODEL,
      // Don't keep users' ideas at OpenAI: we never fetch a response again (the default stores it for 30+ days).
      store: false,
      reasoning: { effort: "medium" },
      instructions: `${SYSTEM_PROMPT}\n\nLength: ${LENGTHS[length]}.${kidFriendly ? KID_FRIENDLY_NOTE : ""}${LANGUAGE_NOTES[language]}`,
      input: `Story idea: ${idea}`,
      text: { format: { type: "json_schema", name: "story", schema: OUTPUT_SCHEMA, strict: true } },
    });
  } catch (e) {
    if (e instanceof OpenAI.RateLimitError) {
      // OpenAI also uses 429 for an account without credits (code "insufficient_quota").
      console.error("OpenAI rate limit", e.code, e.message);
      throw new HttpError(503, m.busy);
    }
    if (e instanceof OpenAI.APIError) {
      console.error("OpenAI API error", e.status, e.message);
      throw new HttpError(502, m.failed);
    }
    throw e;
  }

  const content = response.output.flatMap((item) => (item.type === "message" ? item.content : []));
  if (content.some((c) => c.type === "refusal")) {
    return { declined: true, message: m.declined, title: "", story: "" };
  }
  if (response.status !== "completed" || !response.output_text) {
    console.error("Unexpected response status", response.status, response.incomplete_details);
    throw new HttpError(502, m.wrong);
  }
  return JSON.parse(response.output_text) as StoryOutput;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders, status: 204 });
  if (req.method !== "POST" && req.method !== "GET") return json({ error: "Use GET or POST." }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let claimId: number | null = null;
  const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
  const language = languageOf(body.language ?? new URL(req.url).searchParams.get("language"));
  const m = MESSAGES[language];

  try {
    const token = req.headers.get("Authorization")?.replace(/^Bearer /, "");
    if (!token) throw new HttpError(401, m.signIn);
    const { data: { user } } = await admin.auth.getUser(token);
    if (!user || user.is_anonymous) throw new HttpError(401, m.signIn);

    const plan = await planFor(user.id, user.email);
    if (req.method === "GET") return json({ plus: plan.plus, limit: plan.limit, left: await leftOn(admin, user.id, plan) });

    const idea = typeof body.idea === "string" ? body.idea.trim() : "";
    const kidFriendly = body.kidFriendly === true;
    const length: Length = body.length in LENGTHS ? body.length : "medium";
    if (idea.length < 3) throw new HttpError(400, m.describe);
    if (idea.length > MAX_IDEA_LENGTH) throw new HttpError(400, m.tooLong(MAX_IDEA_LENGTH));

    const { data: claimed, error: claimError } = await admin.rpc("claim_ai_generation", {
      p_user: user.id,
      p_prompt: idea,
      p_limit: plan.limit,
      p_since: plan.since,
    });
    if (claimError) throw claimError;
    if (claimed == null) {
      const error = plan.plus ? m.usedPlus : m.usedFree;
      return json({ error, left: 0, plus: plan.plus }, 429);
    }
    claimId = claimed as number;

    const openai = new OpenAI({ apiKey: Deno.env.get("OPENAI_API_KEY") });
    let output = await writeStory(openai, idea, kidFriendly, length, language);
    // One retry if the story doesn't meet the game's rules; the claim covers both attempts.
    if (!output.declined && checkStory(output.story)) output = await writeStory(openai, idea, kidFriendly, length, language);

    if (output.declined) {
      // A declined idea still counts, so it can't be retried for free.
      claimId = null;
      const left = await leftOn(admin, user.id, plan);
      const why = output.message || m.declined;
      return json({ error: `${why} ${m.stillUsed}`, left, plus: plan.plus }, 422);
    }
    const problem = checkStory(output.story);
    if (problem) {
      console.error("Generated story rejected:", problem);
      throw new HttpError(502, m.wrong);
    }

    claimId = null;
    const left = await leftOn(admin, user.id, plan);
    return json({ title: output.title.replace(/[()]/g, "").trim().slice(0, 80), text: output.story.trim(), left, plus: plan.plus });
  } catch (e) {
    if (!(e instanceof HttpError)) console.error("generate-lib failed", e);
    return json({ error: e instanceof HttpError ? e.message : m.generic }, e instanceof HttpError ? e.status : 500);
  } finally {
    // Failed generations don't count against the user.
    if (claimId != null) await admin.from("ai_generations").delete().eq("id", claimId);
  }
});
