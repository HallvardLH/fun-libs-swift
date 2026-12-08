import Foundation

/// English hints ("A word that describes something.") and wand words for a prompt,
/// ported from `promptKey` and friends in the Expo app's `src/game/lib.ts`.
/// The word lists are `Resources/words-en.json`, exported from `src/game/dictionaries.ts` and `promptWords.ts`.
nonisolated enum WordHints {
	/// Help text for a prompt, or "" when there is none.
	static func describe(_ prompt: String) -> String {
		guard !prompt.isEmpty, let match = key(for: prompt, in: words.explanations) else { return "" }
		return words.explanations[match.key] ?? ""
	}

	/// A random suggestion for the wand button, or "" when there is none.
	static func fill(_ prompt: String) -> String {
		guard !prompt.isEmpty, let match = key(for: prompt, in: words.fills),
		      let word = words.fills[match.key]?.randomElement() else { return "" }
		return match.plural ? English.pluralize(word) : word
	}

	static func hasFill(_ prompt: String) -> Bool {
		!prompt.isEmpty && key(for: prompt, in: words.fills) != nil
	}

	// MARK: - Word lists

	private struct Words: Decodable, Sendable {
		let explanations: [String: String]
		let fills: [String: [String]]
	}

	private static let words: Words = {
		guard let url = Bundle.main.url(forResource: "words-en", withExtension: "json"),
		      let data = try? Data(contentsOf: url),
		      let words = try? JSONDecoder().decode(Words.self, from: data) else {
			assertionFailure("words-en.json is missing from the app bundle")
			return Words(explanations: [:], fills: [:])
		}
		return words
	}()

	// MARK: - Matching a prompt to a dictionary key

	/// Common ways of writing a prompt, mapped to one key: "Past tense verb" → "verb -ed". Same order as lib.ts.
	private static let aliases: [(pattern: String, key: String)] = [
		(#"^(verb|action).*\b-?ing\b|^-?ing verb$"#, "verb -ing"),
		(#"^(verb|action).*\b(-?ed|past( tense)?)\b|^past[- ]?tense (verb|action)$"#, "verb -ed"),
		(#"^verb ?-?ers$"#, "verb -ers"),
		(#"^verb ?-?er$"#, "verb -er"),
		(#"^verb.*\b(-?s|present( tense)?)\b|^present( tense)? verb$"#, "verb -s"),
		(#"\bfull name\b"#, "full name"),
		(#"\b(man|men|male|boy|guy|dude)('?s)?\b.*\bname\b"#, "male name"),
		(#"\b(woman|women|female|girl|lady)('?s)?\b.*\bname\b"#, "female name"),
		(#"^(adjective|adverb).*\bly\b"#, "adverb -ly"),
		(#"^adjective.*\best\b"#, "superlative"),
		(#"rhym"#, "rhyming words"),
		(#"^(part of (the )?body|bodypart)$"#, "body part"),
		(#"^(parts of (the )?body|bodyparts)$"#, "body part plural"),
		(#"letter of the alphabet"#, "letter"),
		(#"^colou?r$"#, "color"),
		(#"^(time measurement|measurements? of time|unit of time|length of time|period of time|amount of time)$"#, "amount of time"),
		(#"^rooms? (in|of) (a |the )?house$"#, "room"),
		(#"^(piece of clothing|clothing item|clothes)$"#, "clothing"),
		(#"^(clothing items|clothing plural|pieces of clothing)$"#, "article of clothing plural"),
		(#"^(disease|illness)( or (disease|illness))?$"#, "disease"),
		(#"^(bad|naughty|rude) words?$"#, "silly word"),
		(#"^(explicative|expletive|curse( word)?|swear( word)?)$"#, "exclamation"),
		(#"^(pluralnoun|noun s|nouns plural)$"#, "plural noun"),
		(#"^(word phrase|random phrase|short phrase|saying|catchphrase)$"#, "phrase"),
		(#"^letter word$"#, "word"),
		(#"^(film|famous film|famous movie|movie title|film title)$"#, "movie"),
		(#"^(song title|famous song|song name)$"#, "song"),
		(#"^(tv show|television show|show)$"#, "tv show"),
		(#"^(transportation|transport|mode of transport|means of transportation)$"#, "mode of transportation"),
		(#"^(celebrity|famous person|famous celebrity)( name)?$"#, "celebrity"),
		(#"^(company|brand)( name)?$"#, "brand name"),
		(#"^(team|sports team)( name)?$"#, "sports team"),
		(#"^(candy|sweets?)$"#, "candy"),
		(#"^(beverage|drink)s?$"#, "drink"),
		(#"^(sound|noise|sound effect)s?$"#, "sound effect"),
		(#"^(planet|planet name)$"#, "planet"),
		(#"^(utensil|kitchen tool)$"#, "kitchen utensil"),
		(#"^(device|gadget|electronic|electronics)$"#, "electronic device"),
		(#"^(feeling|feelings|mood)$"#, "feeling"),
		(#"^(place|places|location|locations)$"#, "place"),
		(#"^(shoes|footwear|type of shoes)$"#, "shoe"),
		(#"^(adjective|adj)\b.*\ber\b"#, "comparative"),
		(#"^(he|she|his|her|him|they)\b.*\b(she|he|her|his|they)\b|^gender\b"#, "he or she"),
		(#"^(singer|pop star|actor|actress|youtuber|influencer|athlete)$"#, "celebrity"),
		(#"^(organ|internal organ)$"#, "body part"),
		(#"^(onomatopoeia|sounding)$"#, "sound effect"),
		(#"^(interjection|what you say)$"#, "exclamation"),
		(#"^(dessert|desserts)$"#, "sweet"),
		(#"^(sickness|illness)$"#, "disease"),
		(#"^(sauce|dip)$"#, "condiment"),
		(#"^dance move"#, "dance"),
		(#"^(breed of dog|dog type)$"#, "dog breed"),
		(#"^noun ending (with |in )?s$"#, "plural noun"),
		(#"^(type of makeup|makeup)$"#, "makeup product"),
		(#"^character trait$"#, "personality trait"),
		(#"^time frame$"#, "amount of time"),
		(#"^(type of music|music)$"#, "music genre"),
		(#"^surname$"#, "last name"),
		(#"^(river|lake|ocean|sea)$"#, "body of water"),
		(#"^vill?ai?n$"#, "villain"),
		(#"^(contury|county|nation)$"#, "country"),
		(#"^(famous last words|funny sentence|sentence)$"#, "funny phrase"),
		(#"^(drug|type of drug|pill)$"#, "medicine"),
		(#"^(gross substance|goo)$"#, "substance"),
		(#"^(activity|pastime|hobbies)$"#, "hobby"),
		(#"^(action)$"#, "verb"),
		(#"^(title|respected title)$"#, "title"),
		// Broad fallbacks, after the specific ones: "Name B", "Number 1-10", "Animal you picked".
		(#"^number\b"#, "number"),
		(#"^(girl)$"#, "female name"),
		(#"^(boy|guy)$"#, "male name"),
		(#"^name\b|\bname$"#, "name"),
		(#"^city\b"#, "city"),
		(#"^fruit\b"#, "fruit"),
		(#"^animal\b"#, "animal"),
		(#"^adjective\b"#, "adjective"),
		(#"^noun\b"#, "noun"),
		(#"^verb\b"#, "verb"),
	]

	/// Leading words that don't change what kind of word is asked for: "Same name", "Your favorite food".
	private static let filler = #"^(same|the|a|an|your|my|his|her|their|another|other|previous|favou?rite|random|any|some|one|two|three|syllable|type of|kind of|sort of|name of( a| an)?)\s+"#

	private static func matches(_ text: String, _ pattern: String) -> Bool {
		guard let regex = try? Regex(pattern) else { return false }
		return text.contains(regex)
	}

	private static func replacing(_ text: String, _ pattern: String, with replacement: String) -> String {
		guard let regex = try? Regex(pattern) else { return text }
		return text.replacing(regex, with: replacement)
	}

	/// "Same man's 1st name 2" → "man's name": lowercased, numbers and punctuation gone, filler words dropped.
	static func tidy(_ prompt: String) -> String {
		var t = prompt.precomposedStringWithCompatibilityMapping.lowercased()
		t = t.replacingOccurrences(of: "/", with: " or ")
		t = replacing(t, #"\b\d+(st|nd|rd|th)\b"#, with: " ")
		t = replacing(t, #"[0-9()\[\]{}"“”#:!?.*]"#, with: " ")
		t = t.replacingOccurrences(of: ",", with: " ")
		t = replacing(t, #"\s+"#, with: " ").trimmingCharacters(in: .whitespaces)
		var previous = ""
		while previous != t {
			previous = t
			t = replacing(t, filler, with: "")
		}
		return t
	}

	/// The dictionary key for a prompt, and whether the answer should be made plural.
	static func key<V>(for prompt: String, in dict: [String: V]) -> (key: String, plural: Bool)? {
		let t = tidy(prompt)
		guard !t.isEmpty else { return nil }
		func found(_ k: String) -> String? { !k.isEmpty && dict[k] != nil ? k : nil }
		func tryAll(_ s: String) -> String? {
			if let k = found(s) { return k }
			if let alias = aliases.first(where: { matches(s, $0.pattern) })?.key, let k = found(alias) { return k }
			return found(English.rootForm(s))
		}

		// "Noun (an animal)": what's in the brackets is usually the more specific ask.
		if let inner = prompt.firstMatch(of: /\(([^)]+)\)?/)?.output.1 {
			let tidied = tidy(String(inner))
			if let k = found(tidied) ?? found(English.rootForm(tidied)) { return (k, false) }
		}

		// "Fruit plural", "plural fruit": a plural entry if there is one, else the singular one, pluralised.
		if let base = t.firstMatch(of: /^plural (.+)$/)?.output.1 ?? t.firstMatch(of: /^(.+?) plural$/)?.output.1 {
			let b = base.trimmingCharacters(in: .whitespaces)
			if let k = found("\(b) plural") ?? found("plural \(b)") { return (k, false) }
			if let single = tryAll(b) { return (single, !single.hasSuffix("s")) }
		}

		if let k = tryAll(t) { return (k, false) }

		// "Insects": the singular entry, pluralised.
		if t.hasSuffix("s") {
			let singulars = [English.singularize(t), String(t.dropLast(t.hasSuffix("es") ? 2 : 0)), String(t.dropLast())]
			for singular in singulars where !singular.isEmpty && singular != t {
				if let k = tryAll(singular) { return (k, !k.hasSuffix("s")) }
			}
		}

		// "One syllable body part", "Famous landmark name": drop words from the front, then a trailing "name".
		let words = t.split(separator: " ")
		for i in words.indices.dropFirst() {
			if let k = tryAll(words[i...].joined(separator: " ")) { return (k, false) }
		}
		if t.hasSuffix(" name"), let k = tryAll(String(t.dropLast(5))) { return (k, false) }

		// Last resort: v4's fuzzy match.
		let base = English.rootForm(prompt)
		guard !base.isEmpty else { return nil }
		let best = dict.keys
			.filter { $0.lowercased().contains(base) }
			.min { English.levenshtein(base, $0.lowercased()) < English.levenshtein(base, $1.lowercased()) }
		return best.map { ($0, false) }
	}
}

/// Rough English word forms, standing in for the `compromise` library the Expo app uses.
nonisolated enum English {
	private static let irregularPlurals = [
		"man": "men", "woman": "women", "child": "children", "person": "people", "mouse": "mice",
		"foot": "feet", "tooth": "teeth", "goose": "geese", "ox": "oxen", "cactus": "cacti",
		"fish": "fish", "sheep": "sheep", "deer": "deer", "moose": "moose",
	]
	private static let irregularSingulars = Dictionary(uniqueKeysWithValues: irregularPlurals.map { ($1, $0) })

	/// "pancake" → "pancakes", "puppy" → "puppies", "fire truck" → "fire trucks".
	static func pluralize(_ phrase: String) -> String {
		guard let last = phrase.split(separator: " ").last else { return phrase }
		let head = phrase.dropLast(last.count)
		let word = String(last)
		let lower = word.lowercased()
		let plural: String
		if let irregular = irregularPlurals[lower] {
			plural = word.first?.isUppercase == true ? irregular.capitalized : irregular
		} else if lower.hasSuffix("y"), let before = lower.dropLast().last, !"aeiou".contains(before) {
			plural = String(word.dropLast()) + "ies"
		} else if ["s", "x", "z", "ch", "sh"].contains(where: { lower.hasSuffix($0) }) {
			plural = word + "es"
		} else {
			plural = word + "s"
		}
		return String(head) + plural
	}

	/// "puppies" → "puppy", "boxes" → "box", "cats" → "cat".
	static func singularize(_ word: String) -> String {
		let w = word.lowercased()
		if let irregular = irregularSingulars[w] { return irregular }
		if w.hasSuffix("ies"), w.count > 4 { return String(w.dropLast(3)) + "y" }
		if ["ses", "xes", "zes", "ches", "shes"].contains(where: { w.hasSuffix($0) }) { return String(w.dropLast(2)) }
		if w.hasSuffix("s"), !w.hasSuffix("ss"), !w.hasSuffix("us"), !w.hasSuffix("is"), w.count > 3 { return String(w.dropLast()) }
		return w
	}

	/// The base form of each word: "Funny animals 2" → "funny animal".
	static func rootForm(_ text: String) -> String {
		let cleaned = text.lowercased().filter { !$0.isNumber }.trimmingCharacters(in: .whitespaces)
		return cleaned.split(separator: " ").map { singularize(String($0)) }.joined(separator: " ")
	}

	static func levenshtein(_ a: String, _ b: String) -> Int {
		let a = Array(a), b = Array(b)
		guard !a.isEmpty else { return b.count }
		guard !b.isEmpty else { return a.count }
		var previous = Array(0...b.count)
		var current = Array(repeating: 0, count: b.count + 1)
		for i in 1...a.count {
			current[0] = i
			for j in 1...b.count {
				current[j] = min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1))
			}
			swap(&previous, &current)
		}
		return previous[b.count]
	}
}
