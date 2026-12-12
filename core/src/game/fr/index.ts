// Game rules for French stories: what a blank asks for, its hint and wand words, and making the finished story agree with
// the answers ("un (Animal)" with "vache" → "une vache", "au (Lieu)" with "plage" → "à la plage", "le (Animal)" with "oiseau" → "l'oiseau").
//
// Authors write the article in the masculine form: "le", "un", "ce", "mon", and with a preposition "au", "du" (also "à le",
// "de le"). The game turns it into the form the answer's gender, number and first letter ask for, and gives adjectives the right ending.
import type { StorySegment } from '../lib';
import { adjectiveForm, contract, DETERMINER_WORDS, genderOf, inflectLastWord, isPlural, joinDeterminer, pluralOf, readDeterminer, startsWithVowel } from './inflect';
import { bare, CATEGORIES, fold, FOLDED, type Category } from './words';

type Form = 'indef' | 'plural';
interface PromptInfo {
	category: Category;
	form: Form;
}

/** Ways of writing a word type, mapped to a category (accent-free): "Truc" → "nom commun", "Boulot" → "metier". The order matters. */
const ALIASES: [RegExp, string][] = [
	[/^(verbe|action)\b.*(en -?ant|gerondif|participe present)/, 'verbe en -ant'],
	[/^(verbe|action)\b.*(participe passe|\ba\b|\bavait\b|passe compose)/, 'verbe au participe passe'],
	[/^(verbe|action)\b.*(imparfait|etait|hier)/, "verbe a l'imparfait"],
	[/^(verbe|action)\b.*(present|maintenant)/, 'verbe au present'],
	[/^(verbe|action|infinitif)\b/, 'verbe'],
	[/comparatif/, 'comparatif'],
	[/superlatif/, 'superlatif'],
	[/^(adj|adjectif|qualificatif|description|qualite|caracteristique)\b/, 'adjectif'],
	[/^(adverbe|adv)\b/, 'adverbe'],
	[/^(nom|nom commun|substantif|chose|choses|objet|truc|machin)$/, 'nom commun'],
	[/^(prenom (de |d')?(garcon|homme|masculin)|nom (de |d')?(garcon|homme)|garcon|homme)$/, 'prenom masculin'],
	[/^(prenom (de |d')?(fille|femme|feminin)|nom (de |d')?(fille|femme)|fille|femme)$/, 'prenom feminin'],
	[/^(patronyme|nom de la famille)$/, 'nom de famille'],
	[/^(nom propre|surnom|nom de personne|petit nom)$/, 'prenom'],
	[/^(endroit|place|site)$/, 'lieu'],
	[/^(capitale|village)$/, 'ville'],
	[/^(nation|etat)$/, 'pays'],
	[/^(bestiole|petite bete|bete)$/, 'insecte'],
	[/^(monstre|etre fantastique|etre magique|personnage de conte)$/, 'creature'],
	[/^(animal domestique|compagnon)$/, 'animal de compagnie'],
	[/^(nourriture|repas|aliment|cuisine)$/, 'plat'],
	[/^(sucrerie|douceur|desserts?)$/, 'dessert'],
	[/^(confiserie|friandise|bonbons)$/, 'bonbon'],
	[/^(breuvage|drink|boissons?)$/, 'boisson'],
	[/^(sentiment|humeur|etat d'esprit)$/, 'emotion'],
	[/^(travail|profession|boulot|job)$/, 'metier'],
	[/^(habit|tenue|habits)$/, 'vetement'],
	[/^(son|onomatopee|effet sonore)$/, 'bruit'],
	[/^(climat|meteorologie)$/, 'meteo'],
	[/^(temps|periode|laps de temps|unite de temps|moment|quantite de temps)$/, 'duree'],
	[/^(moyen de transport|transport)$/, 'vehicule'],
	[/^(mobilier|meubles)$/, 'meuble'],
	[/^(construction|edifice)$/, 'batiment'],
	[/^(ustensile|outils)$/, 'outil'],
	[/^(piece|salle|chambre de la maison)$/, 'piece de la maison'],
	[/^(matiere|materiaux)$/, 'materiau'],
	[/^(parent|membre de la famille|proche)$/, 'famille'],
	[/^(cours|discipline|matiere)( a l'ecole| scolaire)?$/, 'matiere scolaire'],
	[/^(loisir|hobby|activite)$/, 'passe-temps'],
	[/^(heros|super heros|superheros)$/, 'super-heros'],
	[/^(figure historique|personnalite historique)$/, 'personnage historique'],
	[/^(star|vedette|personne celebre|personnalite|chanteur celebre|acteur|actrice|footballeur|influenceur|youtubeur|chanteur|chanteuse)$/, 'celebrite'],
	[/^(titre de chanson|musique|morceau)$/, 'chanson'],
	[/^(titre de film|long metrage)$/, 'film'],
	[/^(emission|serie tele|programme tv|emission tele|serie televisee)$/, 'serie'],
	[/^(entreprise|societe|firme)$/, 'marque'],
	[/^(mot drole|mot invente|mot bizarre|mot fou|mot idiot|charabia)$/, 'mot rigolo'],
	[/^(couleurs?)$/, 'couleur'],
	[/^(numero|chiffre)\b/, 'nombre'],
	[/^nombre\b/, 'nombre'],
	[/^ville\b/, 'ville'],
	[/^fruit\b/, 'fruit'],
	[/^animal\b/, 'animal'],
	[/^adjectif\b/, 'adjectif'],
	[/^verbe\b/, 'verbe'],
	[/^prenom\b/, 'prenom'],
];

/** English word types, for French stories written with English blanks like (Animal). */
const ENGLISH: Record<string, string> = {
	adjective: 'adjectif',
	noun: 'nom commun',
	verb: 'verbe',
	adverb: 'adverbe',
	name: 'prenom',
	place: 'lieu',
	food: 'plat',
	number: 'nombre',
	'body part': 'partie du corps',
	country: 'pays',
	emotion: 'emotion',
	feeling: 'emotion',
	occupation: 'metier',
	job: 'metier',
	sound: 'bruit',
	'article of clothing': 'vetement',
	clothing: 'vetement',
	weather: 'meteo',
	superhero: 'super-heros',
	'historical figure': 'personnage historique',
	vegetable: 'legume',
	vehicle: 'vehicule',
	celebrity: 'celebrite',
	exclamation: 'exclamation',
	beverage: 'boisson',
	drink: 'boisson',
	insect: 'insecte',
	room: 'piece de la maison',
	building: 'batiment',
	furniture: 'meuble',
	toy: 'jouet',
	tool: 'outil',
	bird: 'oiseau',
	fish: 'poisson',
	pet: 'animal de compagnie',
	monster: 'creature',
	disease: 'maladie',
	candy: 'bonbon',
	movie: 'film',
	song: 'chanson',
	'tv show': 'serie',
	month: 'mois',
	'day of the week': 'jour de la semaine',
	letter: 'lettre',
	word: 'mot',
	'silly word': 'mot rigolo',
	superlative: 'superlatif',
	comparative: 'comparatif',
	'verb -ing': 'verbe en -ant',
	'verb -ed': 'verbe au participe passe',
	'past tense verb': "verbe a l'imparfait",
	'boy name': 'prenom masculin',
	'girl name': 'prenom feminin',
	'last name': 'nom de famille',
};

// Leading words that don't change what kind of word is asked for: "Ton animal préféré", "Un type de fruit", "Un autre prénom".
const FILLER = /^(?:le|la|les|un|une|des|du|de la|ton|ta|tes|son|sa|ses|mon|ma|mes|ce|cet|cette|ces|meme|autre|quelque|n'importe quel|n'importe quelle|type de|sorte de|genre de|espece de|nom de(?: la| un| une)?(?! (?:famille|garcon|fille|homme|femme)\b)|the|a|an|your|same|random|another)\s+/;
// Leading words with an apostrophe: "l'animal", "nom d'un animal".
const FILLER_ELIDED = /^(?:l'|d'|nom d'(?:un |une )?|prenom d'(?:un |une )?|autre )/;
// Words that follow a word type without changing it: "animal préféré", "fruit qui te plaît".
const TRAILING = /\s+(prefere|preferee|preferes|preferees|favori|favorite|qui .*|du jour|de la chance)$/;

function tidy(prompt: string): string {
	let t = fold(prompt)
		.toLowerCase()
		.replace(/\//g, ' ou ')
		.replace(/[0-9()[\]{}"“”«»#:!?¡¿.*,]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	for (let prev = ''; prev !== t; ) {
		prev = t;
		t = t.replace(FILLER, '').replace(FILLER_ELIDED, '').replace(TRAILING, '');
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

/** Singular guesses for the first word of a plural word type: "animaux" → "animal", "fruits" → "fruit", "parties du corps". */
function singularsOf(t: string): string[] {
	const [first, ...rest] = t.split(' ');
	if (!/[sx]$/.test(first) || first.length < 4) return [];
	const forms = [first.slice(0, -1)];
	if (first.endsWith('aux')) forms.push(`${first.slice(0, -3)}al`);
	return forms.map((f) => [f, ...rest].join(' '));
}

/** What a blank asks for: "Animal au pluriel" → the animal category, plural. Null when it isn't recognised. */
function promptInfo(prompt: string): PromptInfo | null {
	const label = prompt.replace(/\s*\d+$/, '');
	let form: Form = 'indef';
	let t = tidy(label);
	if (!t) return null;
	const plural = t.match(/^(.+?) (au |en )?pluriel$/) ?? t.match(/^pluriel (de |du |des |d')?(.+)$/);
	if (plural) {
		form = 'plural';
		t = (plural[0].startsWith('pluriel') ? plural[2] : plural[1]).trim();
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
	// "Animal marin", "Grand animal": drop words from the back, then from the front.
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

/** "a, b et c". */
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} et ${words[words.length - 1]}`);

/** Help text for a blank, e.g. "Un animal : éléphant, girafe, écureuil." */
export function describe(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info) return '';
	const { category, form } = info;
	if (form === 'indef' || category.kind === 'other') return category.hint;
	const examples = category.words.slice(0, 3).map((w) => shape(bare(w), info));
	const head = category.hint.replace(/\s*:.*$/, '');
	return `${head}. Au pluriel, comme ${list(examples)}.`;
}

/** A random wand word in the form the blank asks for, or '' when there is none. */
export function fill(prompt: string): string {
	const info = promptInfo(prompt);
	if (!info?.category.words.length) return '';
	const words = info.category.words;
	return shape(bare(words[Math.floor(Math.random() * words.length)]), info);
}

// ----- Agreement in the finished story -----

const MATCH_ADVERB = 'très|trop|plus|moins|assez|tout|bien|si|aussi|vraiment|super|peu';
const MATCH_VERB = 'est|était|sera|serait|semble|semblait|paraît|paraissait|devint|devenait|reste|restait|sont|étaient|seront|semblent|semblaient|paraissent|restent|ont l’air|a l’air|avait l’air';
const PREPOSITIONS = 'à|de';
/** The text before a blank ends with a determiner, maybe with a preposition: "au ", "de le ", "un ". */
const DETERMINER_END = new RegExp(`(^|[^\\p{L}'’])(?:(${PREPOSITIONS})\\s+)?(${DETERMINER_WORDS})(\\s+)$`, 'iu');
/** A determiner, an optional adverb at the end of the text: "une très ". */
const DETERMINER_ADVERB_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})\\s+(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
/** "la maison était très ", "les chats ": determiner, a noun, maybe a verb like "était", maybe an adverb. */
const NOUN_AFTER_DETERMINER_END = new RegExp(`(^|[^\\p{L}'’])(${DETERMINER_WORDS})\\s+([\\p{L}-]+)\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'iu');
const NOUN_BLANK_AFTER = new RegExp(`^\\s+(?:(?:${MATCH_VERB})\\s+)?(?:(?:${MATCH_ADVERB})\\s+)?$`, 'i');
/** What the player typed starts with a determiner of their own, "la maison de mamie". */
const OWN_DETERMINER = /^((le|la|les|un|une|des|du|ce|cet|cette|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|au|aux|à la|de la)\s+\S|(l|à l|de l)['’]\S)/i;
/** Between adjective blanks that describe the same noun: " ", ", " or " et ". */
const ADJECTIVE_LINK = /^(\s+|\s*,\s+|\s+et\s+)$/i;

const matchCase = (word: string, like: string) => (like[0] === like[0].toUpperCase() && like[0] !== like[0].toLowerCase() ? word[0].toUpperCase() + word.slice(1) : word);

interface Head {
	/** Null when the noun can be either ("un/une astronaute") or its gender is unknown. */
	gender: 'm' | 'f' | null;
	plural: boolean;
	/** The word right after the adjectives, to know whether it starts with a vowel ("un bel arbre"). */
	next?: string;
}

/**
 * Makes the words around the answers agree with them, in place:
 * - "un (Animal)" with "vache" → "une vache"; "le (Animal)" with "oiseau" → "l'oiseau"; "ce (Animal)" with "âne" → "cet âne".
 * - "au (Lieu)" with "plage" → "à la plage"; "du (Lieu)" with "école" → "de l'école"; "au (Pays)" with "France" → "en France".
 * - "une (Adjectif) (Animal)" with "petit" → "une petite vache"; "un (Adjectif) (Animal)" with "beau", "arbre" → "un bel arbre".
 * - "de (Nom)" with "eau" → "d'eau"; "à" + "le parc" typed by the player → "au parc".
 * `prompts` are the blanks' labels by prompt index; `answered` says which have a player's word.
 */
export function agree(segments: StorySegment[], prompts: string[], answered: boolean[]): void {
	const infos = prompts.map((p) => promptInfo(p));
	const wordInfo = (i: number) => {
		const s = segments[i];
		return s?.kind === 'word' && answered[s.promptIndex] ? infos[s.promptIndex] : null;
	};
	const isNoun = (i: number) => wordInfo(i)?.category.kind === 'noun';
	const isAdjective = (i: number) => {
		const info = wordInfo(i);
		return info?.category.kind === 'adjective' && info.form === 'indef';
	};
	/** 'm' or 'f' when the blank asks for a boy's or a girl's first name. */
	const nameGender = (i: number): 'm' | 'f' | null => {
		const category = wordInfo(i)?.category;
		return category === FOLDED['prenom masculin'] ? 'm' : category === FOLDED['prenom feminin'] ? 'f' : null;
	};
	/** Gender and number of a noun blank's answer. */
	const nounHead = (i: number): Head => {
		const answer = segments[i].text;
		const gender = genderOf(answer);
		return { gender: gender === 'm' || gender === 'f' ? gender : null, plural: wordInfo(i)!.form === 'plural' || isPlural(answer), next: answer };
	};
	/** Index of the text before a run of adjective blanks ending at `i`: "une (Adj) (Adj) (Animal)". */
	const textBefore = (i: number): number => {
		let j = i - 1;
		while (j >= 2 && isAdjective(j - 1) && ADJECTIVE_LINK.test(segments[j].text)) j -= 2;
		return j;
	};

	// The head noun an adjective group agrees with, from the noun blank next to it or the noun written in the story.
	const headFor = (first: number, last: number): Head | null => {
		const lead = segments[first - 1]?.text ?? '';
		const after = segments[last + 1]?.text ?? '';
		const fromDeterminer = (text: string) => {
			const det = text.match(DETERMINER_ADVERB_END)?.[2];
			return det ? readDeterminer(det) : null;
		};
		// "une (Adjectif) (Animal)": the noun after the adjectives.
		if (/^\s+$/.test(after) && isNoun(last + 2)) {
			const head = nounHead(last + 2);
			return { ...head, gender: head.gender ?? fromDeterminer(lead)?.gender ?? null };
		}
		// A masculine or feminine first name before the verb ("(Prénom féminin) était (Adjectif)") tells the gender too.
		if (first >= 2 && NOUN_BLANK_AFTER.test(lead) && nameGender(first - 2)) return { gender: nameGender(first - 2), plural: false };
		// "(Animal) (Adjectif)" and "(Animal) était (Adjectif)": the noun before them.
		if (first >= 2 && isNoun(first - 2) && NOUN_BLANK_AFTER.test(lead)) {
			const head = nounHead(first - 2);
			return { ...head, gender: head.gender ?? fromDeterminer(segments[first - 3]?.text ?? '')?.gender ?? null };
		}
		// A noun written in the story: "une (Adjectif) maison", "la maison était (Adjectif)", "le chat (Adjectif)".
		const det = lead.match(DETERMINER_ADVERB_END);
		if (det) {
			const read = readDeterminer(det[2]);
			const next = after.match(/^\s+([\p{L}'’-]+)/u)?.[1];
			const nextGender = next ? genderOf(next) : null;
			if (next && nextGender) return { gender: nextGender === 'c' ? read?.gender ?? null : nextGender, plural: isPlural(next) || !!read?.plural, next };
			return read ? { gender: read.gender, plural: !!read.plural, next } : null;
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
		for (let j = first; j <= last; j += 2) {
			const next = j < last ? segments[j + 2].text : head.next ?? '';
			segments[j].text = inflectLastWord(segments[j].text, (w) => adjectiveForm(w, head.gender, head.plural, startsWithVowel(next)));
		}
	}

	// Nouns: the determiner before one follows its gender, number and first letter (or the first adjective's).
	for (let i = 1; i < segments.length; i += 2) {
		if (!isNoun(i)) continue;
		const at = textBefore(i);
		const lead = segments[at];
		const m = lead.text.match(DETERMINER_END);
		if (!m) continue;
		const read = readDeterminer(m[3], m[2]);
		if (!read) continue;
		if (OWN_DETERMINER.test(segments[i].text)) {
			// The player typed their own article: drop the story's, but keep the preposition ("au" becomes "à").
			lead.text = lead.text.replace(DETERMINER_END, (_, before: string, _p: string, _d: string, space: string) => before + (read.prep ? `${read.prep}${space}` : ''));
			continue;
		}
		const { gender, plural } = nounHead(i);
		const next = at < i - 1 ? segments[at + 1].text : segments[i].text;
		const vowel = startsWithVowel(next);
		let joined = joinDeterminer(read, gender, plural, vowel);
		// Countries: "au (Pays)" is "en France" or "au Canada", "du (Pays)" is "de France" or "du Canada".
		if (wordInfo(i)?.category === FOLDED.pays && read.family === 'le' && read.prep && !plural && (gender === 'f' || vowel)) {
			joined = read.prep === 'à' ? { text: 'en', elided: false } : vowel ? { text: 'd’', elided: true } : { text: 'de', elided: false };
		}
		if (!joined) continue;
		const result = joined;
		lead.text = lead.text.replace(DETERMINER_END, (_, before: string, prep: string | undefined, det: string, space: string) => before + matchCase(result.text, prep ?? det) + (result.elided ? '' : space));
	}

	// "à" + "le parc" typed by the player → "au parc"; "de" + a vowel → "d’".
	for (let i = 1; i < segments.length; i += 2) {
		if (!wordInfo(i)) continue;
		const lead = segments[i - 1];
		const text = segments[i].text;
		const article = text.match(/^(le|les)\s+\S/i)?.[1];
		const prep = lead.text.match(/(^|[^\p{L}'’])(à|de)\s+$/iu);
		const joined = prep && article ? contract(prep[2], article) : null;
		if (prep && joined) {
			lead.text = lead.text.replace(/(^|[^\p{L}'’])(à|de)(\s+)$/iu, (_, before: string, p: string, space: string) => before + matchCase(joined, p) + space);
			segments[i].text = text.replace(/^(le|les)\s+/i, '');
		} else if (prep && prep[2].toLowerCase() === 'de' && startsWithVowel(text) && !OWN_DETERMINER.test(text)) {
			lead.text = lead.text.replace(/(^|[^\p{L}'’])(de)\s+$/iu, (_, before: string, p: string) => `${before}${matchCase('d’', p)}`);
		}
	}
}

export { CATEGORIES };
