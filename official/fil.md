# Mga opisyal na kuwento ng Fun Libs sa Filipino

Bawat kuwento ay nagsisimula sa "## Pamagat" (bago) o "## [id] Pamagat" (ina-update ang row na iyon), sunod ang linyang "tags:" (mga tema ng
app, sa Ingles, at kung kailangan ay "; pambata"), sunod ang teksto ng kuwento na may mga patlang gaya sa editor: (Pang-uri), (Pangalan 1).
Gumawa ng SQL gamit ang `node scripts/official-sql.mjs out.sql fil`. Ang mga patlang ay dapat uri ng salitang kilala ng laro
(src/game/fil/words.ts); sinusuri ito ng test na src/game/__tests__/official.test.ts.

Mga tuntunin sa pagsulat (sinusulat ng manlalaro ang salita sa payak na anyo, at inaayos ng laro ang mga salita sa paligid nito):
- Pang-angkop: sa pagitan ng patlang na naglalarawan at ng pangngalan, isulat ang mahabang "na" na may espasyo: "(Pang-uri) na (Hayop)",
  "(Hayop) na (Pang-uri)", "(Kulay) na damit", "(Numero) na piso". Ginagawa itong -ng ng laro pagkatapos ng patinig ("malaking aso", "asong
  malaki", "tatlong piso"), -g pagkatapos ng -n ("luntiang damo"), at iniiwang "na" pagkatapos ng ibang katinig ("bilog na mata"), ng salitang
  Ingles ("cute na aso") at ng numerong digit ("100 piso"). Huwag kailanman idikit ang -ng sa patlang.
- Kapag sinulat mo mismo ang salita bago ang patlang, ikaw ang maglagay ng tamang pang-angkop: "malaking (Hayop)", "bahay na (Pang-uri)",
  "gustong (Pandiwa)".
- Ang "na" kasunod mismo ng patlang na pang-uri, kulay, damdamin, pangngalan o numero ay laging pang-angkop. Huwag maglagay ng "na" (already)
  doon; iba ang ayos ng pangungusap ("Tulog na ang (Hayop).").
- Pantukoy: "ang/ng/sa" bago ang patlang na pangngalan, lugar, lungsod, bansa o kamag-anak ("ang (Hayop)", "sa (Lugar)", "ng (Pagkain)");
  "si/ni/kay" bago ang patlang na tao: (Pangalan), (Pangalan ng lalaki), (Pangalan ng babae), (Apelyido), (Superhero), (Makasaysayang tao),
  (Sikat na tao). Inaayos ng laro ang mali at ginagawang sina/nina/kina kapag dalawang pangalan ang sagot.
- Maramihan: isulat ang "mga" bago ang patlang: "ang mga (Hayop)". Huwag gumamit ng "mga" pagkatapos ng numero.
- (Pandiwa) ay pawatas na aktor-pokus (tumalon, kumanta, maglaro). Gamitin lang ito kung saan bagay ang pawatas: "gustong (Pandiwa)",
  "ayaw (Pandiwa)", "nagsimulang (Pandiwa)", "kailangang (Pandiwa)", "marunong (Pandiwa)", "para (Pandiwa)", "bago (Pandiwa)",
  "Huwag kang (Pandiwa)!". Hindi bilang pangunahing pandiwang may aspekto ("(Pandiwa) siya kahapon", "biglang (Pandiwa)").
- (Pang-abay) ay pagkatapos ng "nang": "tumakbo siya nang (Pang-abay)".
- (Padamdam) ay may sariling "!": isulat ang “(Padamdam)” nang walang dagdag na bantas. Ang (Pelikula), (Kanta) at (Palabas sa TV) ay may
  sariling panipi.
- Huwag magdikit ng panlapi sa patlang: walang "napaka(Pang-uri)", "mag-(Isport)" o "(Pangngalan)ng". Isulat na lang "maglaro ng (Isport)".

