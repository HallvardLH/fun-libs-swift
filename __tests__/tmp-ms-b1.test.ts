import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText, getPromptFill } from '../lib';
const fixed: Record<string, string> = { 'kata sifat': 'comel', 'kata nama': 'payung', nama: 'Siti', 'kata kerja': 'menari', tempat: 'Melaka', haiwan: 'gajah', nombor: '7', makanan: 'nasi lemak', 'makanan manis': 'kuih lapis', minuman: 'teh tarik', buah: 'durian', pekerjaan: 'doktor', pakaian: 'baju kurung', 'alat muzik': 'gitar', kenderaan: 'bas', perabot: 'kerusi', mainan: 'gasing', alat: 'pisau', sayur: 'kangkung', 'haiwan peliharaan': 'arnab', serangga: 'nyamuk', bahan: 'kayu' };
it('renders', () => {
	const out: string[] = [];
	for (const f of ['animals', 'birthday', 'christmas', 'easter', 'fairytales']) {
		const raw = readFileSync(join(__dirname, `../../../supabase/packs/ms/${f}.md`), 'utf8');
		for (const block of raw.split(/^## /m).slice(1)) {
			const text = block.split('\n').slice(1).join('\n');
			const lib = { ...parseTextToLib(text), language_code: 'ms' as const };
			const answers = lib.parsed_prompts.map((p) => {
				const label = Object.keys(p)[0].replace(/ \d+$/, '').toLowerCase();
				return fixed[label] ?? getPromptFill(Object.keys(p)[0], 'ms');
			});
			out.push(storyText(lib, answers));
		}
	}
	require('node:fs').writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/ms-b1-out.txt', out.join('\n\n=====\n\n'));
});
