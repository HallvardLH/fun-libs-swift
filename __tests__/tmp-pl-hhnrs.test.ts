import { it } from '@jest/globals';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { displayPrompt, parseTextToLib, storyText } from '../lib';

const A: Record<string, string[]> = {
	przymiotnik: ['lepki', 'puszysty'], kolor: ['zielony', 'różowy'], uczucie: ['zdezorientowany', 'szczęśliwy'],
	rzeczownik: ['skarpetka', 'pilot do telewizora', 'jajko'], zwierzę: ['krowa', 'kot', 'wielbłąd'], 'zwierzę domowe': ['chomik', 'świnka morska'],
	ptak: ['sowa', 'paw'], ryba: ['karp', 'flądra'], owad: ['mucha', 'komar'], 'baśniowe stworzenie': ['czarownica', 'smok', 'zombie'],
	jedzenie: ['pierogi', 'kiełbasa', 'bigos'], deser: ['pączek', 'szarlotka', 'ptasie mleczko'], napój: ['kompot', 'herbata', 'mleko'],
	owoc: ['jabłko', 'gruszka', 'banan'], warzywo: ['marchewka', 'ogórek'], zawód: ['nauczycielka', 'strażak'], ubranie: ['piżama', 'sweter', 'kapelusz'],
	'część ciała': ['nos', 'ucho', 'ręka'], 'instrument muzyczny': ['skrzypce', 'gitara', 'bęben'], materiał: ['drewno', 'plastelina'], pogoda: ['mgła', 'grad', 'śnieg'],
	pojazd: ['tramwaj', 'hulajnoga', 'metro'], mebel: ['szafa', 'fotel bujany'], zabawka: ['pluszowy miś', 'lalka'], narzędzie: ['młotek', 'piła'],
	pomieszczenie: ['kuchnia', 'balkon', 'strych'], budynek: ['szkoła', 'zamek', 'kino'], miejsce: ['plaża', 'park', 'Zakopane'], sport: ['piłka nożna', 'szachy'],
	choroba: ['czkawka', 'katar'], 'członek rodziny': ['ciocia', 'dziadek'], imię: ['Kasia', 'Burek'], 'imię męskie': ['Kuba', 'Jerzy', 'Michał'], 'imię żeńskie': ['Ola', 'Zosia', 'Ewa'],
	miasto: ['Wrocław', 'Łódź', 'Sopot'], kraj: ['Węgry', 'Japonia', 'Kanada'], 'dzień tygodnia': ['wtorek', 'sobota', 'środa'], miesiąc: ['luty', 'maj'], planeta: ['Mars', 'Wenus', 'Jowisz'],
	taniec: ['polonez', 'macarena', 'walc'], nazwisko: ['Kowalski'], superbohater: ['Batman'], 'postać historyczna': ['Kleopatra'], 'sławna osoba': ['Doda'],
	czasownik: ['chrapać', 'tańczyć'], przysłówek: ['powoli'], liczba: ['42'], dźwięk: ['bum'], okrzyk: ['O rety!'], 'śmieszne słowo': ['fiku-miku'],
	'okres czasu': ['trzy godziny', 'cały dzień'], film: ['„Shrek”'], piosenka: ['„Sto lat”'], 'program telewizyjny': ['„Familiada”'], marka: ['Wedel'],
	'przedmiot szkolny': ['matematyka'], litera: ['Ł'], słowo: ['banan'], hobby: ['wędkowanie'],
};
const PL: Record<string, string[]> = { zwierzę: ['krowy', 'koty'], 'rzeczownik': ['poduszki', 'krzesła'], owad: ['mrówki'], owoc: ['jabłka'], warzywo: ['marchewki', 'ogórki'], 'część ciała': ['nogi', 'uszy'], 'baśniowe stworzenie': ['smoki', 'wróżki'], 'zawód': ['strażacy', 'nauczycielki'], ubranie: ['skarpetki'], pojazd: ['samochody'], mebel: ['krzesła'] };

it('renders', () => {
	const out: string[] = [];
	for (const pack of ['halloween', 'historic', 'newyear', 'romance', 'scifi']) {
		const blocks = readFileSync(join(__dirname, '../../../supabase/packs/pl', pack + '.md'), 'utf8').split(/^## /m).slice(1);
		for (const b of blocks) for (const v of [0, 1, 2]) {
			const [title, ...rest] = b.split('\n');
			const lib = { ...parseTextToLib(rest.join('\n')), language_code: 'pl' as const };
			const answers = lib.parsed_prompts.map((p) => {
				const label = displayPrompt(Object.keys(p)[0]).replace(/\s*\d+$/, '').toLowerCase();
				const pl = label.match(/^(.+) w l\.mn\.$/);
				const list = pl ? PL[pl[1]] : A[label];
				if (!list) throw new Error('no answers for ' + label);
				return list[v % list.length];
			});
			out.push(`### ${pack} v${v}: ${title}\n${storyText(lib as never, answers)}\n`);
		}
	}
	writeFileSync('/tmp/claude-0/-home-user-fun-libs-5/843210b7-f2be-5af8-b733-5077f72f7e02/scratchpad/pl-render-hhnrs.txt', out.join('\n'));
});
