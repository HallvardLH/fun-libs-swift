// Numbers repeated blanks in pack files so each one is its own blank: "(Lugar) ... (Lugar)" becomes "(Lugar 1) ... (Lugar 2)".
// A blank that is meant to repeat the same answer should be numbered by hand, like "(Nombre 1)" twice.
//   node scripts/number-repeats.mjs supabase/packs/es/*.md
import { readFileSync, writeFileSync } from 'node:fs';

for (const file of process.argv.slice(2)) {
	const crlf = readFileSync(file, 'utf8').includes('\r\n');
	const raw = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
	let changed = 0;
	const out = raw
		.split(/^(?=## )/m)
		.map((block) => {
			const counts = {};
			for (const m of block.matchAll(/\(([^)]+)\)/g)) if (!/\d$/.test(m[1])) counts[m[1]] = (counts[m[1]] ?? 0) + 1;
			let text = block;
			for (const [label, n] of Object.entries(counts)) {
				if (n < 2) continue;
				const used = new Set([...block.matchAll(/\(([^)]+?) (\d+)\)/g)].filter((m) => m[1] === label).map((m) => Number(m[2])));
				let next = 0;
				text = text.replaceAll(`(${label})`, () => {
					do next++; while (used.has(next));
					changed++;
					return `(${label} ${next})`;
				});
			}
			return text;
		})
		.join('');
	if (changed) writeFileSync(file, crlf ? out.replace(/\n/g, '\r\n') : out);
	console.log(`${file}: ${changed} renumbered`);
}
