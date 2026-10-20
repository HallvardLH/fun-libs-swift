import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText } from '../lib';
const A: Record<string, string> = { 'పేరు': 'రాముడు', 'అబ్బాయి పేరు': 'రాముడు', 'అమ్మాయి పేరు': 'సీత', 'ఇంటిపేరు': 'రెడ్డి', నామవాచకం: 'పుస్తకం', జంతువు: 'పిల్లి', 'పెంపుడు జంతువు': 'ఆవు', ప్రదేశం: 'ఇల్లు', నగరం: 'హైదరాబాద్', వృత్తి: 'డాక్టరు', బంధువు: 'మామయ్య', ఫర్నిచర్: 'మంచం', దుస్తులు: 'చొక్కా', పండు: 'మామిడిపండు', భవనం: 'కోట', సంఖ్య: 'ఐదు', 'కేక': 'అయ్యో!', 'పాట': '“నాటు నాటు”', 'సినిమా': '“మాయాబజార్”', 'చేప': 'సొరచేప', పక్షి: 'కాకి', పురుగు: 'చీమ', 'కల్పిత జీవి': 'డ్రాగన్', 'సమయం': 'మూడు గంటలు', 'సబ్జెక్టు': 'లెక్కలు', 'ప్రముఖ వ్యక్తి': 'క్రికెటర్', 'చారిత్రక వ్యక్తి': 'గాంధీ', వాహనం: 'సైకిలు', పనిముట్టు: 'సుత్తి', బొమ్మ: 'బొంగరం', ఆహారం: 'ఇడ్లీ', మిఠాయి: 'లడ్డు', వారం: 'సోమవారం', 'శరీర భాగం': 'కాలు' };
it('renders', () => {
  const raw = readFileSync(join(__dirname, '../../../supabase/official/te.md'), 'utf8');
  const out = raw.split(/^## /m).slice(1).map((b) => {
    const [title, , ...rest] = b.split('\n');
    const lib = { ...parseTextToLib(rest.join('\n').trim()), language_code: 'te' as const };
    const answers = lib.parsed_prompts.map((p) => { const k = Object.keys(p)[0].replace(/ \d+$/, ''); return A[k] ?? `[${k}]`; });
    return `## ${title}\n` + storyText(lib, answers);
  });
  require('fs').writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/te-render.txt', out.join('\n\n'));
});
