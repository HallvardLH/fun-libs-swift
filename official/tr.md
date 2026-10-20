# Fun Libs'in Türkçe resmî hikâyeleri

Her hikâye "## Başlık" (yeni) ya da "## [id] Başlık" (o satırı günceller) ile başlar, sonra bir "tags:" satırı (uygulamadaki konular, İngilizce,
istenirse "; çocuklar için"), sonra boşlukları düzenleyicideki gibi yazılmış metin gelir: (Sıfat), (Ad 1). SQL'i
`node scripts/official-sql.mjs out.sql tr` ile oluşturun. Boşluklar oyunun bildiği kelime türleri olmalı (src/game/tr/words.ts);
src/game/__tests__/official.test.ts bunu denetler.

Yazım kuralları:
- Hâl ve çoğul eklerini boşluğa doğrudan, kesme işareti olmadan ve herhangi bir uyumla yazın: "(Yer)de", "(Yer)den", "(Yer)e", "(Hayvan)ı",
  "(Hayvan)ın", "(Hayvan)la", "(Hayvan)lar", "(Hayvan)ları". Oyun ekleri cevaba uydurur (okulda, kediye, kitabı, Ali'ye).
- Başka ek yapıştırmayın: iyelik ("(Hayvan)ım") ya da fiil ekleri olmaz.
- (Fiil) mastardır (dans etmek): tek başına ("(Fiil) istedi", "(Fiil) için") ya da "e", "ı", "ten" ekiyle ("(Fiil)e başladı", "(Fiil)ı sever",
  "(Fiil)ten korktu"). Başka fiil çekimi yok.
- Sıfat ismin önüne gelir: "(Sıfat) bir kedi", "çok (Sıfat) bir gün".
- (Ünlem) kendi ünlem işaretiyle gelir; arkasına noktalama eklemeyin. (Şarkı) tırnaklarıyla gelir.
