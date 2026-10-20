import { it } from '@jest/globals';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTextToLib, storyText, displayPrompt } from '../lib';
const SAMPLE: Record<string, string> = { 'Kata Sifat': 'comel', Warna: 'ungu', Perasaan: 'malu', 'Kata Nama': 'payung', Haiwan: 'kambing', 'Haiwan Peliharaan': 'arnab', Burung: 'burung hantu', Ikan: 'ikan keli', Serangga: 'lipas', 'Makhluk Khayalan': 'naga', Makanan: 'nasi lemak', 'Makanan Manis': 'kuih lapis', Minuman: 'teh tarik', Buah: 'durian', Sayur: 'kangkung', Pekerjaan: 'doktor', Pakaian: 'kain pelekat', 'Bahagian Badan': 'hidung', 'Alat Muzik': 'gitar', Bahan: 'plastik', Cuaca: 'hujan', Kenderaan: 'basikal', Perabot: 'almari', Mainan: 'gasing', Alat: 'tukul', Bilik: 'dapur', Bangunan: 'masjid', Tempat: 'Langkawi', Sukan: 'badminton', Penyakit: 'selsema', 'Ahli Keluarga': 'nenek', 'Kata Kerja': 'menari', 'Kata Keterangan': 'perlahan-lahan', Nama: 'Siti', 'Nama Lelaki': 'Ahmad', 'Nama Perempuan': 'Mei Ling', 'Nama Keluarga': 'Tan', Bandar: 'Ipoh', Negara: 'Jepun', Nombor: '7', Bunyi: 'dum', Seruan: 'Alamak!', 'Kata Lucu': 'Cekodok', Adiwira: 'Keluang Man', 'Tokoh Sejarah': 'Hang Tuah', 'Orang Terkenal': 'Siti Nurhaliza', 'Tempoh Masa': 'tiga hari', Hari: 'Isnin', Bulan: 'Mac', Planet: 'Musytari', Filem: '“Upin & Ipin”', Lagu: '“Rasa Sayang”', 'Rancangan TV': '“Didi & Friends”', Jenama: 'Milo', 'Mata Pelajaran': 'Sains', Huruf: 'Q', Perkataan: 'pisang', Tarian: 'joget', Hobi: 'memancing' };
it('renders', () => {
  for (const f of ['halloween', 'historic', 'newyear', 'romance', 'scifi']) {
    const md = readFileSync(join(__dirname, `../../../supabase/packs/ms/${f}.md`), 'utf8');
    for (const block of md.split(/^## /m).slice(1)) {
      const text = block.split('\n').slice(1).join('\n');
      const lib = parseTextToLib(text);
      const answers = lib.parsed_prompts.map((p) => { const l = displayPrompt(Object.keys(p)[0]).replace(/ \d+$/, ''); const pl = l.endsWith(' Jamak'); const b = pl ? l.slice(0, -6) : l; return SAMPLE[b] ?? 'XX'; });
      process.stdout.write(`\n=== ${block.split('\n')[0]} (${lib.parsed_prompts.length})\n` + storyText({ ...lib, language_code: 'ms' } as any, answers) + '\n');
    }
  }
});
