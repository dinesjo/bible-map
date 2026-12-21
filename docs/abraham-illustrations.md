# Landscapes for Abraham’s migration

These eight original AI illustrations help readers follow changes in terrain in Genesis 11–21. A broad Bronze Age setting guides the artwork. It does not date Abraham, establish his route or identify a campsite. A site identification, a biblical description and an artistic choice answer different questions. OpenBible’s score applies only to the mapped identification.

## Visual evidence and limits

| Stop | Basis for the scene | Where the interpretation begins |
| --- | --- | --- |
| Ur | [The Suburbs of the Early Mesopotamian City of Ur](https://www.journals.uchicago.edu/doi/full/10.1086/725907) describes harbor traces and a possible canal at Tell al-Muqayyar. | [The identification of Abram’s Ur is debated](https://library.biblicalarchaeology.org/article/where-was-abrahams-ur-the-case-for-the-babylonian-city/). The waterway, skiff and buildings compose a possible view on the southern plain. |
| Haran | [ArchAtlas on the upper Balikh](https://www.archatlas.org/journal/asherratt/tellspotting/balikh/) describes the fertile plain around Harran. | The mound, houses, grain and sheep suggest a rural approach. They do not establish the size or layout of the town. |
| Shechem | [The UNESCO tentative list entry for Tell Balata](https://whc.unesco.org/en/tentativelists/6949/) locates it in the valley between Gerizim and Ebal. | A tree recalls Moreh in [Genesis 12:6](https://ebible.org/swef/GEN12.htm). Its position and species are uncertain. |
| Bethel | [Genesis 12:8](https://www.esv.org/Genesis+12/) describes the hill country east of Bethel. [The site discussion for Ai](https://biblical-archaeology.org/en/locations/ai/) places one candidate on its eastern edge. | The ridge, fabric, poles and tent shape illustrate a possible camp. |
| Egypt | [The Met’s model of a rowing boat](https://www.metmuseum.org/art/collection/search/544214) provides a Middle Kingdom comparison for river transport. | The boat is freely interpreted. [Genesis 12](https://ebible.org/swef/GEN12.htm) gives no destination within Egypt. The rowers represent ordinary river traffic. |
| Hebron | [Genesis 13:18 in ESV](https://www.esv.org/Genesis+13/) and [SFB15](https://ebible.org/swef/GEN13.htm) associate Abram’s camp with trees at Mamre. | Translations differ over the trees and the number of tents. Broadleaf trees and two tents convey shelter without identifying any surviving tree or shrine. |
| Gerar | [Tel Haror lies downstream from Tel Sera on Wadi Gerar](https://whitelevy.fas.harvard.edu/people/eliezer-oren). [Yeshivat Har Etzion compares candidate mounds](https://www.etzion.org.il/en/tanakh/studies-tanakh/core-studies-tanakh/toldot-gerar), as does [OpenBible](https://www.openbible.info/geo/ancient/a3f5814/gerar). | The dry season, course of the stream and outline of the mound are interpretive. The image avoids reconstructing the town. |
| Beersheba | The [park guide](https://static-en.parks.org.il/wp-content/uploads/2017/08/brochureEn-1-1.pdf) describes the wide plain. [Genesis 21](https://ebible.org/swef/GEN21.htm) mentions a well and a tamarisk. | The pairing, stone rim and jar are artistic choices. The scene does not identify a particular excavated well. |

## Generation prompts

The built-in image generator received the shared direction followed by one scene description per image. All eight were reviewed at banner size and encoded as 1080 × 360 WebP files in [src/assets/abraham](../src/assets/abraham) with `cwebp -q 72 -m 6 -resize 1080 360`. The sources above informed the text prompts. No source artwork was used as image input.

Use case: historical-scene. Single very wide panoramic banner, 3:1 aspect ratio, full bleed edge to edge. A beautifully observed naturalistic hand-painted watercolor and gouache plate for a scholarly biblical landscape atlas. Subtle fine drybrush and delicate warm umber drawn details, luminous slanting early morning light, transparent dusty blues and restrained olive greens, ochre earth and cool violet shadows. Atmospheric depth, crisp near forms and soft far hills. No frame or margins. Entire subject must read in the central horizontal band at small size. Ancient Near East, broadly Bronze Age, evocative geography rather than literal reconstruction. No text or symbols, no modern features, no camels, no roads except footpaths, no monuments or religious iconography, no portraits.

### [ur.webp](../src/assets/abraham/ur.webp)

Outskirts of southern Mesopotamian Ur. Look over a bend of a quiet blue-green canal edged with reeds toward closely packed low rectangular flat-roofed earth-colored mudbrick houses and small groups of date palms in the middle distance. A narrow empty wooden skiff against the near bank. Absolutely flat alluvial plain to the horizon, distant dusty haze. No mountains, no temple, no ziggurat.

### [haran.webp](../src/assets/abraham/haran.webp)

The open cultivated Harran plain of Upper Mesopotamia, seen across dry golden grain, a curving beaten earth track leads towards a modest low settlement mound on the left third of the picture with a cluster of small rectangular flat-roofed clay houses. Low blue distant uplands at the far horizon. A small group of grazing sheep in middle distance. Big open skies with wisps of cloud. No palms, no domes, no beehive houses, no towers or walls.

### [shechem.webp](../src/assets/abraham/shechem.webp)

Shechem, looking west into the fertile valley pass with the two broad, rounded, stony limestone mountain shoulders Gerizim on the left and Ebal on the right, a low gap at center, irregular green and ochre cultivated fields on the valley floor. A single spreading broadleaf tree on the right in middle foreground, sunlit along its edges. No alpine peaks or cliffs, no buildings, no altar.

### [bethel.webp](../src/assets/abraham/bethel.webp)

High on an exposed rocky ridge east of Bethel in the central hill country of Canaan. A single small low elongated dark brown woven wool shelter with a gently sagging roof supported by simple poles and guy ropes on a flat ledge in the left middle distance. A footpath winds past pale broken limestone and sparse low aromatic scrub. Layered undulating bare ridges receding to the blue eastern haze. No towns, no trees, no other tents, no altar.

### [egypt.webp](../src/assets/abraham/egypt.webp)

View at water level on the broad tranquil Nile in ancient Egypt. Lush papyrus and reeds near left, one small narrow wooden Egyptian riverboat with gently upturned ends and oars and a few very tiny indistinct seated rowers midstream, no mast or sail. Date palms and strips of green fields along a low far bank, hazy desert beyond. Bright rippling blue reflections. No pyramids, no cities, no temples.

### [hebron.webp](../src/assets/abraham/hebron.webp)

In the shelter of a grove of several venerable spreading Mediterranean broadleaf trees in the hill country near Hebron. Framing trunks in the foreground, dappled sun and shade fall over warm dry grass, scattered limestone rocks and two small low dark woven cloth tents with simple pole supports glimpsed through the trees in middle distance. Glimpses of rolling hills beyond. No town, no ruins, no shrines.

### [gerar.webp](../src/assets/abraham/gerar.webp)

Western Negev at Wadi Gerar. A winding, mostly dry, shallow seasonal streambed with softly eroded buff earth banks, little pockets of green reeds and low bushes tracing a graceful S bend into distance. Beyond on the far bank a low broad earth settlement mound like Tel Haror rises slightly above rolling golden grassland. Tiny flock of sheep far off. No mountains, no built structures, no visible houses, no sand dunes.

### [beersheba.webp](../src/assets/abraham/beersheba.webp)

Wide, flat, dry loess plain in the Beersheba valley of the northern Negev, sparse tawny grasses and very distant low hills. In the near middle ground one young airy green tamarisk tree with feathery foliage beside a very simple well opening flush with the ground, a low irregular ring of coarse uncut stones only one course high, a plain terracotta water jar beside it. No modern masonry, no roof, no pulley, no other structures or trees, no dunes.
