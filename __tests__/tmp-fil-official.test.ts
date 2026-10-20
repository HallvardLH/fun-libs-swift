import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText, displayPrompt } from '../lib';
const W: Record<string,string[]> = {
 'pang-uri':['malaki','cute'], kulay:['pula','asul'], damdamin:['masaya'], numero:['tatlo','100'], pangngalan:['payong','tsinelas'],
 hayop:['elepante','unggoy'], 'alagang hayop':['aso'], ibon:['loro'], isda:['bangus','tilapia'], insekto:['ipis'], 'mahiwagang nilalang':['kapre'],
 pagkain:['adobo','pansit'], matamis:['halo-halo'], inumin:['kape'], prutas:['mangga'], gulay:['talong'], trabaho:['guro'], damit:['barong'],
 'bahagi ng katawan':['ilong'], instrumento:['gitara'], materyales:['karton'], panahon:['bagyo'], sasakyan:['jeepney'], muwebles:['sopa'],
 laruan:['yoyo'], kasangkapan:['martilyo'], kuwarto:['kusina'], gusali:['simbahan'], lugar:['Luneta'], isport:['patintero'], 'kamag-anak':['tita'],
 sayaw:['tinikling'], lungsod:['Cebu'], bansa:['Japan'], pangalan:['Juan at Maria'], 'pangalan ng lalaki':['Pedro','Jose'], 'pangalan ng babae':['Rosa','Bea'],
 apelyido:['Santos'], 'makasaysayang tao':['Jose Rizal'], 'sikat na tao':['Vice Ganda'], pandiwa:['sumayaw'], 'pang-abay':['dahan-dahan'],
 tunog:['boom'], padamdam:['Hala!'], 'tagal ng oras':['tatlong oras'], 'araw ng linggo':['Biyernes'], buwan:['Disyembre'], kanta:['“Bahay Kubo”'],
 asignatura:['Matematika'], salita:['chuva'],
};
it('renders', () => {
  const raw = readFileSync(join(__dirname, '../../../supabase/official/fil.md'), 'utf8');
  const out: string[] = [];
  for (const block of raw.split(/^## /m).slice(2)) {
    const [title, ...rest] = block.split('\n');
    const lib = { ...parseTextToLib(rest.filter((l) => !/^tags:/i.test(l)).join('\n')), language_code: 'fil' } as any;
    const cnt: Record<string, number> = {};
    const answers = lib.parsed_prompts.map((p: any) => { const k = displayPrompt(Object.keys(p)[0]).replace(/ \d+$/, '').toLowerCase(); const i = cnt[k] = (cnt[k] ?? -1) + 1; const a = W[k] ?? ['??'+k]; return a[i % a.length]; });
    out.push('## ' + title + '\n' + storyText(lib, answers));
  }
  require('fs').writeFileSync(process.env.OUT!, out.join('\n\n'));
});
