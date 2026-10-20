// Writes a migration that adds a language's official stories and story packs, from supabase/official/<language>.md and
// supabase/packs/<language>/ (the same SQL as official-sql.mjs and packs-sql.mjs, without their own begin/commit, as migrations
// run in a transaction). Rows that already exist are skipped, so it's safe to run against a database that has some of them.
// The language must already be in the `locale` enum from an earlier migration: a new enum value can't be used in the same transaction.
//   node scripts/language-migration.mjs hi              writes supabase/migrations/<now>_stories_hi.sql
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const language = process.argv[2];
if (!language || language === 'en') throw new Error('Usage: node scripts/language-migration.mjs <language>');

const dir = mkdtempSync(join(tmpdir(), 'stories-'));
const run = (script, args, env = {}) => {
	const out = join(dir, `${script}.sql`);
	execFileSync('node', [`scripts/${script}.mjs`, out, ...args], { env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
	return readFileSync(out, 'utf8')
		.split('\n')
		.filter((line) => line !== 'begin;' && line !== 'commit;')
		.join('\n')
		.trim();
};
const official = run('official-sql', [language]);
const packs = run('packs-sql', [], { LANGS: language });
rmSync(dir, { recursive: true });

const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
const path = `supabase/migrations/${stamp}_stories_${language}.sql`;
writeFileSync(path, [`-- Official stories and story packs in '${language}', from supabase/official/${language}.md and supabase/packs/${language}/.`, '', official, '', packs, ''].join('\n'));
console.log(`Wrote ${path}`);
