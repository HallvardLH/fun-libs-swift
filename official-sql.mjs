// Turns official stories in supabase/official/<language>.md into SQL for libs, and checks them.
// Each story is "## [id] Title" (updates that row) or "## Title" (a new row), then a "tags:" line with the
// app's tag ids and optionally "barnevennlig", "apta para niños" or "kinderfreundlich", "para crianças", "pour les enfants", "barnvänlig", "børnevenlig", "adatta ai bambini", "kindvriendelijk", "बच्चों के लिए", "适合儿童", "子ども向け", "ramah anak", "어린이용", "cho trẻ em", "çocuklar için", "ছোটদের জন্য", "для детей", "dla dzieci", "для дітей", "สำหรับเด็ก", "मुलांसाठी", "குழந்தைகளுக்கு", "పిల్లల కోసం", "pambata", "kwa watoto" or "mesra kanak-kanak" (kid-friendly), then its text in the editor's "(Adjektiv)" syntax.
// New rows are skipped if the Fun Libs account already has a story with that title in that language, so the
// SQL can be run again after adding stories.
//   node scripts/official-sql.mjs              checks every file and prints warnings
//   node scripts/official-sql.mjs out.sql nb es de pt fr sv da it nl hi zh ja id ko vi tr bn ru pl uk th mr ta te fil sw ms   also writes the SQL for those languages
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUTHOR, check, parse, q, readStories } from './stories.mjs';

const DIR = 'supabase/official';
// Keep in sync with TAGS in src/lib/api.ts.
const TAGS = ['Funny', 'Spooky', 'Holiday', 'Kids', 'Animals', 'Food', 'Adventure', 'Romance', 'History', 'School'];

const sql = ['begin;', ''];
const only = process.argv.slice(3);
for (const file of readdirSync(DIR).filter((f) => f.endsWith('.md') && (!only.length || only.includes(f.replace(/\.md$/, '')))).sort()) {
	const language = file.replace(/\.md$/, '');
	let n = 0;
	for (const { id, title, body } of readStories(join(DIR, file))) {
		const [first, ...rest] = body.split('\n');
		const meta = first.match(/^tags:\s*(.*)$/i);
		if (!meta) console.warn(`[${language}] ${title}: no "tags:" line`);
		const [tagList, flags = ''] = (meta?.[1] ?? '').split(';');
		const tags = tagList.split(',').map((t) => t.trim()).filter(Boolean);
		for (const t of tags) if (!TAGS.includes(t)) console.warn(`[${language}] ${title}: unknown tag "${t}"`);
		const kidFriendly = /barnevennlig|kid-friendly|apta para niños|kinderfreundlich|para crianças|pour les enfants|barnvänlig|børnevenlig|adatta ai bambini|kindvriendelijk|बच्चों के लिए|适合儿童|子ども向け|ramah anak|어린이용|cho trẻ em|çocuklar için|ছোটদের জন্য|для детей|dla dzieci|для дітей|สำหรับเด็ก|मुलांसाठी|குழந்தைகளுக்கு|పిల్లల కోసం|pambata|kwa watoto|mesra kanak-kanak/i.test(flags);
		const text = (meta ? rest.join('\n') : body).trim();
		const lib = parse(text);
		check(language, title, text, lib);

		const t = q(JSON.stringify(lib.parsed_text)) + '::jsonb';
		const p = q(JSON.stringify(lib.parsed_prompts)) + '::jsonb';
		const tagArray = `array[${tags.map(q).join(', ')}]::text[]`;
		sql.push(
			id
				? `update public.libs set title = ${q(title)}, parsed_text = ${t}, parsed_prompts = ${p}, tags = ${tagArray}, kid_friendly = ${kidFriendly}, updated_at = now() where id = ${id} and author = ${q(AUTHOR)};`
				: `insert into public.libs (author, title, parsed_text, parsed_prompts, tags, kid_friendly, language_code)\n` +
						`select ${q(AUTHOR)}, ${q(title)}, ${t}, ${p}, ${tagArray}, ${kidFriendly}, ${q(language)}\n` +
						`where not exists (select 1 from public.libs where author = ${q(AUTHOR)} and title = ${q(title)} and language_code = ${q(language)});`,
		);
		n++;
		console.log(`[${language}] ${id ?? 'new'} ${title} (${lib.parsed_prompts.length} blanks${kidFriendly ? ', kid-friendly' : ''})`);
	}
	console.log(`[${language}] ${n} stories\n`);
}
sql.push('', 'commit;', '');
if (process.argv[2]) writeFileSync(process.argv[2], sql.join('\n'));
