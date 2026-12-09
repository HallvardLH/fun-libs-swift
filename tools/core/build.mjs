// Bundles the Expo app's game rules and UI strings into one script the Swift app runs in JavaScriptCore,
// so both apps share one source of truth for the 24 languages' word rules and translations.
//
//   cd tools/core && npm install && npm run build
//
// Reads the Expo repo at ../fun-libs-5 next to this repo (or FUN_LIBS_5=<path>). Writes:
//   FunLibs/Resources/FunLibsCore.js        the bundle, loaded by FunLibs/Core/Core.swift
//   FunLibs/Core/Strings.generated.swift     typed accessors for every UI string, generated from en.ts
// Both outputs are committed, so CI and the Mac build don't need Node or the Expo repo.
import { build } from 'esbuild';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const expo = resolve(process.env.FUN_LIBS_5 ?? join(repo, '../fun-libs-5'));
if (!existsSync(join(expo, 'src/game/lib.ts'))) throw new Error(`Expo repo not found at ${expo} (set FUN_LIBS_5)`);

export const LANGUAGES = ['en', 'nb', 'es', 'de', 'pt', 'fr', 'sv', 'da', 'it', 'nl', 'hi', 'zh', 'ja', 'id', 'ko', 'vi', 'tr', 'bn', 'ru', 'pl', 'uk', 'th', 'ta', 'ms'];
const src = (p) => JSON.stringify(join(expo, 'src', p).replaceAll('\\', '/'));

const entry = `
import * as lib from ${src('game/lib.ts')};
import { playerForWord } from ${src('game/party.ts')};
import * as quality from ${src('game/quality.ts')};
${LANGUAGES.map((l) => `import { ${l} } from ${src(`i18n/${l}.ts`)};`).join('\n')}

const STRINGS = { ${LANGUAGES.join(', ')} };

function lookup(lang, path) {
	let v = STRINGS[lang] ?? STRINGS.en;
	for (const k of path.split('.')) v = v == null ? undefined : v[k];
	return v === undefined && lang !== 'en' ? lookup('en', path) : v;
}

/** A UI string. Functions are called with the arguments; a missing string shows its path. */
export function t(lang, path, args) {
	const v = lookup(lang, path);
	if (typeof v === 'function') return String(v(...(args ?? [])));
	return v == null ? path : String(v);
}

/** A list of strings returned by a function, like plus.cardBullets(limit). */
export function tl(lang, path, args) {
	const v = lookup(lang, path);
	const r = typeof v === 'function' ? v(...(args ?? [])) : v;
	return Array.isArray(r) ? r.map(String) : r == null ? [] : [String(r)];
}

/** A list of objects returned by a function, like plus.benefits(limit, free): [{ title, body }]. */
export function td(lang, path, args) {
	const v = lookup(lang, path);
	const r = typeof v === 'function' ? v(...(args ?? [])) : v;
	return Array.isArray(r) ? JSON.parse(JSON.stringify(r)) : [];
}

/** A list or a group of strings, as plain data (functions left out). */
export function value(lang, path) {
	const v = lookup(lang, path);
	return v == null ? null : JSON.parse(JSON.stringify(v));
}

/** The keys of a group of strings, e.g. the packs or the tags. */
export function keys(lang, path) {
	const v = lookup(lang, path);
	return v && typeof v === 'object' ? Object.keys(v) : [];
}

export const game = { ...lib, ...quality, playerForWord };
`;

const result = await build({
	stdin: { contents: entry, resolveDir: expo, loader: 'ts', sourcefile: 'core-entry.ts' },
	bundle: true,
	write: false,
	format: 'iife',
	globalName: 'FunLibsCore',
	platform: 'neutral',
	mainFields: ['module', 'main'],
	target: 'es2022',
	minify: true,
	legalComments: 'none',
	// JavaScriptCore has no `self`/`window`; some packages in the game code look for them.
	banner: { js: 'var self = globalThis;' },
	logLevel: 'warning',
});
const bundle = result.outputFiles[0].text;
const resources = join(repo, 'FunLibs/Resources');
mkdirSync(resources, { recursive: true });
writeFileSync(join(resources, 'FunLibsCore.js'), bundle);
console.log(`FunLibsCore.js: ${(bundle.length / 1024).toFixed(0)} KB`);

// Typed Swift accessors, from the shape of the English strings (functions included, for their arity).
const SWIFT_KEYWORDS = new Set(['associatedtype', 'class', 'deinit', 'enum', 'extension', 'fileprivate', 'func', 'import', 'init', 'inout', 'internal', 'let', 'open', 'operator', 'private', 'protocol', 'public', 'rethrows', 'static', 'struct', 'subscript', 'typealias', 'var', 'break', 'case', 'continue', 'default', 'defer', 'do', 'else', 'fallthrough', 'for', 'guard', 'if', 'in', 'repeat', 'return', 'switch', 'where', 'while', 'as', 'catch', 'false', 'is', 'nil', 'super', 'self', 'Self', 'throw', 'throws', 'true', 'try', 'Type', 'Any', 'some']);
const ident = (k) => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) ? (SWIFT_KEYWORDS.has(k) ? `\`${k}\`` : k) : null);
// Suffixed, so a group called `string` or `color` cannot shadow a Swift type.
const typeName = (k) => k[0].toUpperCase() + k.slice(1) + "Group";

const enModule = await build({
	entryPoints: [join(expo, 'src/i18n/en.ts')],
	bundle: true,
	write: false,
	format: 'esm',
	platform: 'neutral',
	logLevel: 'warning',
});
const { en: enObject } = await import(`data:text/javascript,${encodeURIComponent(enModule.outputFiles[0].text)}`);

let swift = `// Generated by tools/core/build.mjs from the Expo app's src/i18n/en.ts. Don't edit by hand.
// Every string resolves in the app language through FunLibsCore.js, falling back to English.
import Foundation

`;
function emit(obj, path, indent) {
	let out = '';
	const pad = '\t'.repeat(indent);
	for (const [key, v] of Object.entries(obj)) {
		const name = ident(key);
		if (!name) continue;
		const p = path ? `${path}.${key}` : key;
		if (typeof v === 'string') {
			out += `${pad}var ${name}: String { core.t("${p}") }\n`;
		} else if (typeof v === 'function') {
			const n = v.length;
			const params = Array.from({ length: n }, (_, i) => `_ a${i}: Any`).join(', ');
			const args = Array.from({ length: n }, (_, i) => `a${i}`).join(', ');
			// Called with sample numbers, to tell functions that return a list (plus.cardBullets) from those returning text.
			let sample;
			try {
				sample = v(...Array.from({ length: n }, () => 2));
			} catch {}
			if (Array.isArray(sample) && sample.length && typeof sample[0] === 'object') {
				// plus.benefits: [{ title, body }]
				out += `${pad}func ${name}(${params}) -> [[String: String]] { core.tdicts("${p}", [${args}]) }\n`;
			} else if (Array.isArray(sample)) {
				out += `${pad}func ${name}(${params}) -> [String] { core.tlist("${p}", [${args}]) }\n`;
			} else {
				out += `${pad}func ${name}(${params}) -> String { core.t("${p}", [${args}]) }\n`;
			}
		} else if (Array.isArray(v)) {
			out += `${pad}var ${name}: [String] { core.list("${p}") }\n`;
		} else if (v && typeof v === 'object') {
			const T = typeName(key);
			out += `${pad}var ${name}: ${T} { ${T}(core: core) }\n`;
			out += `${pad}struct ${T} {\n${pad}\tlet core: Strings\n${emit(v, p, indent + 1)}${pad}}\n`;
		}
	}
	return out;
}
swift += `extension Strings {\n${emit(enObject, '', 1)}}\n`;
mkdirSync(join(repo, 'FunLibs/Core'), { recursive: true });
writeFileSync(join(repo, 'FunLibs/Core/Strings.generated.swift'), swift);
console.log(`Strings.generated.swift: ${swift.split('\n').length} lines`);
