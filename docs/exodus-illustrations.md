# Exodus and wilderness illustrations

These nine original AI illustrations follow the [reviewed itinerary](./journey-audit.md#exodus-reading-review-21-december-2026). The style continues the [Abraham series](./abraham-illustrations.md). A broad Bronze Age setting keeps modern landmarks out of view. It does not assign a date to the Exodus. The reader distinguishes what the story describes from what geographical records and excavations can establish. The paintings cannot resolve a disputed identification.

## Visual evidence and limits

| Stop | Basis for the landscape | Interpretation |
| --- | --- | --- |
| Rameses | The [Austrian Academy of Sciences](https://www.oeaw.ac.at/en/oeai/institute/branches/cairo/excavations-projects/tell-el-dab%CA%BFa) describes Pi-Ramesse near Qantir and Tell el-Dabʿa in the eastern delta. | The buildings, channel and path are imagined. The travelers give scale and do not represent a count or a particular departure point. |
| Succoth | [Research on Wadi Tumilat](https://www.studia.quaternaria.pan.pl/pdfs/sq34-2/4_Zaremba.pdf#page=2) describes the valley leading east from the delta. [OpenBible](https://www.openbible.info/geo/ancient/aa28709/succoth-2) gives candidate sites. | A possible setting for a first camp, with livestock as in Exodus 12:38. No crossing point is implied. |
| Rephidim | [Several wadis](https://www.openbible.info/geo/ancient/a05ebb7/rephidim) have been proposed. [Exodus 17](https://www.esv.org/Exodus+17/) opens with a shortage of water. | The dry streambed sets the scene before water is provided. No rock is identified with Horeb. |
| Wilderness of Sinai | [Exodus 19:1–2](https://www.esv.org/Exodus+19/) places the camp facing the mountain. The [Saint Catherine area evaluation](https://whc.unesco.org/document/168828#page=8) describes the rugged southern Sinai terrain. | The tents, plain and skyline are interpretive. The map uses an area centered on the proposed mountain. |
| Mount Sinai | Exodus 19:18–20 describes smoke and a summons to the summit. [OpenBible](https://www.openbible.info/geo/ancient/abfba2a/mount-sinai) lists Jebel Musa among many proposals. | A closer view interprets the biblical description without identifying a peak or proposing a geological explanation. |
| Kadesh | The [Israel Antiquities Authority report](https://publications.iaa.org.il/iaareports/43/) places Tell el-Qudeirat in an oasis in northern Sinai. | The plants evoke an oasis. Its appearance at the time, the campsite and Miriam’s burial place are unknown. |
| Pisgah | The [Jordan Tourism Board’s description of Mount Nebo](https://international.visitjordan.com/Brochures/Biblical%20Brochure-English%20for%20Web.pdf#page=10) includes the Jordan Valley and the Dead Sea. | A westward view puts the sea to the left. The shoreline, course of the river and viewpoint are approximate. |
| Gilgal | [Joshua 4:19–24](https://www.esv.org/Joshua+4/) places the memorial east of Jericho. [OpenBible](https://www.openbible.info/geo/ancient/ab94aea/gilgal-1) lists several candidates. | The tents suggest a lowland camp. The text gives the number of stones but leaves their arrangement open, so the painting omits the monument. |
| Jericho | [UNESCO’s description of Tell es-Sultan](https://whc.unesco.org/en/list/1687) identifies the settlement mound and adjacent spring. | The orchards and roofs are conjectural. The scene avoids assigning a particular excavation layer or wall design to Joshua 6. |

## Generation prompts

The built-in image generator received this shared direction plus one scene description at a time. No source artwork was supplied. The selected files were encoded with `cwebp -q 72 -m 6 -resize 1080 360` and reviewed at banner size. Each [WebP file](../src/assets/exodus) has a corresponding [bilingual source note](../src/data/place-illustrations.js).

Use case: historical-scene. Single very wide panoramic banner, 3:1 aspect ratio, full bleed edge to edge. A beautifully observed naturalistic hand-painted watercolor and gouache plate for a scholarly biblical landscape atlas. Subtle fine drybrush and delicate warm umber drawn details, luminous slanting early morning light, transparent dusty blues and restrained olive greens, ochre earth and cool violet shadows. Atmospheric depth, crisp near forms and soft far hills. No frame or margins. Entire subject must read in the central horizontal band at small size. Ancient Near East, broadly Bronze Age, evocative geography rather than literal reconstruction. No text or symbols, no modern features, no camels, no roads except footpaths, no monuments or religious iconography, no portraits.

### [rameses.webp](../src/assets/exodus/rameses.webp)

Outskirts of Rameses on the very flat eastern Nile Delta in ancient Egypt. View from a dry, gently raised bank, a diagonal blue arm of the river lined by reeds at RIGHT leads to a close cluster of low flat-roofed ochre mudbrick storehouses, some taller enclosure walls with a single simple rectangular timber doorway on left. Groups of date palms edge the settlement. A small distant line of sheep and tiny travelers on foot leaving along an unpaved path in middle distance. No mountains, no pyramids, no statues, no temples, no modern irrigation or vehicles.

### [succoth.webp](../src/assets/exodus/succoth.webp)

A temporary stop on the eastern fringe of Egypt, inspired by Wadi Tumilat. Wide low sandy corridor through a straw-colored plain, tapering patches of green marsh grass and a few clumps of reeds give way to pale desert. Tiny distant groups of low, dark woven shelters on a dry rise in the right middle distance and a mixed flock of sheep and goats in the left middle distance. Big luminous sky, distant level horizon, small acacias. No buildings, no palms, no monuments, no river, no high peaks, no large dunes.

### [rephidim.webp](../src/assets/exodus/rephidim.webp)

Rephidim before water was found. Strong intimate perspective looking along a completely dry winding stony wadi, between steep craggy rose-brown granite outcrops in the arid southern Sinai. Weathered granite boulders and pale dry gravel form the bed in the near left foreground, small sparse desert shrubs, a glimpse of blue distant mountains through the gap on the right. Midmorning raking side light. No water at all, no oasis, no habitation, no paths, no people, no split rock or marker.

### [wilderness.webp](../src/assets/exodus/wilderness.webp)

The camp facing the mountain, wilderness of Sinai. Broad level pale gravel plain with scattered groups of low dark brown and sand-colored woven tents stretching into the middle distance. The far side of the open valley is enclosed by a majestic wide rugged reddish granite mountain massif with multiple blunt broken rocky summits, rising across the center under soft pale blue sky. A few faint footpaths. Distant sense of scale, tranquil light. No stone buildings, no large central tent, no fences, no trees, no water, no smoke, no fire.

### [sinai.webp](../src/assets/exodus/sinai.webp)

Mount Sinai in Exodus 19. A close upward view from below of a great rugged red granite mountain massif, with broken craggy blunt summits, overlapping dark angular buttresses and rose-lit rock faces. Dense slate gray clouds and curling gray smoke envelop the top third of the mountain, partly concealing the summit. Theological narrative seen from below, soft amber light filtered through cloud. Show no deity or people. No conical volcano, no lava, no eruption plume, no flames, no paths or buildings, no tents. The mountain itself dominates the full composition.

### [kadesh.webp](../src/assets/exodus/kadesh.webp)

A small northern Sinai oasis inspired by the surroundings of Ain el Qudeirat. The intimate view is across a pale stony dry valley with layered low buff limestone escarpments, a narrow ribbon of tamarisks, green reeds and a few slender date palms hugging the low ground in the middle distance, fading into chalky dry hills. A few scrub tufts among white limestone gravel. No visible open water, no tropical pool, no buildings, no tents, no graves, no carved or split rock, no humans.

### [pisgah.webp](../src/assets/exodus/pisgah.webp)

The wide view west from a high rocky lookout in Moab near Mount Nebo. Looking down past a small foreground ledge of rough pale limestone across folding arid foothills to the deep Jordan Rift Valley far below. At the LEFT edge in the distance the northern end of the blue Dead Sea, and to its RIGHT the broad flat valley with a narrow meandering ribbon of dark green river vegetation running down to the sea. Far across, the long blue-violet escarpment of the Judean hills runs along the horizon. Vast distance, luminous atmospheric haze. No people, markers, monuments, buildings, snow, islands or ships.

### [gilgal.webp](../src/assets/exodus/gilgal.webp)

Camp on the plains east of Jericho, after crossing the Jordan. Camera almost at ground level in an open low flat valley of golden spring grasses and patches of green. A few small groups of low dark woven tents supported by poles in the right middle distance. Faint line of palms seen far across the plain to the west under the dry, pale ochre, steep, bare Judean hills. A winding dirt footpath among grasses. No stone monument or piles of stones, no megaliths, no ruins, no buildings or roads, no city walls, no river in this view. Focus on the lowland camp.

### [jericho.webp](../src/assets/exodus/jericho.webp)

Ancient Jericho oasis around Tell es-Sultan, seen from the lower eastern side. A small clear stream of spring water glimmers among reeds and stones in near foreground below date palms framing the left edge. Dense green palm groves and fruit trees growing around the foot of a broad low oval earthen settlement mound with a few almost hidden mudbrick roofs peeking out in middle distance. Behind rise the stark buff deeply eroded Judean desert hills. Dramatic contrast of green and arid land. No reconstruction of walls, no towers, no gates or battlements, no ruins, no march or fighting.
