// French word types for blanks: a hint for each and wand words in the form the blank asks for.
// The French is standard and works for France, Belgium, Switzerland and Quebec, and uses "tu". Nouns are written
// "mot:genre" (m, f, or c for either, like "astronaute") in their singular form; the gender lets the finished story fix
// le/la/l', un/une, au/à la/à l', du/de la/de l' and the adjectives around them, and lets the wand give plurals.
import type { Gender } from './inflect';

export type Kind = 'noun' | 'adjective' | 'other';

export interface Category {
	/** Help text shown under the blank while playing. */
	hint: string;
	/** What kind of word the answer is, so the story can agree with it. */
	kind: Kind;
	/** Wand words. Nouns carry their gender: "chien:m". Adjectives are masculine singular. */
	words: string[];
}

const make = (kind: Kind) => (hint: string, words: string): Category => ({ hint, kind, words: words.split(/,\s*/) });
const noun = make('noun');
const adjective = make('adjective');
const other = make('other');

/**
 * Verb forms for the wand, one verb per row: infinitive, present (il/elle), imperfect (il/elle), past participle (after
 * "a") and present participle (after "en"). Every column of a row is the same verb, so the five word types read alike.
 */
const VERBS: [string, string, string, string, string][] = [
	['manger', 'mange', 'mangeait', 'mangé', 'mangeant'],
	['sauter', 'saute', 'sautait', 'sauté', 'sautant'],
	['danser', 'danse', 'dansait', 'dansé', 'dansant'],
	['chanter', 'chante', 'chantait', 'chanté', 'chantant'],
	['courir', 'court', 'courait', 'couru', 'courant'],
	['dormir', 'dort', 'dormait', 'dormi', 'dormant'],
	['nager', 'nage', 'nageait', 'nagé', 'nageant'],
	['grimper', 'grimpe', 'grimpait', 'grimpé', 'grimpant'],
	['crier', 'crie', 'criait', 'crié', 'criant'],
	['chuchoter', 'chuchote', 'chuchotait', 'chuchoté', 'chuchotant'],
	['éternuer', 'éternue', 'éternuait', 'éternué', 'éternuant'],
	['botter', 'botte', 'bottait', 'botté', 'bottant'],
	['lancer', 'lance', 'lançait', 'lancé', 'lançant'],
	['ronfler', 'ronfle', 'ronflait', 'ronflé', 'ronflant'],
	['pleurer', 'pleure', 'pleurait', 'pleuré', 'pleurant'],
	['rire', 'rit', 'riait', 'ri', 'riant'],
	['voler', 'vole', 'volait', 'volé', 'volant'],
	['pédaler', 'pédale', 'pédalait', 'pédalé', 'pédalant'],
	['trébucher', 'trébuche', 'trébuchait', 'trébuché', 'trébuchant'],
	['roter', 'rote', 'rotait', 'roté', 'rotant'],
	['patauger', 'patauge', 'pataugeait', 'pataugé', 'pataugeant'],
	['bâiller', 'bâille', 'bâillait', 'bâillé', 'bâillant'],
	['aboyer', 'aboie', 'aboyait', 'aboyé', 'aboyant'],
	['marmonner', 'marmonne', 'marmonnait', 'marmonné', 'marmonnant'],
	['saluer', 'salue', 'saluait', 'salué', 'saluant'],
	['glisser', 'glisse', 'glissait', 'glissé', 'glissant'],
	['siffler', 'siffle', 'sifflait', 'sifflé', 'sifflant'],
	['applaudir', 'applaudit', 'applaudissait', 'applaudi', 'applaudissant'],
	['câliner', 'câline', 'câlinait', 'câliné', 'câlinant'],
	['chatouiller', 'chatouille', 'chatouillait', 'chatouillé', 'chatouillant'],
];
const verbs = (column: number) => VERBS.map((v) => v[column]).join(', ');

/** Keys are lowercase, as written in a story's blanks ("Nom commun" → "nom commun"); matching ignores accents. */
export const CATEGORIES: Record<string, Category> = {
	adjectif: adjective('Un mot qui décrit quelque chose : grand, bizarre, collant.', 'grand, petit, bizarre, fâché, doux, dégoûtant, délicieux, effrayant, joli, aigre, timide, paresseux, rapide, lent, collant, visqueux, ridicule, géant, minuscule, drôle, fantastique, mouillé, sec, chaud, froid, vieux, nouveau, secret, magique, sale, mou, dur, bruyant, affamé, fatigué, puant, brillant, rond, plat, ébouriffé, charmant, ennuyeux'),
	comparatif: other('Un mot qui compare : plus grand, plus rapide, meilleur.', 'plus grand, plus petit, plus bizarre, plus rapide, plus lent, plus drôle, plus vieux, plus effrayé, plus doux, meilleur, pire'),
	superlatif: other('Un mot au maximum : le plus grand, le plus rapide.', 'le plus grand, le plus petit, le plus bizarre, le plus rapide, le plus lent, le plus drôle, le plus vieux, le plus effrayant, le plus doux, le meilleur, le pire'),
	couleur: adjective('Une couleur : rouge, vert, violet.', 'rouge, bleu, vert, jaune, rose, violet, orange, noir, blanc, turquoise, marron, gris'),
	émotion: adjective('Comment se sent quelqu’un : content, triste, confus.', 'content, triste, fâché, effrayé, confus, fier, jaloux, gêné, nerveux, amoureux, heureux, déçu'),

	'nom commun': noun('Une chose qu’on peut voir ou toucher : chaussette, vélo, œuf.', 'chaussette:f, parapluie:m, brosse:f, fromage:m, vélo:m, lampe:f, ballon:m, coussin:m, tasse:f, fourchette:f, chapeau:m, chaise:f, clé:f, cuillère:f, écharpe:f, théière:f, téléphone:m, miroir:m, œuf:m, tableau:m, fenêtre:f, carte:f, chaussure:f, réveil:m, balai:m, poêle:f, cartable:m, biscuit:m, saucisse:f, livre:m, seau:m, peigne:m, savon:m, serviette:f, couverture:f, bougie:f, lettre:f, boîte:f, bouteille:f, panier:m, valise:f'),
	animal: noun('Un animal : éléphant, girafe, écureuil.', 'éléphant:m, vache:f, cheval:m, cochon:m, chat:m, chien:m, mouton:m, loup:m, ours:m, pingouin:m, girafe:f, crocodile:m, renard:m, écureuil:m, poule:f, grenouille:f, hippopotame:m, baleine:f, lama:m, paresseux:m, chameau:m, singe:m, dauphin:m, pieuvre:f, tortue:f, lapin:m, lion:m, tigre:m, zèbre:m, kangourou:m, panda:m, hibou:m, canard:m, hérisson:m, souris:f'),
	'animal de compagnie': noun('Un animal à la maison : hamster, lapin, tortue.', 'hamster:m, lapin:m, perruche:f, tortue:f, chat:m, chien:m, canari:m, poisson:m'),
	oiseau: noun('Un oiseau : mouette, hibou, perroquet.', 'mouette:f, corbeau:m, hibou:m, perroquet:m, pingouin:m, moineau:m, aigle:m, autruche:f, flamant:m, poule:f, canard:m, pigeon:m, cygne:m, chouette:f'),
	poisson: noun('Un poisson : saumon, requin, thon.', 'saumon:m, thon:m, requin:m, truite:f, anguille:f, sardine:f, morue:f, hareng:m'),
	insecte: noun('Une petite bestiole : moustique, fourmi, papillon.', 'moustique:m, mouche:f, fourmi:f, abeille:f, papillon:m, araignée:f, coccinelle:f, sauterelle:f, guêpe:f, cafard:m, scarabée:m, grillon:m'),
	créature: noun('Un être de conte ou d’imagination : dragon, lutin, licorne.', 'troll:m, lutin:m, dragon:m, licorne:f, fantôme:m, vampire:m, sirène:f, fée:f, géant:m, sorcière:f, squelette:m, ogre:m, magicien:m'),
	plat: noun('Quelque chose à manger : crêpe, fondue, ratatouille.', 'taco:m, pizza:f, hamburger:m, soupe:f, salade:f, lasagne:f, quiche:f, croque-monsieur:m, crêpe:f, fondue:f, ratatouille:f, raclette:f, omelette:f, sandwich:m, couscous:m, baguette:f, fromage:m, jambon:m, poulet:m, gratin:m, tartiflette:f'),
	dessert: noun('Quelque chose de sucré après le repas : glace, flan, gâteau.', 'glace:f, flan:m, gâteau:m, mousse:f, brownie:m, gaufre:f, tarte:f, éclair:m, macaron:m, tiramisu:m, crème:f, beignet:m, profiterole:f'),
	boisson: noun('Quelque chose à boire : lait, limonade, chocolat.', 'lait:m, limonade:f, chocolat:m, jus:m, café:m, thé:m, eau:f, sirop:m, citronnade:f, smoothie:m'),
	fruit: noun('Un fruit : pomme, banane, fraise.', 'pomme:f, banane:f, orange:f, poire:f, kiwi:m, fraise:f, prune:f, raisin:m, pastèque:f, citron:m, mangue:f, cerise:f, melon:m, framboise:f, pêche:f, abricot:m'),
	légume: noun('Un légume : carotte, brocoli, oignon.', 'carotte:f, brocoli:m, oignon:m, concombre:m, tomate:f, maïs:m, poivron:m, laitue:f, épinard:m, chou-fleur:m, avocat:m, champignon:m, patate:f, courgette:f, poireau:m, haricot:m'),
	métier: noun('Un travail : médecin, professeur, astronaute.', 'médecin:m, professeur:m, pompier:m, policier:m, menuisier:m, boulanger:m, astronaute:c, coiffeur:m, cuisinier:m, pilote:c, dentiste:c, plombier:m, clown:m, bibliothécaire:c, vétérinaire:c, fermier:m, chanteur:m, magicien:m, jardinier:m, peintre:c'),
	vêtement: noun('Quelque chose qu’on porte : pull, écharpe, cravate.', 'pull:m, chaussette:f, bonnet:m, écharpe:f, manteau:m, robe:f, gant:m, botte:f, cravate:f, pyjama:m, chapeau:m, jupe:f, chemise:f, imperméable:m, sandale:f, ceinture:f, casquette:f, short:m'),
	'partie du corps': noun('Une partie du corps : nez, coude, genou.', 'nez:m, coude:m, genou:m, oreille:f, menton:m, nombril:m, ventre:m, langue:f, doigt:m, tête:f, sourcil:m, cheville:f, aisselle:f, pied:m, main:f, dent:f, cheveu:m, épaule:f, œil:m, bouche:f, bras:m, jambe:f, cou:m'),
	instrument: noun('Un instrument de musique : guitare, tuba, accordéon.', 'guitare:f, violon:m, tambour:m, piano:m, flûte:f, tuba:m, triangle:m, harmonica:m, saxophone:m, trompette:f, banjo:m, accordéon:m, harpe:f, ukulélé:m, xylophone:m'),
	matériau: noun('De quoi est fait quelque chose : bois, plastique, or.', 'bois:m, plastique:m, or:m, verre:m, laine:f, carton:m, pierre:f, caoutchouc:m, chocolat:m, papier:m, coton:m, métal:m, cuir:m'),
	météo: noun('Quel temps il fait : pluie, brouillard, tempête.', 'pluie:f, neige:f, soleil:m, brouillard:m, grêle:f, tempête:f, tonnerre:m, vent:m, bruine:f, arc-en-ciel:m, ouragan:m, gel:m'),
	véhicule: noun('Quelque chose pour se déplacer : tracteur, sous-marin, fusée.', 'voiture:f, bus:m, tracteur:m, vélo:m, bateau:m, avion:m, train:m, hélicoptère:m, sous-marin:m, fusée:f, moto:f, camion:m, tramway:m, trottinette:f'),
	meuble: noun('Un meuble : canapé, commode, fauteuil.', 'canapé:m, chaise:f, table:f, lit:m, armoire:f, étagère:f, fauteuil:m, bureau:m, commode:f, tabouret:m'),
	jouet: noun('Quelque chose pour jouer : peluche, yoyo, puzzle.', 'peluche:f, ballon:m, poupée:f, toupie:f, yoyo:m, puzzle:m, robot:m, cerf-volant:m'),
	outil: noun('Un outil : marteau, scie, tournevis.', 'marteau:m, scie:f, tournevis:m, perceuse:f, pince:f, hache:f, pelle:f, râteau:m, règle:f'),
	'pièce de la maison': noun('Une pièce de la maison : cuisine, grenier, cave.', 'cuisine:f, salon:m, chambre:f, grenier:m, cave:f, couloir:m, garage:m, buanderie:f, véranda:f, bureau:m, terrasse:f'),
	bâtiment: noun('Un bâtiment : château, phare, cabane.', 'école:f, église:f, château:m, cabane:f, phare:m, hôpital:m, grange:f, tour:f, musée:m, stade:m, palais:m, gratte-ciel:m'),
	lieu: noun('Un lieu : bibliothèque, plage, piscine.', 'bibliothèque:f, supermarché:m, parc:m, plage:f, cinéma:m, école:f, piscine:f, musée:m, aéroport:m, boulangerie:f, forêt:f, lune:f, marché:m, gare:f, jardin:m, pharmacie:f, montagne:f, zoo:m'),
	pays: noun('Un pays : France, Canada, Japon.', 'France:f, Belgique:f, Suisse:f, Canada:m, Japon:m, Brésil:m, Maroc:m, Sénégal:m, Italie:f, Espagne:f, Égypte:f, Australie:f, Algérie:f'),
	sport: noun('Un sport ou un jeu : football, judo, natation.', 'football:m, tennis:m, natation:f, judo:m, basket:m, rugby:m, ski:m, cyclisme:m, golf:m, volley:m, athlétisme:m'),
	maladie: noun('Ce qui rend malade : hoquet, rhume, grippe.', 'hoquet:m, rhume:m, grippe:f, toux:f, fièvre:f, varicelle:f, allergie:f, indigestion:f, angine:f'),
	famille: noun('Quelqu’un de la famille : tante, papi, cousin.', 'maman:f, papa:m, oncle:m, tante:f, mamie:f, papi:m, cousin:m, cousine:f, frère:m, sœur:f, marraine:f, parrain:m, neveu:m'),
	bonbon: noun('Une petite douceur : réglisse, sucette, caramel.', 'bonbon:m, chocolat:m, caramel:m, guimauve:f, sucette:f, réglisse:f, nougat:m, chewing-gum:m'),

	verbe: other('Ce qu’on fait, comme après « veut » : sauter, chanter, ronfler.', verbs(0)),
	'verbe au présent': other('Ce que quelqu’un fait maintenant, pour il ou elle : saute, chante, ronfle.', verbs(1)),
	'verbe à l’imparfait': other('Ce que quelqu’un faisait, pour il ou elle : sautait, chantait, ronflait.', verbs(2)),
	'verbe au participe passé': other('Ce qui a été fait, comme après « a » : sauté, chanté, ronflé.', verbs(3)),
	'verbe en -ant': other('Ce qui se passe en même temps, après « en » : sautant, chantant.', verbs(4)),
	adverbe: other('Comment quelque chose se passe : vite, avec soin, soudain.', 'vite, lentement, avec soin, soudain, à voix haute, en silence, joyeusement, dramatiquement, maladroitement, élégamment, en secret, fièrement, nerveusement, à toute vitesse'),

	prénom: other('Un prénom : Léa, Lucas, Minou.', 'Léa, Lucas, Emma, Hugo, Chloé, Louis, Jade, Gabriel, Manon, Nathan, Camille, Jules, Minou, Pistache'),
	'prénom masculin': other('Un prénom de garçon ou d’homme : Lucas, Hugo, Louis.', 'Lucas, Hugo, Louis, Gabriel, Nathan, Jules, Théo, Arthur, Léo, Tom, Paul, Adam'),
	'prénom féminin': other('Un prénom de fille ou de femme : Léa, Emma, Chloé.', 'Léa, Emma, Chloé, Jade, Manon, Camille, Inès, Zoé, Louise, Lola, Alice, Clara'),
	'nom de famille': other('Un nom de famille : Martin, Dubois, Petit.', 'Martin, Bernard, Dubois, Thomas, Robert, Richard, Petit, Durand, Leroy, Moreau, Simon, Laurent'),
	ville: other('Une ville : Paris, Lyon, Montréal.', 'Paris, Lyon, Marseille, Bordeaux, Montréal, Bruxelles, Genève, Québec, Dakar, Nice, Toulouse, Lille, Casablanca, Abidjan'),
	nombre: other('Un nombre : 7, 42, un million.', '3, 7, 12, 42, 100, 1000, 365, 17, 99, 1 000 000'),
	bruit: other('Un bruit : boum, miaou, plouf.', 'boum, miaou, ouaf, plouf, bang, crac, coin-coin, piou, zou, meuh, miam, atchoum'),
	exclamation: other('Ce qu’on s’écrie : Zut !, Aïe !, Hourra !', 'Zut !, Aïe !, Pouah !, Mon Dieu !, Waouh !, Hourra !, Oups !, Ça alors !, Mince !, Olé !, Youpi !, Oh là là !'),
	'mot rigolo': other('Un mot rigolo, de préférence inventé : bidouillette, zigouigoui.', 'bidouillette, zigouigoui, patatras, bazar, tralala, farfelu, bouzouki, ramdam'),
	'super-héros': other('Un héros avec des super-pouvoirs : Superman, Spider-Man, Hulk.', 'Superman, Batman, Spider-Man, Wonder Woman, Hulk, Iron Man, Captain America, Black Widow'),
	'personnage historique': other('Quelqu’un de l’histoire : Cléopâtre, Napoléon, Marie Curie.', 'Jeanne d’Arc, Napoléon, Cléopâtre, Albert Einstein, Marie Curie, Léonard de Vinci, Victor Hugo, Louis XIV, Molière, Christophe Colomb, Charlemagne'),
	célébrité: other('Une personne célèbre : Zinedine Zidane, Stromae, Omar Sy.', 'Zinedine Zidane, Stromae, Omar Sy, Céline Dion, Kylian Mbappé, Aya Nakamura, Taylor Swift, Shakira, Lionel Messi'),
	durée: other('Combien de temps ça dure : trois heures, une demi-seconde, une éternité.', 'trois heures, deux semaines, un an, cinq minutes, une éternité, une demi-seconde, cent ans, deux jours'),
	'jour de la semaine': other('Un jour de la semaine : lundi, vendredi.', 'lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche'),
	mois: other('Un mois : janvier, juillet.', 'janvier, février, mars, avril, mai, juin, juillet, août, septembre, octobre, novembre, décembre'),
	planète: other('Une planète : Mars, Jupiter, Pluton.', 'Mercure, Vénus, la Terre, Mars, Jupiter, Saturne, Uranus, Neptune, Pluton'),
	film: other('Un film : Le Roi lion, Titanic, Astérix.', 'La Reine des neiges, Le Roi lion, Titanic, Harry Potter, Star Wars, Shrek, Toy Story, Astérix, Intouchables, Amélie Poulain'),
	chanson: other('Une chanson : « Alouette », « Frère Jacques ».', '« Alouette », « Frère Jacques », « Joyeux anniversaire », « Papaoutai », « Ne partez pas sans moi », « Au clair de la lune », « Sur le pont d’Avignon », « La Vie en rose »'),
	série: other('Une série télé : Les Simpson, Peppa Pig, Lupin.', 'Les Simpson, Peppa Pig, Bob l’éponge, Lupin, Koh-Lanta, MasterChef, Kaamelott, Miraculous, Dix pour cent'),
	marque: other('Une marque ou une entreprise : Lego, Danone, Decathlon.', 'Lego, Coca-Cola, Nike, Apple, Nutella, Danone, Decathlon, Renault, Haribo, Michelin'),
	'matière scolaire': other('Une matière à l’école : maths, musique, sciences.', 'maths, français, sport, musique, sciences, anglais, arts plastiques, histoire, géographie'),
	lettre: other('Une lettre : Q, É, Z.', 'A, B, K, Q, X, Z, É, Ç'),
	mot: other('N’importe quel mot.', 'banane, soudain, chaussette, géant, zigouigoui, nez, saucisse, oui'),
	danse: noun('Une danse : valse, tango, macarena.', 'valse:f, tango:m, macarena:f, breakdance:m, salsa:f, cancan:m, rock:m, twist:m, java:f, farandole:f'),
	'passe-temps': noun('Ce qu’on fait pendant son temps libre : tricot, pêche, yoga.', 'tricot:m, pêche:f, yoga:m, dessin:m, cuisine:f, skateboard:m, aviron:m, jardinage:m, photographie:f, lecture:f'),
};

/** Accents don't matter when matching a label: "Émotion" and "Emotion" are the same word type. */
export const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/’/g, "'");

/** The categories by accent-free key. */
export const FOLDED: Record<string, Category> = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [fold(k), c]));

// Nouns that aren't wand words but are common enough to know the gender of. Words with a telling ending
// (-tion, -ette, -ment, -eau…) are guessed; these are the exceptions and the words with other endings.
const MORE_NOUNS =
	'jour:m, an:m, année:f, semaine:f, nuit:f, matin:m, soir:m, maison:f, appartement:m, porte:f, mur:m, toit:m, sol:m, escalier:m, arbre:m, fleur:f, herbe:f, montagne:f, lac:m, mer:f, rivière:f, rue:f, chemin:m, ville:f, village:m, homme:m, femme:f, enfant:c, garçon:m, fille:f, ami:m, amie:f, mère:f, père:m, fils:m, bébé:m, roi:m, reine:f, princesse:f, prince:m, chevalier:m, pirate:m, trésor:m, île:f, grotte:f, navire:m, capitaine:m, équipage:m, histoire:f, conte:m, chanson:f, musique:f, fête:f, cadeau:m, bougie:f, souhait:m, surprise:f, secret:m, jeu:m, équipe:f, but:m, joueur:m, arbitre:m, entraîneur:m, public:m, ordinateur:m, écran:m, clavier:m, souris:f, portable:m, photo:f, vidéo:f, journal:m, bureau:m, chef:m, réunion:f, machine:f, tente:f, sac:m, feu:m, lampe:f, hôtel:m, chambre:f, assiette:f, verre:m, couteau:m, casserole:f, cuisinière:f, four:m, frigo:m, recette:f, tablier:m, pâte:f, sucre:m, sel:m, farine:f, beurre:m, pain:m, riz:m, nom:m, mot:m, question:f, réponse:f, contrôle:m, classe:f, maîtresse:f, élève:c, cahier:m, tableau:m, récréation:f, devoir:m, bulletin:m, rêve:m, lune:f, étoile:f, nuage:m, ciel:m, terre:f, glace:f, sable:m, vague:f, cage:f, queue:f, patte:f, gamelle:f, nourriture:f, fantôme:m, château:m, couronne:f, visite:f, invité:m, serveur:m, restaurant:m, menu:m, addition:f, pourboire:m, déménagement:m, carton:m, voisin:m, voisine:f, facteur:m, manteau:m, bague:f, montre:f, réveillon:m, sapin:m, Noël:m, hiver:m, été:m, printemps:m, automne:m, eau:f, œil:m, yeux:m, ami:m, hibou:m, héros:m, homard:m, hache:f, haricot:m, hôpital:m, heure:f, histoire:f, hôtel:m, homme:m, huître:f, hélicoptère:m, hippopotame:m, hamster:m, hérisson:m, avion:m, ananas:m, sourire:m, regard:m, voix:f, peur:f, joie:f, tristesse:f, amour:m, idée:f, plan:m, erreur:f, blague:f, magie:f, aventure:f, voyage:m, balade:f, vacances:f, fin:f, début:m, place:f, magasin:m, banque:f, poste:f, gare:f, panneau:m, boulangerie:f, mamie:f, papi:m, oncle:m, tante:f, copain:m, copine:f, maître:m, professeure:f, chat:m, parfum:m, plat:m, tee-shirt:m, sourire:m, regard:m, image:f, page:f, nage:f, rage:f, couleur:f, chaleur:f, douleur:f, valeur:f, odeur:f, fleur:f, peur:f, sœur:f, cœur:m, lit:m, nid:m, nuit:f, souris:f, fois:f, mois:m, pays:m, prix:m, choix:m, repas:m, corps:m, temps:m, cours:m, bruit:m, riz:m';

/** Every noun the game knows the gender of. */
export const NOUNS: Record<string, Gender> = {};
for (const entry of [...Object.values(CATEGORIES).flatMap((c) => (c.kind === 'noun' ? c.words : [])), ...MORE_NOUNS.split(/,\s*/)]) {
	const [word, gender] = entry.split(':');
	const key = word?.toLowerCase();
	if (key && gender && !NOUNS[key]) NOUNS[key] = gender as Gender;
}

/** A wand word without its gender: "chien:m" → "chien". */
export const bare = (entry: string) => entry.split(':')[0];
