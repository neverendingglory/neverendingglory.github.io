# Japanese Pattern Encyclopaedia — Sources & Provenance

This document records the museum, national library, and historical design references behind the offline **Japanese Pattern Encyclopaedia** (`PATTERN_ENCYCLOPAEDIA40` in `js/pattern-names.js`, rendered by `renderPatternEncyclopaediaPanel40` in `js/workshop.js`).

## Provenance Categories

Haku Press Studio strictly separates historical Japanese motifs from 19th-century ornament-plate adaptations, original studio graphics, and modern Western comic effects:

1. **Historical Japanese Motifs (`historical-jp`, 18 entries):**
   Documented Japanese *wagara*, *yūsoku* court textile patterns, Edo *komon* / *kasuri* weaves, and continental East Asian patterns adopted into Japanese architecture, lacquerware, and textiles before the modern era:
   - **Essential 7:** `asanoha` (麻の葉), `seigaiha` (青海波), `shippo` (七宝繋ぎ), `kikko` (毘沙門亀甲), `ichimatsu` (市松), `sayagata` (紗綾形), `yagasuri` (矢絣).
   - **Additional 11:** `raimon` (雷紋 — ancient Chinese bronze *leiwen* adopted in Japan), `tatewaku` (立涌), `hanabishi` (花菱), `uroko` (鱗), `kagome` (籠目), `ajiro` (網代), `karakusa` (唐草), `koiji` (格子), `kumo` (雲), `yoroke` (よろけ縞 — card ground), `blotted47` (霞 — card ground).
2. **19th-Century Ornament-Plate Adaptations (`ornament-plate`, 2 entries):**
   `kakutsunagi` (角繋ぎ) and `meiji` (明治雲) — geometric borders adapted from Edo architectural latticework, Meiji export craft, and 19th-century Western-published ornament compendia (including Thomas W. Cutler's 1880 folio). No invented ancient talismanic folklore is attributed to these entries.
3. **Original Haku Press Studio Motifs (`haku-original`, 10 entries):**
   `eye20`, `teeth20`, `bone20`, `web20`, `ooze20`, `fire20`, `tentacle20`, `bolt20`, `skull20`, `bat20` — modern Shōwa kaiju, yōkai-manga, and indie sofubi vector motifs created specifically for Haku Press Studio. They are explicitly labeled as original studio designs rather than ancient *wagara*.
4. **Modern Comic / Graphic Centre Fills (outside *wagara*):**
   `rays`, `speedlines`, `halftone`, `rings`, and `stripes` in `sCenterFillPattern` are modern graphic/comic screen effects and are never presented as traditional Japanese patterns.

## Primary Institutional & Scholarly References

- **Tokyo National Museum & National Institutes for Cultural Heritage — e-Museum (e国宝 / ColBase):**
  Historical textile, lacquerware, armour, and architectural examples for *asanoha* (Heian *kirikane* statuary & Edo *kosode*), *seigaiha* (*gagaku* court robes & lacquer), *kikkō*, *ichimatsu* (*ishidatami*), *raimon*, *uroko* (Noh *Dōjōji* costumes), *kagome*, *karakusa* (Nara roof tiles & metalwork), *kumo* (*zuiun*), and *kasumi* (*yamato-e* screens and handscrolls).
  https://colbase.nich.go.jp/ · https://emuseum.nich.go.jp/
- **Kyoto National Museum — Textile & Costume Collections (*Yūsoku* & *Kosode*):**
  Documentation of aristocratic *yūsoku* motifs (*shippō-tsunagi*, *tatewaku*, *hanabishi*, *kikkō*), Ming-imported *saya* silk damask (*sayagata*), *yagasuri*, *ajiro*, *kōshi*, and *yoroke-jima* summer textiles.
  https://www.kyohaku.go.jp/
- **National Diet Library of Japan — Digital Collections (国立国会図書館デジタルコレクション):**
  Edo and Meiji pattern books (*hinagata-bon*), kabuki costume records documenting Sanogawa Ichimatsu I (1741) and *yagasuri* bridal/Meiji *hakama* conventions, and *Edo komon* pattern compendia.
  https://dl.ndl.go.jp/
- **The Metropolitan Museum of Art — Department of Asian Art (Japanese Textiles & Decorative Arts):**
  Catalogued Japanese textiles and lacquers illustrating Silk Road transmission of *seigaiha*, *karakusa*, and *hanabishi*, Ming/Edo *sayagata* silk grounds, and *asanoha* / *kumo* / *kasumi* design conventions.
  https://www.metmuseum.org/art/collection
- **Victoria and Albert Museum — Japanese Textile, Kimono & Design Collections:**
  Documented Edo and Meiji kimono, stencil-dyed textiles (*katazome*), *ichimatsu*, *yagasuri*, *shippō*, *karakusa*, and Meiji-period export border designs.
  https://collections.vam.ac.uk/
- **Cutler, Thomas W. (1880). *A Grammar of Japanese Ornament and Design*. London: B. T. Batsford (Public Domain):**
  19th-century architectural and ornamental plate folio serving as the historical source for Haku Press Studio's geometric border grids, including `raimon`, `kikko`, `sayagata`, `kakutsunagi`, `meiji`, and `ajiro` border constructions.

## Editorial Policy on Symbolism

Traditional meanings (such as *asanoha* for children's healthy growth, *seigaiha* for peaceful longevity, *shippō* for harmony and lasting bonds, *kikkō* for longevity, *sayagata* for unbroken continuity, *ichimatsu* for expanding prosperity, *yagasuri* for unreturning arrows/marriage, *uroko* for protective renewal, and *kagome* for warding off misfortune) are included only where attested in Japanese textile and museum scholarship. For purely geometric, seasonal, or modern Haku Press motifs, the encyclopaedia states explicitly that no ancient symbolic meaning is claimed.
