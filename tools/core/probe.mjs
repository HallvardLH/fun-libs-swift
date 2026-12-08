import { build } from 'esbuild';
const r = await build({ entryPoints: ['C:/Users/hallv/Desktop/fun-libs-5/src/i18n/en.ts'], bundle: true, write: false, format: 'esm', platform: 'neutral' });
const code = r.outputFiles[0].text;
const m = await import('data:text/javascript,' + encodeURIComponent(code));
const kinds = {}; const odd = [];
(function walk(o, p) {
  for (const [k, v] of Object.entries(o)) {
    const path = p ? p + '.' + k : k;
    let kind = Array.isArray(v) ? 'array:' + (v.length ? (typeof v[0] === 'object' ? 'object' : typeof v[0]) : 'empty') : typeof v;
    if (kind === 'object') { walk(v, path); continue; }
    kinds[kind] = (kinds[kind] || 0) + 1;
    if (kind.startsWith('array') || (kind === 'function' && v.length > 2)) odd.push(path + ' ' + kind + (kind==='function'? ' len'+v.length:''));
  }
})(m.en, '');
console.log(kinds); console.log(odd.join('\n'));
