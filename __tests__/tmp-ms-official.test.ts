import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, displayPrompt, storyText } from '../lib';
const sample: Record<string,string> = { 'kata sifat':'comel', 'kata nama':'payung', 'haiwan':'kucing', 'haiwan peliharaan':'arnab', 'burung':'burung kakak tua', 'ikan':'ikan keli', 'makanan':'satay', 'makanan manis':'kuih lapis', 'minuman':'teh tarik', 'buah':'durian', 'sayur':'kangkung', 'pekerjaan':'doktor', 'pakaian':'baju kurung', 'perabot':'kerusi', 'mainan':'anak patung', 'kenderaan':'bas', 'alat':'tukul', 'makhluk khayalan':'naga', 'kata nama jamak':'kasut-kasut', 'haiwan jamak':'itik-itik', 'mainan jamak':'gasing-gasing', 'nombor':'7', 'seruan':'Alamak!', 'lagu':'“Rasa Sayang”', 'filem':'“Ejen Ali”' };
it('renders', () => {
  const raw = readFileSync(join(__dirname, '../../../supabase/official/ms.md'), 'utf8');
  for (const block of raw.split(/^## /m).slice(1)) {
    const [title, ...rest] = block.split('\n');
    const lib = { ...parseTextToLib(rest.filter((l) => !/^tags:/.test(l)).join('\n')), language_code: 'ms' as const };
    const answers = lib.parsed_prompts.map((p) => { const l = displayPrompt(Object.keys(p)[0]).replace(/ \d+$/, '').toLowerCase(); return sample[l] ?? `[${l}]`; });
    console.log(`${title} (${answers.length})\n${storyText(lib, answers)}`);
  }
});
