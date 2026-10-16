// Game rules for Portuguese stories (neutral, for Brazil and Portugal): what a blank asks for, its hint and wand words, and
// making the finished story agree with the answers ("um (Animal)" with "vaca" → "uma vaca", "ao (Lugar)" with "praia" → "à praia").
//
// Authors write the article in the masculine form: "o", "um", and with a preposition "ao", "do", "no", "pelo". The game turns it
// into the form the answer's gender and number ask for and gives adjectives the right ending.
import type { StorySegment } from '../lib';
import { ADJECTIVE_DETERMINER_WORDS, adjectiveForm, contract, DETERMINER_WORDS, genderOf, inflectLastWord, isPlural, joinDeterminer, POSSESSIVE_WORDS, pluralOf, readDeterminer } from './inflect';
import { bare, CATEGORIES, fold, FOLDED, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (accent-free): "Coisa" → "substantivo", "Roupa" stays. The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verbo|acao)\b.*(participio|\btem\b|\bhavia\b|ado\b|ido\b)/, 'verbo no participio'],
	[/^(verbo|acao)\b.*(passado|preterito|ontem)/, 'verbo no passado'],
	[/^(verbo|acao)\b.*(presente|agora)/, 'verbo no presente'],
	[/^(verbo|acao|infinitivo)\b/, 'verbo'],
	[/comparativ/, 'comparativo'],
	[/superlativ/, 'superlativo'],
	[/^(adj|adjetivo|adjectivo|palavra descritiva|descricao|qualidade|caracteristica)\b/, 'adjetivo'],
	[/^(adverbio|adv)\b/, 'adverbio'],
	[/^(substantivo|nome comum|coisa|coisas|objeto|objecto)$/, 'substantivo'],
	[/^(nome de (um )?(menino|rapaz|homem|garoto)|nome de menino|nome masculino|menino|rapaz|garoto)$/, 'nome masculino'],
	[/^(nome de (uma )?(menina|rapariga|mulher|garota)|nome de menina|nome feminino|menina|rapariga|garota)$/, 'nome feminino'],
	[/^(apelido|sobrenome|ultimo nome|nome de familia|nome da familia)$/, 'nome de familia'],
	[/^(nome proprio|nome de pessoa|alcunha|primeiro nome)$/, 'nome'],
	[/^(sitio|local|localizacao|destino)$/, 'lugar'],
	[/^(povoacao|vila|capital)$/, 'cidade'],
	[/^(nacao)$/, 'pais'],
	[/^(desporto|esporte)$/, 'modalidade'],
	[/^(comodo|divisao|quarto da casa|sala da casa|comodo da casa)$/, 'divisao da casa'],
	[/^(bicho|bichinho)$/, 'inseto'],
	[/^(passaro)$/, 'ave'],
	[/^(monstro|ser fantastico|ser magico|criatura fantastica|personagem de conto)$/, 'criatura'],
	[/^(prato|alimento|refeicao)$/, 'comida'],
	[/^(guloseima|rebucado|chiclete|doces)$/, 'doce'],
	[/^(bolacha|biscoito|sobremesas?)$/, 'sobremesa'],
	[/^(refresco|sumo|suco)$/, 'bebida'],
	[/^(verdura|hortalica)$/, 'legume'],
	[/^(peca de roupa|roupa|vestuario|peca de vestuario)$/, 'roupa'],
	[/^(trabalho|oficio|emprego|ocupacao)$/, 'profissao'],
	[/^(sentimento|estado de espirito|humor)$/, 'emocao'],
	[/^(barulho|ruido|efeito sonoro|onomatopeia)$/, 'som'],
	[/^(interjeicao|grito|expressao)$/, 'exclamacao'],
	[/^(tempo atmosferico|meteorologia|estado do tempo)$/, 'clima'],
	[/^(tempo|periodo de tempo|quantidade de tempo|unidade de tempo|periodo|momento)$/, 'duracao'],
	[/^(transporte|meio de transporte)$/, 'veiculo'],
	[/^(mobilia|moveis)$/, 'movel'],
	[/^(construcao)$/, 'edificio'],
	[/^(utensilio)$/, 'ferramenta'],
	[/^(parente|membro da familia|familia)$/, 'familiar'],
	[/^(materia|aula|curso|materia da escola)$/, 'disciplina'],
	[/^(danca|passo de danca)$/, 'danca'],
	[/^(hobby|hobbie|atividade de lazer|passa-tempo)$/, 'passatempo'],
	[/^(letra do alfabeto)$/, 'letra'],
	[/^(heroi|super heroi|super-heroi)$/, 'super-heroi'],
	[/^(figura historica|pessoa historica)$/, 'personagem historica'],
	[/^(celebridade|pessoa famosa|cantor famoso|ator|atriz|futebolista|jogador|influencer|youtuber|desportista|atleta|cantor|cantora)$/, 'famoso'],
	[/^(titulo de cancao|musica|tema musical)$/, 'cancao'],
	[/^(titulo de filme|fita)$/, 'filme'],
	[/^(programa de (tv|televisao)|serie de (tv|televisao)|novela|show)$/, 'serie'],
	[/^(empresa|companhia|firma)$/, 'marca'],
	[/^(palavra engracada|palavra inventada|palavra estranha|palavra louca|disparate)$/, 'palavra maluca'],
	[/^(colou?rs?|cores)$/, 'cor'],
	[/^(algarismo)\b/, 'numero'],
	[/^numero\b/, 'numero'],
	[/^nome\b|\bnome$/, 'nome'],
	[/^cidade\b/, 'cidade'],
	[/^fruta\b/, 'fruta'],
	[/^animal\b/, 'animal'],
	[/^adjetivo\b/, 'adjetivo'],
	[/^substantivo\b/, 'substantivo'],
	[/^verbo\b/, 'verbo'],
];

/** English word types, for Portuguese stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'adjetivo',
	noun: 'substantivo',
	verb: 'verbo',
	adverb: 'adverbio',
	name: 'nome',
	place: 'lugar',
	food: 'comida',
	number: 'numero',
	'body part': 'parte do corpo',
	country: 'pais',
	emotion: 'emocao',
	feeling: 'emocao',
	occupation: 'profissao',
	job: 'profissao',
	sound: 'som',
	'article of clothing': 'roupa',
	clothing: 'roupa',
	weather: 'clima',
	superhero: 'super-heroi',
	'historical figure': 'personagem historica',
	instrument: 'instrumento',
	vegetable: 'legume',
	vehicle: 'veiculo',
	celebrity: 'famoso',
	exclamation: 'exclamacao',
	beverage: 'bebida',
	drink: 'bebida',
	insect: 'inseto',
	room: 'divisao da casa',
	building: 'edificio',
	furniture: 'movel',
	toy: 'brinquedo',
	tool: 'ferramenta',
	bird: 'ave',
	fish: 'peixe',
	pet: 'animal de estimacao',
	monster: 'criatura',
	sport: 'modalidade',
	disease: 'doenca',
	dessert: 'sobremesa',
	candy: 'doce',
	movie: 'filme',
	song: 'cancao',
	'tv show': 'serie',
	month: 'mes',
	'day of the week': 'dia da semana',
	letter: 'letra',
	word: 'palavra',
	'silly word': 'palavra maluca',
	superlative: 'superlativo',
	comparative: 'comparativo',
	'verb -ed': 'verbo no passado',
	'past tense verb': 'verbo no passado',
	'boy name': 'nome masculino',
	'girl name': 'nome feminino',
	'last name': 'nome de familia',
};

// Leading words that don't change what kind of word is asked for: "O teu animal favorito", "Um tipo de fruta", "Outro nome".
const FILLER = /^(o|a|os|as|um|uma|uns|umas|teu|tua|seu|sua|meu|minha|mesmo|mesma|outro|outra|outros|outras|algum|alguma|qualquer|novo|nova|tipo de|tipo|classe de|especie de|nome de( um| uma| o| a)?(?! (menino|menina|rapaz|rapariga|homem|mulher|garoto|garota|familia)\b)|the|a|an|your|same|random|another)\s+/;
// Words that follow a word type without changing it: "animal favorito", "fruta que gosta".
const TRAILING = /\s+(favorito|favorita|favoritos|favoritas|que .*|do dia|da sorte)$/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' ou ')
		.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(TRAILING, '');
	}
	return t;
}

/** The accent-free category key for a tidied word type, or null. */
function keyFor(t: string): string | null {
	if (FOLDED[t]) return t;
	const alias = ALIASES.find(([re]) => re.test(t))?.[1];
	if (alias && FOLDED[alias]) return alias;
	if (ENGLISH[t] && FOLDED[ENGLISH[t]]) return ENGLISH[t];
	return null;
}

/** Singular guesses for the first word of a plural word type: "animais" → "animal", "frutas" → "fruta", "partes do corpo". */
function singularsOf(t: string): string[] {
	const [first, ...rest] = t.split(' ');
	if (!first.endsWith('s') || first.length < 4) return [];
	const forms = [first.slice(0, -1), first.slice(0, -2)];
	if (first.endsWith('ais')) forms.push(`${first.slice(0, -3)}al`);
	if (first.endsWith('oes')) forms.push(`${first.slice(0, -3)}ao`);
	return forms.map((f) => [f, ...rest].join(' '));
}

/** What a blank asks for: "Animal no plural" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	const label = prompt.replace(/\s*\d+$/, '');
	let form: Form = 'indef';
	let t = tidy(label);
	if (!t) return null;
	const plural = t.match(/^(.+?) (no |em )?plural$/) ?? t.match(/^plural (de |do |da )?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('plural') ? plural[2] : plural[1]).trim();
	}
	let key = keyFor(t);
	if (!key) {
		for (const s of singularsOf(t)) {
			key = keyFor(s);
			if (key) {
				form = 'plural';
				break;
			}
		}
	}
	// "Animal marinho", "Grande animal": drop words from the back, then from the front.
	const words = t.split(' ');
	for (let n = words.length - 1; !key && n >= 1; n--) key = keyFor(words.slice(0, n).join(' '));
	for (let i = 1; !key && i < words.length; i++) key = keyFor(words.slice(i).join(' '));
	return key ? { category: FOLDED[key], form } : null;
}

/** A word in the form the blank asks for. */
function shape(word: string, { category, form }: PromptInfo): string {
	if (form !== 'plural') return word;
	if (category.kind === 'noun') return pluralOf(word);
	if (category.kind === 'adjective') return adjectiveForm(word, 'm', true);
	return word;
}

/** "a, b e c". */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} e ${words[words.length - 1]}`);

/** Help text for a blank, e.g. "Um animal: elefante, girafa, esquilo." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/:.*$/, '');
	return `${head}. No plural, como ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// ----- Agreement in the finished story -----

const MATCH_ADVERB = 'muito|tão|mais|menos|bastante|demasiado|super|bem|pouco';
const MATCH_VERB = 'era|é|está|estava|foi|ficou|parecia|parece|eram|são|estão|estavam|foram|ficaram|parecem|seria|será';
const PREPOSITIONS = 'de|em|por|a';
/** The text before a blank ends with a determiner, maybe with a preposition: "no ", "um ", "em um ". */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}])(?:(${PREPOSITIONS})\\s+)?(${DETERMINER_WORDS})(\\s+)$`, 'iu');
/** An article and a possessive at the end of the text before a blank, with the preposition: "o meu ", "no meu ". */
const ARTICLE_POSSESSIVE_END = new RegExp(`(^|[^\\p{L}])(?:(${PREPOSITIONS})\\s+)?(${DETERMINER_WORDS})\\s+(${POSSESSIVE_WORDS})(\\s+)$`, 'iu');
/** A determiner, an optional adverb at the end of the text: "uma muito ". */
const DETERMINER_ADVERB_END = new RegExp(`(^|[^\\p{L}])(${ADJECTIVE_DETERMINER_WORDS}|três|quatro|cinco)\\s+(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
/** "a casa era muito ", "os cães ": determiner, a noun, maybe a verb like "era", maybe an adverb. */
const NOUN_AFTER_DETERMINER_END = new RegExp(`(^|[^\\p{L}])(${ADJECTIVE_DETERMINER_WORDS}|três|quatro|cinco)\\s+([\\p{L}-]+)\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
const NOUN_BLANK_AFTER = new RegExp(`^\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'i');
/** Verbs that go with the preposition "a" ("fui a", "chegou a", "assistiu a"), so a plain "a" after them isn't an article. */
const A_VERBS = /^(ir|vou|vais|vai|vamos|vão|fui|foi|foram|ia|iam|irá|irão|chegar|chego|chega|chegou|chegaram|voltar|voltou|voltaram|regressar|regressou|assistir|assisti|assistiu|assistiram|ligar|ligou|telefonou|respondeu|respondi|pertence|obedece|obedeceu|sorriu|viajou|viajar)$/i;
/** What the player typed starts with a determiner of their own, "a casa da avó". */
const OWN_DETERMINER = /^(o|a|os|as|um|uma|uns|umas|meu|minha|meus|minhas|teu|tua|seu|sua|seus|suas|nosso|nossa|este|esta|estes|estas|esse|essa|esses|essas|aquele|aquela|aqueles|aquelas|outro|outra|outros|outras|algum|alguma|alguns|algumas)\s+\S/i;
/** Between adjective blanks that describe the same noun: " ", ", " or " e ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+e\s+)$/i;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

interface Head {
	/** Null when the noun can be either ("o/a dentista") or its gender is unknown. */
	gender: 'm' | 'f' | null;
	plural: boolean;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "um (Animal)" with "vaca" → "uma vaca"; "ao (Lugar)" with "praia" → "à praia"; "no (Lugar)" → "na praia".
 * - "uma (Adjetivo) (Animal)" with "pequeno" → "uma pequena vaca"; "os (Animal) (Adjetivo)" → "os cães pequenos".
 * - "a (Lugar)" with "o parque" → "ao parque": the player's own article wins and joins the preposition.
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (i: number) => wordInfo(i)?.category.kind === 'noun';
	/** 'm' or 'f' when the blank asks for a man's or a woman's name. */
	const nameGender = (i: number): 'm' | 'f' | null => {
		const category = wordInfo(i)?.category;
		return category === FOLDED['nome masculino'] ? 'm' : category === FOLDED['nome feminino'] ? 'f' : null;
	};
	const isAdjective = (i: number) => {
		const info = wordInfo(i);
		return info?.category.kind === 'adjective' && info.form === 'indef';
	};
	/** Gender and number of a noun blank's answer. */
	const nounHead = (i: number): Head => {
		const answer = segments[i].text;
		const gender = genderOf(answer);
		return { gender: gender === 'm' || gender === 'f' ? gender : null, plural: wordInfo(i)!.form === 'plural' || isPlural(answer) };
	};
	/** Index of the text before a run of adjective blanks ending at `i`: "uma (Adj) (Adj) (Animal)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};

	// Nouns: the determiner before one (and any adjective blanks in between) follows its gender and number.
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const lead = segments[textBefore(i)];
		const possessive = lead.text.match(ARTICLE_POSSESSIVE_END);
		const article = possessive ? readDeterminer(possessive[3], possessive[2]) : null;
		if (possessive && article && article.family === 'o' && !OWN_DETERMINER.test(segments[i].text)) {
			// "o meu (Animal)": both words follow the noun.
			const { gender, plural } = nounHead(i);
			const first = joinDeterminer(article, gender, plural);
			const second = joinDeterminer({ family: readDeterminer(possessive[4])!.family, gender: null, plural: null }, gender, plural);
			if (first && second) {
				lead.text = lead.text.replace(ARTICLE_POSSESSIVE_END, (_, before: string, prep: string | undefined, det: string, _p: string, space: string) => `${before}${matchCase(first, prep ?? det)} ${second}${space}`);
			}
			continue;
		}
		const m = lead.text.match(DETERMINER_END);
		if (!m) continue;
		let read = readDeterminer(m[3], m[2]);
		// A plain "a" after a verb that takes it ("Fui a (Lugar)") is the preposition, as if it were written "ao".
		if (read && !m[2] && m[3].toLowerCase() === 'a' && A_VERBS.test(lead.text.slice(0, (m.index ?? 0) + m[1].length).trimEnd().split(/\s+/).at(-1) ?? '')) {
			read = { family: 'o', gender: 'm', plural: false, prep: 'a' };
		}
		if (!read) continue;
		if (OWN_DETERMINER.test(segments[i].text)) {
			// The player typed their own article: drop the story's, but keep the preposition ("ao" becomes "a").
			lead.text = lead.text.replace(DETERMINER_END, (_, before: string, _p: string, _d: string, space: string) => before + (read.prep ? `${read.prep}${space}` : ''));
			continue;
		}
		const { gender, plural } = nounHead(i);
		const joined = joinDeterminer(read, gender, plural);
		if (joined) lead.text = lead.text.replace(DETERMINER_END, (_, before: string, prep: string | undefined, det: string, space: string) => before + matchCase(joined, prep ?? det) + space);
	}

	// The head noun an adjective group agrees with, from the noun blank next to it or the noun written in the story.
	const headFor = (first: number, last: number): Head | null => {
		const lead = segments[first - 1]?.text ?? '';
		const after = segments[last + 1]?.text ?? '';
		const fromDeterminer = (text: string) => {
			const det = text.match(DETERMINER_ADVERB_END)?.[2];
			return det ? readDeterminer(det) : null;
		};
		// "uma (Adjetivo) (Animal)": the noun after the adjectives.
		if (/^\s+$/.test(after) && isNoun(last + 2)) {
			const head = nounHead(last + 2);
			return { ...head, gender: head.gender ?? fromDeterminer(lead)?.gender ?? null };
		}
		// "(Animal) (Adjetivo)" and "(Animal) era (Adjetivo)": the noun before them.
		// A masculine or feminine name before the verb ("(Nome feminino) estava (Adjetivo)") tells the gender too.
		if (first >= 2 && NOUN_BLANK_AFTER.test(lead) && nameGender(first - 2)) return { gender: nameGender(first - 2), plural: false };
		if (first >= 2 && isNoun(first - 2) && NOUN_BLANK_AFTER.test(lead)) {
			const head = nounHead(first - 2);
			return { ...head, gender: head.gender ?? fromDeterminer(segments[first - 3]?.text ?? '')?.gender ?? null };
		}
		// A noun written in the story: "uma (Adjetivo) casa", "a casa era (Adjetivo)", "o cão (Adjetivo)".
		const det = lead.match(DETERMINER_ADVERB_END);
		if (det) {
			const read = readDeterminer(det[2]);
			const next = after.match(/^\s+([\p{L}-]+)/u)?.[1];
			const nextGender = next ? genderOf(next) : null;
			if (next && nextGender) return { gender: nextGender === 'c' ? read?.gender ?? null : nextGender, plural: isPlural(next) || !!read?.plural };
			return read ? { gender: read.gender, plural: !!read.plural } : null;
		}
		const subject = lead.match(NOUN_AFTER_DETERMINER_END);
		if (subject) {
			const read = readDeterminer(subject[2]);
			const gender = genderOf(subject[3]);
			if (gender) return { gender: gender === 'c' ? read?.gender ?? null : gender, plural: isPlural(subject[3]) || !!read?.plural };
		}
		return null;
	};

	// Adjectives, a run of blanks at a time.
	const done = new Set<number>();
	for (let i = 1; i < segments.length; i += 2) {
		if (!isAdjective(i) || done.has(i)) continue;
		let first = i;
		while (first >= 3 && isAdjective(first - 2) && ADJECTIVE_LINK.test(segments[first - 1].text)) first -= 2;
		let last = i;
		while (last + 2 < segments.length && isAdjective(last + 2) && ADJECTIVE_LINK.test(segments[last + 1].text)) last += 2;
		for (let j = first; j <= last; j += 2) done.add(j);
		const head = headFor(first, last);
		if (!head) continue;
		for (let j = first; j <= last; j += 2) segments[j].text = inflectLastWord(segments[j].text, (w) => adjectiveForm(w, head.gender, head.plural));
	}

	// "a (Lugar)" with "o parque" → "ao parque"; "em" + "a praia" → "na praia".
	for (let i = 1; i < segments.length; i += 2) {
		if (!wordInfo(i)) continue;
		const article = segments[i].text.match(/^(o|a|os|as)\s+\S/i)?.[1];
		if (!article) continue;
		const lead = segments[i - 1];
		const prep = lead.text.match(/(^|[^\p{L}])(de|em|por|a)\s+$/iu);
		const joined = prep ? contract(prep[2], article) : null;
		if (!prep || !joined) continue;
		lead.text = lead.text.replace(/(^|[^\p{L}])(de|em|por|a)(\s+)$/iu, (_, before: string, p: string, space: string) => before + matchCase(joined, p) + space);
		segments[i].text = segments[i].text.replace(/^(o|a|os|as)\s+/i, '');
	}
}

export { CATEGORIES };
