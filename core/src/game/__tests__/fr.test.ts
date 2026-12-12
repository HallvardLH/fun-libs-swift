import { describe, expect, it } from '@jest/globals';
import { getPromptDescription, getPromptFill, parseTextToLib, storyText, type ParsedLib } from '../lib';
import { adjectiveForm, genderOf, isPlural, joinDeterminer, pluralOf, readDeterminer, startsWithVowel } from '../fr/inflect';
import { bare, CATEGORIES, NOUNS } from '../fr/words';

const frLib = (text: string): ParsedLib => ({ ...parseTextToLib(text), language_code: 'fr' });
const fills = (key: string) => CATEGORIES[key].words.map(bare);
const story = (text: string, ...answers: string[]) => storyText(frLib(text), answers);

describe('French nouns', () => {
	it.each([
		['chat', 'chats'],
		['pomme', 'pommes'],
		['cheval', 'chevaux'],
		['animal', 'animaux'],
		['festival', 'festivals'],
		['gâteau', 'gâteaux'],
		['cheveu', 'cheveux'],
		['bijou', 'bijoux'],
		['trou', 'trous'],
		['hibou', 'hiboux'],
		['travail', 'travaux'],
		['pneu', 'pneus'],
		['nez', 'nez'],
		['souris', 'souris'],
		['ours', 'ours'],
		['œil', 'yeux'],
		['œuf', 'œufs'],
		['chou-fleur', 'choux-fleurs'],
		['gratte-ciel', 'gratte-ciel'],
		['tarte aux pommes', 'tartes aux pommes'],
	])('%s → %s', (word, plural) => expect(pluralOf(word)).toBe(plural));

	it('has a gender for every wand noun and a plural that reads as one', () => {
		for (const entry of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : []))) expect(entry).toMatch(/^.+:[mfc]$/);
		for (const word of Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words.map(bare) : []))) {
			expect(pluralOf(word)).toMatch(/^[a-zàâäçéèêëîïôöùûüœæ -]+$/i);
		}
		expect(Object.keys(NOUNS).length).toBeGreaterThan(300);
	});

	it('knows genders, from the list and from endings', () => {
		expect(genderOf('maison')).toBe('f');
		expect(genderOf('chat')).toBe('m');
		expect(genderOf('canapé')).toBe('m');
		expect(genderOf('liberté')).toBe('f');
		expect(genderOf('gâteau')).toBe('m');
		expect(genderOf('nation')).toBe('f');
		expect(genderOf('astronaute')).toBe('c');
		expect(genderOf('chats')).toBe('m');
		expect(genderOf('chevaux')).toBe('m');
		expect(genderOf('pommes')).toBe('f');
		expect(genderOf('tarte aux pommes')).toBe('f');
		expect(genderOf('xyzzy')).toBeNull();
	});

	it('spots plurals', () => {
		for (const w of ['chats', 'pommes', 'chevaux', 'gâteaux']) expect(isPlural(w)).toBe(true);
		for (const w of ['chat', 'pomme', 'ours', 'souris', 'nez', 'bois', 'pays']) expect(isPlural(w)).toBe(false);
	});

	it('knows which words start with a vowel sound', () => {
		for (const w of ['arbre', 'école', 'hôtel', 'homme', 'œuf', 'île', 'yaourt']) expect(startsWithVowel(w)).toBe(true);
		for (const w of ['chat', 'hibou', 'hamster', 'héros', 'haricot', 'livre']) expect(startsWithVowel(w)).toBe(false);
	});
});

describe('French determiners and adjectives', () => {
	const join = (word: string, gender: 'm' | 'f' | null, plural: boolean | null, vowel = false, prep?: string) => joinDeterminer(readDeterminer(word, prep)!, gender, plural, vowel)?.text;

	it('matches a determiner to a noun', () => {
		expect(join('un', 'f', false)).toBe('une');
		expect(join('une', 'm', false)).toBe('un');
		expect(join('un', null, true)).toBe('des');
		expect(join('le', 'f', false)).toBe('la');
		expect(join('le', 'f', false, true)).toBe('l’');
		expect(join('le', 'm', false, true)).toBe('l’');
		expect(join('le', 'f', true)).toBe('les');
		expect(join('ce', 'm', false, true)).toBe('cet');
		expect(join('ce', 'f', false)).toBe('cette');
		expect(join('ce', 'f', true)).toBe('ces');
		expect(join('mon', 'f', false)).toBe('ma');
		expect(join('mon', 'f', false, true)).toBe('mon');
		expect(join('mon', 'f', true)).toBe('mes');
		expect(readDeterminer('mais')).toBeNull();
	});

	it('joins à and de with the article', () => {
		expect(join('au', 'm', false)).toBe('au');
		expect(join('au', 'f', false)).toBe('à la');
		expect(join('au', 'f', false, true)).toBe('à l’');
		expect(join('au', 'm', true)).toBe('aux');
		expect(join('aux', 'm', false)).toBe('au');
		expect(join('du', 'f', false)).toBe('de la');
		expect(join('du', 'f', false, true)).toBe('de l’');
		expect(join('du', 'm', false)).toBe('du');
		expect(join('du', 'm', true)).toBe('des');
		expect(join('le', 'f', false, false, 'à')).toBe('à la');
		expect(join('le', 'm', false, false, 'de')).toBe('du');
		expect(join('un', 'f', false, false, 'à')).toBe('à une');
	});

	it.each<[string, 'm' | 'f', boolean, boolean, string]>([
		['petit', 'f', false, false, 'petite'],
		['petit', 'm', true, false, 'petits'],
		['petit', 'f', true, false, 'petites'],
		['rouge', 'f', false, false, 'rouge'],
		['rouge', 'f', true, false, 'rouges'],
		['heureux', 'f', false, false, 'heureuse'],
		['heureux', 'm', true, false, 'heureux'],
		['paresseux', 'f', true, false, 'paresseuses'],
		['beau', 'f', false, false, 'belle'],
		['beau', 'm', true, false, 'beaux'],
		['beau', 'm', false, true, 'bel'],
		['nouveau', 'm', false, true, 'nouvel'],
		['vieux', 'm', false, true, 'vieil'],
		['vieux', 'f', false, false, 'vieille'],
		['blanc', 'f', false, false, 'blanche'],
		['doux', 'f', false, false, 'douce'],
		['gros', 'f', false, false, 'grosse'],
		['bon', 'f', false, false, 'bonne'],
		['mignon', 'f', false, false, 'mignonne'],
		['léger', 'f', false, false, 'légère'],
		['actif', 'f', false, false, 'active'],
		['trompeur', 'f', false, false, 'trompeuse'],
		['créateur', 'f', false, false, 'créatrice'],
		['cruel', 'f', false, false, 'cruelle'],
		['secret', 'f', false, false, 'secrète'],
		['violet', 'f', false, false, 'violette'],
		['orange', 'f', false, false, 'orange'],
		['marron', 'f', false, false, 'marron'],
		['génial', 'm', true, false, 'géniaux'],
		['banal', 'm', true, false, 'banals'],
		['fâché', 'f', false, false, 'fâchée'],
		['meilleur', 'f', true, false, 'meilleures'],
	])('%s (%s, plural %s, vowel %s) → %s', (word, gender, plural, vowel, expected) => expect(adjectiveForm(word, gender, plural, vowel)).toBe(expected));
});

describe('French blanks', () => {
	it('explains the word types the editor and the AI use', () => {
		for (const label of ['Adjectif', 'Nom commun', 'Nom commun au pluriel', 'Verbe', 'Verbe à l’imparfait', 'Verbe au participe passé', 'Adverbe', 'Prénom', 'Lieu', 'Animal', 'Plat', 'Boisson', 'Émotion', 'Métier', 'Bruit', 'Vêtement', 'Météo', 'Nombre', 'Super-héros', 'Personnage historique', 'Instrument', 'Matériau']) {
			expect(getPromptDescription(label, 'fr')).not.toBe('');
			expect(getPromptFill(label, 'fr')).not.toBe('');
		}
	});

	it('reads labels the way people write them', () => {
		expect(getPromptDescription('Prénom 1', 'fr')).toBe(CATEGORIES.prénom.hint);
		expect(getPromptDescription('Prénom féminin', 'fr')).toBe(CATEGORIES['prénom féminin'].hint);
		expect(getPromptDescription('Prénom de fille', 'fr')).toBe(CATEGORIES['prénom féminin'].hint);
		expect(getPromptDescription('Nom de famille', 'fr')).toBe(CATEGORIES['nom de famille'].hint);
		expect(getPromptDescription('Nom d’un animal', 'fr')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Ton animal préféré', 'fr')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Un animal marin', 'fr')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Emotion', 'fr')).toBe(CATEGORIES.émotion.hint);
		expect(getPromptDescription('Boulot', 'fr')).toBe(CATEGORIES.métier.hint);
		expect(getPromptDescription('Verbe en -ant', 'fr')).toBe(CATEGORIES['verbe en -ant'].hint);
		expect(getPromptDescription('Verbe au participe passé', 'fr')).toBe(CATEGORIES['verbe au participe passé'].hint);
		expect(getPromptDescription('Durée', 'fr')).toBe(CATEGORIES.durée.hint);
		expect(getPromptDescription('Nom', 'fr')).toBe(CATEGORIES['nom commun'].hint);
		expect(getPromptDescription('Animal', 'fr')).toBe(CATEGORIES.animal.hint);
		expect(getPromptDescription('Cat', 'fr')).toBe('');
		expect(getPromptDescription('Xyzzy', 'fr')).toBe('');
	});

	it('says which form a plural blank wants', () => {
		expect(getPromptDescription('Animal au pluriel', 'fr')).toBe('Un animal. Au pluriel, comme éléphants, vaches et chevaux.');
		expect(getPromptDescription('Animaux', 'fr')).toMatch(/Au pluriel/);
		expect(getPromptDescription('Parties du corps', 'fr')).toMatch(/Au pluriel/);
	});

	it('gives wand words in the asked form', () => {
		expect(fills('animal')).toContain(getPromptFill('Animal', 'fr'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animal au pluriel', 'fr'));
		expect(fills('animal').map(pluralOf)).toContain(getPromptFill('Animaux', 'fr'));
		expect(fills('verbe à l’imparfait')).toContain(getPromptFill('Verbe à l’imparfait', 'fr'));
		expect(getPromptFill('Xyzzy', 'fr')).toBe('');
	});

	it('keeps the verb lists in step', () => {
		const lengths = ['verbe', 'verbe au présent', 'verbe à l’imparfait', 'verbe au participe passé', 'verbe en -ant'].map((k) => CATEGORIES[k].words.length);
		expect(new Set(lengths).size).toBe(1);
		expect(CATEGORIES['verbe en -ant'].words.every((w) => /ant$/.test(w))).toBe(true);
		expect(CATEGORIES['verbe à l’imparfait'].words.every((w) => /ait$/.test(w))).toBe(true);
		expect(CATEGORIES.verbe.words.every((w) => /(er|ir|re)$/.test(w))).toBe(true);
	});

	it('keeps English stories on the English rules', () => {
		expect(getPromptDescription('Adjective')).toBe('A word that describes something.');
		expect(getPromptDescription('Adjectif')).not.toBe(CATEGORIES.adjectif.hint);
	});
});

describe('French finished stories', () => {
	it('fixes the article before a noun it knows', () => {
		expect(story('J’ai mangé une (Nom commun).', 'pomme')).toBe('J’ai mangé une pomme.');
		expect(story('J’ai vu un (Animal).', 'vache')).toBe('J’ai vu une vache.');
		expect(story('Une (Animal) est entrée.', 'chien')).toBe('Un chien est entrée.');
		expect(story('J’ai vu le (Nom commun).', 'lune')).toBe('J’ai vu la lune.');
		expect(story('J’ai vu les (Nom commun).', 'chat')).toBe('J’ai vu le chat.');
		expect(story('J’ai vu des (Animal).', 'vache')).toBe('J’ai vu une vache.');
		expect(story('J’ai vu un (Nom commun).', 'xyzzy')).toBe('J’ai vu un xyzzy.');
		expect(story('J’ai vu un (Nom commun).', 'astronaute')).toBe('J’ai vu un astronaute.');
		expect(story('J’ai vu une (Métier).', 'astronaute')).toBe('J’ai vu une astronaute.');
		expect(story('Voici mon (Animal).', 'vache')).toBe('Voici ma vache.');
		expect(story('Voici mon (Nom commun).', 'école')).toBe('Voici mon école.');
		expect(story('Voici ce (Animal).', 'vache')).toBe('Voici cette vache.');
		expect(story('Voici ce (Animal).', 'âne')).toBe('Voici cet âne.');
	});

	it('elides before a vowel', () => {
		expect(story('J’ai vu le (Animal).', 'oiseau')).toBe('J’ai vu l’oiseau.');
		expect(story('J’ai vu le (Animal).', 'hibou')).toBe('J’ai vu le hibou.');
		expect(story('J’ai vu la (Animal).', 'hamster')).toBe('J’ai vu le hamster.');
		expect(story('J’ai vu le (Lieu).', 'école')).toBe('J’ai vu l’école.');
		expect(story('J’ai vu le (Lieu).', 'plage')).toBe('J’ai vu la plage.');
		expect(story('J’ai vu les (Animal au pluriel).', 'oiseaux')).toBe('J’ai vu les oiseaux.');
	});

	it('follows the number too', () => {
		expect(story('J’ai vu un (Animal).', 'chats')).toBe('J’ai vu des chats.');
		expect(story('J’ai vu le (Animal au pluriel).', 'vaches')).toBe('J’ai vu les vaches.');
		expect(story('J’ai vu un (Animal).', 'chevaux')).toBe('J’ai vu des chevaux.');
	});

	it('joins à and de with the article', () => {
		expect(story('Je vais au (Lieu).', 'parc')).toBe('Je vais au parc.');
		expect(story('Je vais au (Lieu).', 'plage')).toBe('Je vais à la plage.');
		expect(story('Je vais au (Lieu).', 'école')).toBe('Je vais à l’école.');
		expect(story('Je vais aux (Lieu).', 'parc')).toBe('Je vais au parc.');
		expect(story('Je viens du (Lieu).', 'plage')).toBe('Je viens de la plage.');
		expect(story('Je viens du (Lieu).', 'école')).toBe('Je viens de l’école.');
		expect(story('Je viens du (Lieu).', 'parc')).toBe('Je viens du parc.');
		expect(story('Je vais au (Lieu).', 'parcs')).toBe('Je vais aux parcs.');
		expect(story('Je vais au (Lieu).', 'le parc')).toBe('Je vais au parc.');
		expect(story('Je vais au (Lieu).', 'la plage')).toBe('Je vais à la plage.');
		expect(story('Je vais à (Lieu).', 'le parc')).toBe('Je vais au parc.');
		expect(story('Je viens de (Lieu).', 'les parcs')).toBe('Je viens des parcs.');
		expect(story('Une tasse de (Boisson).', 'eau')).toBe('Une tasse d’eau.');
		expect(story('Une tasse de (Boisson).', 'lait')).toBe('Une tasse de lait.');
		expect(story('Une tasse de (Boisson).', 'l’eau')).toBe('Une tasse de l’eau.');
		expect(story('Le sac de (Prénom).', 'Ana')).toBe('Le sac d’Ana.');
	});

	it('uses en or au before a country', () => {
		expect(story('Je vais au (Pays).', 'France')).toBe('Je vais en France.');
		expect(story('Je vais au (Pays).', 'Canada')).toBe('Je vais au Canada.');
		expect(story('Je vais au (Pays).', 'Iran')).toBe('Je vais en Iran.');
		expect(story('Je viens du (Pays).', 'France')).toBe('Je viens de France.');
		expect(story('Je viens du (Pays).', 'Canada')).toBe('Je viens du Canada.');
		expect(story('Je viens du (Pays).', 'Italie')).toBe('Je viens d’Italie.');
		expect(story('Le (Pays) est grand.', 'France')).toBe('La France est grand.');
	});

	it('makes adjective blanks follow the noun', () => {
		expect(story('J’ai vu une (Adjectif) (Animal).', 'petit', 'chien')).toBe('J’ai vu un petit chien.');
		expect(story('J’ai vu un (Adjectif) (Animal).', 'petit', 'vache')).toBe('J’ai vu une petite vache.');
		expect(story('J’ai vu un (Animal) (Adjectif).', 'chien', 'petit')).toBe('J’ai vu un chien petit.');
		expect(story('J’ai vu un (Animal) (Adjectif).', 'vache', 'petit')).toBe('J’ai vu une vache petite.');
		expect(story('J’ai vu un (Adjectif) (Adjectif) (Animal).', 'grand', 'rouge', 'vache')).toBe('J’ai vu une grande rouge vache.');
		expect(story('J’ai vu un (Adjectif) et (Adjectif) (Animal).', 'rouge', 'blanc', 'vache')).toBe('J’ai vu une rouge et blanche vache.');
		expect(story('J’ai vu des (Animal au pluriel) (Adjectif).', 'vaches', 'rouge')).toBe('J’ai vu des vaches rouges.');
		expect(story('Le (Animal) était (Adjectif).', 'vache', 'fatigué')).toBe('La vache était fatiguée.');
		expect(story('Les (Animal au pluriel) étaient très (Adjectif).', 'vaches', 'fatigué')).toBe('Les vaches étaient très fatiguées.');
	});

	it('uses bel, nouvel and vieil, and elides before an adjective', () => {
		expect(story('Voici un (Adjectif) (Nom commun).', 'beau', 'arbre')).toBe('Voici un bel arbre.');
		expect(story('Voici un (Adjectif) (Nom commun).', 'beau', 'livre')).toBe('Voici un beau livre.');
		expect(story('Voici une (Adjectif) (Nom commun).', 'beau', 'maison')).toBe('Voici une belle maison.');
		expect(story('Voici un (Adjectif) (Nom commun).', 'vieux', 'ami')).toBe('Voici un vieil ami.');
		expect(story('Voici le (Adjectif) (Nom commun).', 'petit', 'arbre')).toBe('Voici le petit arbre.');
		expect(story('Voici le (Adjectif) (Nom commun).', 'ancien', 'arbre')).toBe('Voici l’ancien arbre.');
		expect(story('Voici ce (Adjectif) (Animal).', 'étrange', 'âne')).toBe('Voici cet étrange âne.');
		expect(story('Voici ce (Adjectif) (Animal).', 'étrange', 'vache')).toBe('Voici cette étrange vache.');
	});

	it('makes adjective blanks follow the noun written in the story', () => {
		expect(story('Une (Adjectif) maison.', 'petit')).toBe('Une petite maison.');
		expect(story('Les (Adjectif) chats.', 'noir')).toBe('Les noirs chats.');
		expect(story('La maison était (Adjectif).', 'vieux')).toBe('La maison était vieille.');
		expect(story('Les chats étaient très (Adjectif).', 'fatigué')).toBe('Les chats étaient très fatigués.');
		expect(story('(Prénom féminin) était (Adjectif).', 'Léa', 'fatigué')).toBe('Léa était fatiguée.');
		expect(story('(Prénom masculin) était très (Adjectif).', 'Hugo', 'fatigué')).toBe('Hugo était très fatigué.');
		expect(story('(Prénom) était (Adjectif).', 'Léa', 'fatigué')).toBe('Léa était fatigué.');
	});

	it("lets the player's own article win", () => {
		expect(story('J’ai vu un (Nom commun) hier.', 'la lune')).toBe('J’ai vu la lune hier.');
		expect(story('J’ai vu un (Nom commun) hier.', 'l’oiseau')).toBe('J’ai vu l’oiseau hier.');
	});

	it('leaves unanswered blanks alone', () => {
		expect(story('Une (Adjectif) maison.')).toBe('Une Adjectif maison.');
	});

	it('does not apply the English or Spanish rules', () => {
		const asLanguage = (language: 'en' | 'es') => storyText({ ...parseTextToLib('Un (Animal).'), language_code: language }, ['vache']);
		expect(asLanguage('en')).toBe('Un vache.');
		expect(asLanguage('es')).toBe('Un vache.');
	});
});
