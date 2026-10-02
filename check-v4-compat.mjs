// Runs the read queries the live v4 app makes and fails if any of them error.
// Run after every migration: `node scripts/check-v4-compat.mjs`
import { readFileSync } from 'node:fs';

const config = readFileSync(new URL('../src/lib/config.ts', import.meta.url), 'utf8');
const url = config.match(/SUPABASE_URL = '([^']+)'/)[1];
const key = config.match(/SUPABASE_ANON_KEY =\s*'([^']+)'/)[1];
const official = config.match(/FUN_LIBS_ACCOUNT_ID = '([^']+)'/)[1];

const queries = {
	'Fun Libs feed': `libs?select=*,profiles(*)&author=eq.${official}&order=created_at.desc&limit=2`,
	'Community feed': `libs?select=*,profiles(*)&author=neq.${official}&order=created_at.desc&limit=2`,
	'Profile top libs': `libs?select=*,profiles(*)&author=eq.${official}&order=plays.desc&limit=2`,
	'Pack libs': 'libs_packs?select=*,profiles(*)&pack=eq.christmas&order=created_at.desc&limit=2',
	Likes: 'likes?select=*&limit=1',
	Profiles: 'profiles?select=*&limit=1',
	'Legacy users': 'users?select=purchases&limit=1',
	'v5 feed view': 'libs_feed?select=id,title&order=trending_score.desc&limit=1',
};

let failed = 0;
for (const [name, q] of Object.entries(queries)) {
	const res = await fetch(`${url}/rest/v1/${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
	const body = await res.json();
	if (!res.ok || !Array.isArray(body)) {
		failed++;
		console.log(`FAIL ${name}: ${body.code ?? res.status} ${body.message ?? ''}`);
	} else {
		console.log(`ok   ${name}`);
	}
}
process.exit(failed ? 1 : 0);
