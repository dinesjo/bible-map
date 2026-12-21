# Bible Map journey audit

Reviewed 20 December 2026 against app revision `20a38eb` and the [pinned OpenBible snapshot](https://github.com/openbibleinfo/Bible-Geocoding-Data/tree/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f). The initial review below records the ten original guides, their 50 stops (33 ancient IDs) and the Nile example. “Current” refers to that revision. See the [follow-up](#follow-up-on-the-expanded-guides) for the changes and 22 additional coordinate comparisons.

## Initial findings

**Fix the story order first.** Egypt comes too late in Abraham’s guide. Caesarea comes too late for the early Paul narrative. Several other guides join different people, books or journeys. These can work well as themed collections. The [guide](../src/components/reader.tsx) and [legend](../src/app.js) already explain that the dashed lines are schematic. They leave open a more basic question. Did anyone make this particular trip?

**Keep the source coordinates for now.** Of 26 journey records typed as settlements (including Ur), 22 lie within 1 km of their [Kärnbibeln Atlas](https://www.karnbibeln.se/atlas/) counterparts. The four larger differences merit individual review below. Agreement can reflect shared sources. It cannot establish where an episode happened. A 1 km difference is a convenient review trigger for towns, never a pass mark for accuracy.

## Why the Nile looks misplaced

[OpenBible’s Nile](https://www.openbible.info/geo/modern/m91acfa/nile-river) explicitly uses a river mouth at **31.465300, 30.366700**. The app preserves that point. [Kärnbibeln’s record 993](https://www.karnbibeln.se/bibel-plats/?pi=993) uses **30.092632, 31.230988** near Cairo, about 174 km away, and its [atlas](https://www.karnbibeln.se/atlas/) associates the entry with a separate river path. Neither pin identifies where Moses was found. [Exodus 2:3–5](https://www.esv.org/Exodus+2/) describes a riverbank without locating it to modern coordinate precision. Even the delta channels have changed over time ([Kelsey Museum, Ancient Egypt](https://lsa.umich.edu/content/dam/kelsey-assets/kelsey-documents/education/teacher-resource-guides/EDU_curriculum_AEgypt_webready.pdf#page=8)).

**After adding the river layer.** The [pinned course](../public/data/shapes/gbd7010.json) uses [OpenStreetMap relation 50793](https://www.openstreetmap.org/relation/50793), version 133, via OpenBible. The Cairo coordinate falls about 17 m from its nearest line segment. The mouth marker falls about 830 m from the line’s northern endpoint at 31.458954, 30.371279. These are approximate distances to the supplied geometry, calculated by projecting each segment into local kilometres at the comparison latitude. They do not measure error in either source. Both source features are preserved separately. The initial view covers the Egyptian stretch and the full mapped line runs from Khartoum to the Rosetta branch.

The app’s score of 1000 concerns which river the name identifies. The 100 m precision field describes its modern reference point. Neither measures confidence in the site of a biblical episode.

- Keep the source pin and expose the existing precision note in the overview. Suggested English text is “The marker shows one mouth of the Nile. The passage does not specify an exact spot.” Use the second sentence only in an appropriate passage context. Swedish equivalent for the general label is “Markören visar en av Nilens mynningar.”
- For general reading, frame the lower Nile and delta. Keep a separate action to zoom to the source point. For an event, use the smallest area the text and historical evidence support. A modern river line, if added later, needs its own attribution and date.
- In the pinned data, 294 records use a representative point and 104 use an area center. Only 14 of the 26 records with modern precision “mouth of river” resolve as rivers. Check the feature type and marker role together before applying that wording broadly.

## What to change in each guide

At the reviewed revision the English and Swedish guides specified selected places without per-stop passages. The citations below give a reason for each current stop in **current display order**. They are editorial evidence identified during this audit. See the [ESV](https://www.esv.org/) and [Svenska Folkbibeln 2015](https://ebible.org/find/details.php?id=swef). Suggested additions already exist in the snapshot. Their sites need the same review before publication.

### 1. Abraham’s migration

**Current:** Ur and Haran (Gen 11:31), Shechem (12:6), Bethel (12:8), Hebron (13:18), Beersheba (21:31–33), Egypt (12:10).

**Correct the order.** For an introductory guide, follow [Genesis 11](https://www.esv.org/Genesis+11/), [12](https://www.esv.org/Genesis+12/) and [13](https://www.esv.org/Genesis+13/). Start with Terah’s household leaving Ur. Continue through Haran, Shechem, the country between Bethel and Ai, the Negeb and Egypt. Show the return through the Negeb to the earlier camp, then Mamre near Hebron. Bethel orients the reader to a camp east of town. Egypt supplies no specific city here.

If the guide extends to [Genesis 20](https://www.esv.org/Genesis+20/) and [21](https://www.esv.org/Genesis+21/), add Gerar (20:1) before Beersheba. Keep the patriarchal Beersheba ID. The Negeb and Beersheba share a pin, so use the region as context. SFB15 describes southward movement in 12:9 and explicitly names Negev in 13:1–3. The southern Ur site matches both comparison atlases in the table, but [Bible Mapper argues for a northern origin](https://biblemapper.com/blog/index.php/2021/04/05/the-world-of-the-patriarchs/). Name that disagreement.

### 2. Exodus and wilderness

**Current:** Egypt (Ex 12:41), Mount Sinai (19:20), Wilderness of Sinai (19:1–2), Pisgah (Deut 34:1), Jericho (Josh 6:1).

**Separate the phases.** [Numbers 33](https://www.esv.org/Numbers+33/) supplies a much longer list. For highlights, consider Rameses and Succoth (33:5), Rephidim and the wilderness (33:14–15), then the ascent in [Exodus 19](https://www.esv.org/Exodus+19/), then Kadesh (Num 33:36). The camp and mountain share one coordinate because the former is modeled as an area around Jebel Musa. The text places the camp opposite the mountain. Group them as one episode, with the camp first. Show [alternative Sinai proposals](https://biblemapper.com/blog/index.php/2022/01/17/proposed-locations-for-mount-sinai/).

End Moses’ story at [Pisgah](https://www.esv.org/Deuteronomy+34/). If keeping Jericho, explicitly switch to Joshua and the people, with Gilgal ([Joshua 4:19](https://www.esv.org/Joshua+4/)) before [Jericho](https://www.esv.org/Joshua+6/). In Swedish the present description stops at Moses’ view.

### 3. The divided kingdom

**Current:** Bethlehem and Hebron ([2 Chr 11:6,10](https://www.esv.org/verses/2%2BChronicles%2B11%3A5%E2%80%9312/)), Jerusalem and Bethel (1 Kgs 12:21,29), Samaria (16:24), Carmel (18:20), Damascus (2 Kgs 8:7).

**Keep as a collection.** Bethlehem and Hebron are defensible through Rehoboam’s fortifications. The general place introductions focus on other periods. Add Shechem for the division and Dan as Bethel’s counterpart ([1 Kings 12:1,25,29](https://www.esv.org/1+Kings+12/)). Tirzah (15:33) explains the earlier capital before Samaria. Identify Damascus as the setting of Elisha’s visit to Aram. Omit the connecting line. The English subtitle currently skips Hebron.

### 4. Exile and empires

**Current:** Jerusalem and Babylon ([2 Kgs 24:15](https://www.esv.org/2+Kings+24/)), Susa ([Est 1:2](https://www.esv.org/Esther+1/), [Neh 1:1](https://www.esv.org/Nehemiah+1/)).

**Break the line at Babylon.** Deportation to Babylon and later Persian court narratives are distinct. Susa is a new setting. The Swedish wording suggests onward travel. Consider a separate scene at the Chebar for the experience of exiles ([Ezek 1:1–3](https://www.esv.org/Ezekiel+1/)). Treat the waterway as an area of interest.

### 5. Jesus in Galilee

**Current:** Nazareth (Luke 4:16), Cana and Capernaum (John 2:1,12), Galilee (Matt 4:23), Bethany and Jerusalem (John 11:1,18 and 12:1,12).

**Make this a Galilean collection.** Both descriptions disclose the southern extension. It duplicates the next guide and the sequence combines Gospel accounts. Use Galilee as the map extent. Keep Nazareth, Cana and Capernaum. Add Nain (Luke 7:11) and Gennesaret (Mark 6:53, a landing area). Consider Bethsaida (Mark 8:22, `a9fc13a`) with an uncertainty note. Keep Judean Bethany and Jerusalem in the next guide.

Give readers short sequences where one Gospel supplies them. [Matthew 4:13](https://www.esv.org/Matthew+4/) links Nazareth to Capernaum. [John 2:1–13](https://www.esv.org/John+2/) links Cana to Capernaum and then Jerusalem. [Luke 7:1–17](https://www.esv.org/verses/Luke%2B7%3A1%E2%80%9317/) places the Nain episode after Capernaum. Joining those excerpts into one continuous trip would add chronology the texts do not provide. Compare [Bible Mapper’s Galilee map](https://biblemapper.com/blog/index.php/2020/01/31/sea-of-galilee/).

### 6. Toward Jerusalem

**Current:** Capernaum and Galilee (Mark 9:33,30), Jericho (10:46), Bethany and Jerusalem (11:1,11).

**Follow Mark explicitly.** [Mark 9:30–33](https://www.esv.org/Mark+9/) describes travel through Galilee before arriving at Capernaum. Use it as regional context. [Mark 10–11](https://www.esv.org/Mark%2B10%3A46/) gives Judea and beyond the Jordan, Jericho, the approach near Bethphage and Bethany at the Mount of Olives, then Jerusalem. Distinguish proximity from entry. Mark 11:11 describes going back out to Bethany after entering Jerusalem. Keep the Gospel Jericho and the Bethany near Jerusalem.

### 7. Peter and the coast

**Current:** Jerusalem (Acts 8:25), Joppa (9:36–43), Caesarea (10:24).

**Add Lydda.** The most tightly supported sequence is Lydda → Joppa → Caesarea → Jerusalem ([Acts 9:32–43](https://www.esv.org/Acts%2B9%3A43/), [10:23–24](https://www.esv.org/Acts+10/), [11:2](https://www.esv.org/Acts+11/)). Jerusalem in 8:25 is earlier context. Acts 9:32 opens with Peter already traveling. The place is indexed as [Lod](https://www.openbible.info/geo/ancient/a2c5cc7/lod) (`a2c5cc7`). Use “Lydda (Lod)” in this guide in both languages. In Swedish, make explicit that Peter meets Cornelius in Caesarea.

### 8. Gospel along the coast

**Current:** Gaza (Acts 8:26), Joppa (9:43), Caesarea (8:40 or 10:24), Tyre (21:3), Antioch (11:19).

**Keep as a collection or split by traveler.** [Acts 8:26–40](https://www.esv.org/Acts+8/) places Philip on the road toward Gaza. It does not say he entered the city or locate the baptism exactly. Then he appears in Azotus (SFB15 Ashdod, `a30c937`) and reaches Caesarea. Joppa belongs to Peter’s story. Compare [Bible Mapper’s Philip and Peter map](https://biblemapper.com/blog/index.php/2020/11/07/the-ministries-of-philip-and-peter/). Antioch is an inland destination in Acts 11. For Paul’s southbound journey use Tyre → Ptolemais → Caesarea ([Acts 21:3–8](https://www.esv.org/Acts+21/)).

### 9. Paul in the Levant

**Current:** Damascus (Acts 9:3,8), Jerusalem (9:26), Tarsus (9:30), Antioch (11:26), Caesarea (9:30 or a later visit in 18:22).

**For the early years, use Damascus → Jerusalem → Caesarea → Tarsus → Syrian Antioch.** [Acts 9:26–30](https://www.esv.org/verses/Acts%209%3A26%E2%80%9330/) explicitly puts Caesarea before Tarsus. [Acts 11:25–26](https://www.esv.org/verses/Acts%2B11%3A25%E2%80%9326/) describes Barnabas fetching Saul. Update the Swedish ending. Distinguish the experience on approach to Damascus from his subsequent entry. This is a selection from Acts. A full account would have to address Arabia and the return to Damascus in [Galatians 1:17–18](https://www.esv.org/Galatians+1/).

### 10. Toward the Aegean

**Current:** Syrian Antioch, Cyprus and Perga (Acts 13:1,4,13), Ephesus (18:19).

**Separate the journeys.** For the opening of the first mission, use Syrian Antioch → Seleucia → Salamis → Paphos → Perga → Pisidian Antioch ([Acts 13:1–14](https://www.esv.org/verses/Acts%2B13%3A1%E2%80%9325/)). Use Cyprus as island context. Preserve the two Antioch IDs, `ae41ab4` and `a6c704a`. [Bible Mapper](https://biblemapper.com/blog/index.php/2022/03/28/pauls-travels-in-southern-galatia/) illustrates the uncertainty of the inland road.

For the full mission include Iconium, Lystra, Derbe and the return via earlier stops, Attalia and Syrian Antioch ([Acts 13:51–14:27](https://www.esv.org/Acts+14/)). Ephesus belongs to a later episode involving Cenchreae ([Acts 18:18–19](https://www.esv.org/Acts%2B18%3A2%E2%80%933%3BActs%2B18%3A18%E2%80%9319/)). If retaining the current selection, describe it as highlights across missions and remove the Perga–Ephesus connection.

## Coordinate review

Each row gives the app pin in latitude, longitude order and the **distance in km** to each comparison pin. Links identify the exact matched records. K refers to [Kärnbibeln Atlas](https://www.karnbibeln.se/atlas/) place IDs. P refers to the [Pleiades gazetteer](https://pleiades.stoa.org/downloads), © Pleiades contributors, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The app coordinates are derived from [OpenBible.info](https://github.com/openbibleinfo/Bible-Geocoding-Data) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Distances are my calculations, rounded to 0.01 km for comparison only.

I matched by identity and period, then calculated great-circle separation using the haversine formula and a 6,371 km spherical radius. The comparison used the 20 December atlas page and the 18 December 2026 [Pleiades GIS export](https://atlantides.org/downloads/pleiades/gis/) (`places.csv`, representative coordinates). The linked datasets can change. A dash means no like-for-like precise Pleiades point was used. Even a precise point can represent a large feature. The Sinai region and the Nebo summit area are contextual matches. Kärnbibeln also lists other Sinai proposals. Distances between regional markers are included to illustrate different map choices.

| Place and OpenBible ID | App lat, lon | K km | P km | Reading |
|---|---|---:|---:|---|
| [Ur 1](https://www.openbible.info/geo/ancient/a6cf75c/ur-1) `a6cf75c` | 30.962222, 46.104444 | [0.05](https://www.karnbibeln.se/bibel-plats/?pi=1287) | [0.14](https://pleiades.stoa.org/places/912985) | Southern Ur candidate. Origin disputed. |
| [Haran](https://www.openbible.info/geo/ancient/a6d9af3/haran) `a6d9af3` | 36.864444, 39.032778 | [0.08](https://www.karnbibeln.se/bibel-plats/?pi=626) | [0.20](https://pleiades.stoa.org/places/658427) | Harran. |
| [Shechem](https://www.openbible.info/geo/ancient/adf74d4/shechem) `adf74d4` | 32.213611, 35.281944 | [0.10](https://www.karnbibeln.se/bibel-plats/?pi=1167) | [0.02](https://pleiades.stoa.org/places/678403) | Tell Balatah. Distinguish from nearby Sychar. |
| [Bethel 1](https://www.openbible.info/geo/ancient/a64f355/bethel-1) `a64f355` | 31.922778, 35.241389 | [0.01](https://www.karnbibeln.se/bibel-plats/?pi=301) | [0.68](https://pleiades.stoa.org/places/260940008) | Beitin candidate. Camp east of town. |
| [Hebron](https://www.openbible.info/geo/ancient/a85151a/hebron) `a85151a` | 31.525087, 35.102220 | [0.17](https://www.karnbibeln.se/bibel-plats/?pi=650) | [0.03](https://pleiades.stoa.org/places/687915) | Tel Rumeida. Mamre is a vicinity reference. |
| [Beersheba 2](https://www.openbible.info/geo/ancient/a075d61/beersheba-2) `a075d61` | 31.244722, 34.840833 | [0.05](https://www.karnbibeln.se/bibel-plats/?pi=269) | [0.05](https://pleiades.stoa.org/places/687846) | Tel Beer Sheva candidate. See below. |
| [Egypt](https://www.openbible.info/geo/ancient/af301ca/egypt) `af301ca` | 30.129444, 31.307500 | [269.39](https://www.karnbibeln.se/bibel-plats/?pi=461) | — | Ain Shams as country marker only. |
| [Mount Sinai](https://www.openbible.info/geo/ancient/abfba2a/mount-sinai) `abfba2a` | 28.539722, 33.973333 | [0.04](https://www.karnbibeln.se/bibel-plats/?pi=953) | — | Traditional Jebel Musa match only. |
| [Wilderness of Sinai](https://www.openbible.info/geo/ancient/ae50cf1/wilderness-of-sinai) `ae50cf1` | 28.539722, 33.973333 | [2.56](https://www.karnbibeln.se/bibel-plats/?pi=1196) | — | 50 km modeled radius around the same mountain. |
| [Pisgah](https://www.openbible.info/geo/ancient/afd9259/pisgah) `afd9259` | 31.767778, 35.725556 | [0.64](https://www.karnbibeln.se/bibel-plats/?pi=1048) | [0.06](https://pleiades.stoa.org/places/563265622) | Nebo vicinity. Exact lookout uncertain. |
| [Jericho 1](https://www.openbible.info/geo/ancient/a231f80/jericho-1) `a231f80` | 31.871719, 35.444564 | [0.14](https://www.karnbibeln.se/bibel-plats/?pi=733) | [0.09](https://pleiades.stoa.org/places/687917) | Tell es-Sultan. Keep the two eras distinct. |
| [Bethlehem 1](https://www.openbible.info/geo/ancient/a112427/bethlehem-1) `a112427` | 31.704306, 35.207639 | [0.27](https://www.karnbibeln.se/bibel-plats/?pi=317) | [0.52](https://pleiades.stoa.org/places/687856) | Judean Bethlehem. |
| [Jerusalem](https://www.openbible.info/geo/ancient/a15257a/jerusalem) `a15257a` | 31.776667, 35.234167 | [0.26](https://www.karnbibeln.se/bibel-plats/?pi=735) | [0.10](https://pleiades.stoa.org/places/687928) | City reference across multiple eras. |
| [Samaria 1](https://www.openbible.info/geo/ancient/a041bb3/samaria-1) `a041bb3` | 32.276111, 35.195000 | [0.54](https://www.karnbibeln.se/bibel-plats/?pi=1120) | [0.46](https://pleiades.stoa.org/places/678370) | Royal city, distinct from the region. |
| [Mount Carmel](https://www.openbible.info/geo/ancient/a3e21c6/mount-carmel) `a3e21c6` | 32.672500, 35.023333 | [6.79](https://www.karnbibeln.se/bibel-plats/?pi=929) | [6.90](https://pleiades.stoa.org/places/678084) | Long ridge. No precise event site established. |
| [Damascus](https://www.openbible.info/geo/ancient/a69c1d4/damascus) `a69c1d4` | 33.511112, 36.306390 | [0.50](https://www.karnbibeln.se/bibel-plats/?pi=421) | [0.26](https://pleiades.stoa.org/places/678106) | City marker. Approach road unspecified. |
| [Babylon 1](https://www.openbible.info/geo/ancient/a217d18/babylon-1) `a217d18` | 32.543333, 44.422222 | [0.18](https://www.karnbibeln.se/bibel-plats/?pi=251) | [0.72](https://pleiades.stoa.org/places/893951) | Babylon in Mesopotamia. |
| [Susa](https://www.openbible.info/geo/ancient/a033b84/susa) `a033b84` | 32.189220, 48.257780 | [0.01](https://www.karnbibeln.se/bibel-plats/?pi=1216) | [0.41](https://pleiades.stoa.org/places/912936) | Shush. City and court context. |
| [Nazareth](https://www.openbible.info/geo/ancient/af5884f/nazareth) `af5884f` | 32.702140, 35.297690 | [0.63](https://www.karnbibeln.se/bibel-plats/?pi=34) | [0.26](https://pleiades.stoa.org/places/678299) | Town reference. |
| [Cana](https://www.openbible.info/geo/ancient/a031bda/cana) `a031bda` | 32.822200, 35.302690 | [9.01](https://www.karnbibeln.se/bibel-plats/?pi=370) | — | Competing identifications. See below. |
| [Capernaum](https://www.openbible.info/geo/ancient/af2161c/capernaum) `af2161c` | 32.881111, 35.575000 | [0.06](https://www.karnbibeln.se/bibel-plats/?pi=2) | [0.09](https://pleiades.stoa.org/places/678231) | Tell Hum. |
| [Galilee 1](https://www.openbible.info/geo/ancient/a9cf1e8/galilee-1) `a9cf1e8` | 32.760000, 35.527000 | [17.73](https://www.karnbibeln.se/bibel-plats/?pi=532) | — | Region. Distinct from the lake. |
| [Bethany 1](https://www.openbible.info/geo/ancient/a4f35bc/bethany-1) `a4f35bc` | 31.771661, 35.255903 | [0.59](https://www.karnbibeln.se/bibel-plats/?pi=285) | [0.39](https://pleiades.stoa.org/places/156668177) | Al Eizariya near Jerusalem. |
| [Jericho 2](https://www.openbible.info/geo/ancient/aaf03fa/jericho-2) `aaf03fa` | 31.851872, 35.436238 | [0.27](https://www.karnbibeln.se/bibel-plats/?pi=1436) | — | Tell el Alayiq. See below. |
| [Joppa](https://www.openbible.info/geo/ancient/ae023a9/joppa) `ae023a9` | 32.054481, 34.753039 | [0.27](https://www.karnbibeln.se/bibel-plats/?pi=751) | [0.33](https://pleiades.stoa.org/places/687931) | Jaffa. |
| [Caesarea](https://www.openbible.info/geo/ancient/a58735e/caesarea) `a58735e` | 32.500000, 34.891667 | [0.07](https://www.karnbibeln.se/bibel-plats/?pi=365) | [0.22](https://pleiades.stoa.org/places/678401) | Maritima, distinct from Philippi. |
| [Gaza](https://www.openbible.info/geo/ancient/aa8edd2/gaza) `aa8edd2` | 31.504000, 34.464400 | [3.73](https://www.karnbibeln.se/bibel-plats/?pi=545) | [2.17](https://pleiades.stoa.org/places/687902) | Tell Harube. Road reference in Acts. |
| [Tyre](https://www.openbible.info/geo/ancient/a160272/tyre) `a160272` | 33.270833, 35.196111 | [0.65](https://www.karnbibeln.se/bibel-plats/?pi=1282) | [0.56](https://pleiades.stoa.org/places/678437) | City reference. |
| [Antioch 1](https://www.openbible.info/geo/ancient/ae41ab4/antioch-1) `ae41ab4` | 36.226691, 36.171743 | [2.84](https://www.karnbibeln.se/bibel-plats/?pi=168) | [1.29](https://pleiades.stoa.org/places/658381) | Orontes city. Check urban extent. |
| [Tarsus](https://www.openbible.info/geo/ancient/a666ea0/tarsus) `a666ea0` | 36.913028, 34.892056 | [0.56](https://www.karnbibeln.se/bibel-plats/?pi=1238) | [0.41](https://pleiades.stoa.org/places/648789) | City reference. |
| [Cyprus](https://www.openbible.info/geo/ancient/a2e7601/cyprus) `a2e7601` | 35.000000, 33.000000 | [19.02](https://www.karnbibeln.se/bibel-plats/?pi=415) | — | Island. Use ports for travel. |
| [Perga](https://www.openbible.info/geo/ancient/aff04b8/perga) `aff04b8` | 36.960353, 30.853686 | [6.77](https://www.karnbibeln.se/bibel-plats/?pi=1034) | [0.46](https://pleiades.stoa.org/places/639048) | Perge ruins. See below. |
| [Ephesus](https://www.openbible.info/geo/ancient/a5feb15/ephesus) `a5feb15` | 37.939125, 27.340700 | [0.03](https://www.karnbibeln.se/bibel-plats/?pi=499) | [0.19](https://pleiades.stoa.org/places/599612) | Ancient city. Separate mission. |

### The four settlement differences over 1 km

- **Cana, 9.01 km.** The app selects Horbat Qana (Khirbet Qana). Kärnbibeln’s pin is within 75 m of the app’s second candidate, Kefr Kenna. [BiblePlaces discusses both identifications](https://www.bibleplaces.com/cana/). Display both proposals, with the chosen site clearly labeled. An average would place the marker at neither candidate.
- **Perga, 6.77 km.** Our pin lies inside the [Pleiades Perge](https://pleiades.stoa.org/places/639048) location bounding box and about 290 m from the [stadium](https://pleiades.stoa.org/places/670644868). The archaeological site is described in [Türkiye’s UNESCO submission](https://whc.unesco.org/en/tentativelists/5411). Retain the ruins as the city reference.
- **Gaza, 3.73 km.** [The ancient settlement is associated with Tell Harube](https://www.degruyterbrill.com/document/doi/10.1515/9783110337679.409/html). Our point is about 110 m from the [historic center in the UNESCO tentative list](https://whc.unesco.org/en/tentativelists/6955/). That is useful corroboration of the general location. The reference in Acts still describes a road.
- **Syrian Antioch, 2.84 km.** Our point falls inside the [Pleiades location bounding box](https://pleiades.stoa.org/places/658381). The box encloses recorded locations and does not establish a first-century city boundary. Keep the city label. Leave the exact ancient center open pending a period-specific site plan.

### Cases where small distances could mislead

- **Jericho.** Both atlases distinguish two centers. The Gospel marker lies about 190 m from the [palace complex on the UNESCO tentative list](https://whc.unesco.org/en/tentativelists/6947). [BiblePlaces illustrates the relationship to Tell es-Sultan](https://www.bibleplaces.com/jericho/). A good fit for a period does not pinpoint the healing.
- **Sinai.** The pin is near [the summit of Jebel Musa](https://www.mindat.org/feature-351820.html). The source offers 14 candidates for the biblical mountain. The comparison only confirms which mountain this tradition uses.
- **Beersheba.** The Genesis record has scores of 334 for Tel Beer Sheva and 286 for Bir es Seba. The settlement record used in Joshua shares the leading pin with a score of 823. Keep their IDs and evidence separate. None of those scores is a percentage.

## Follow-up on the expanded guides

[Granskning av alla stopp på svenska och engelska](./guide-review.tsv) · [Källor till platsbedömningarna](../src/data/identification-notes.js)

I tabellen kan du jämföra namnen och bibelställena i Svenska Folkbibeln 2015 och ESV. Varje rad motsvarar ett stopp. Samma plats kan förekomma i flera guider med olika bibelställen. Koordinaterna gäller OpenBibles förstahandsval. Poängen visar hur starkt stöd en identifiering har i OpenBibles underlag. De anger varken sannolikhet i procent eller avstånd till en händelse.

The [revised guides](../src/data/journey-content.js) cover 66 stops and 52 ancient IDs. The two tables together cover every one of these IDs. Galilee as a region, Cyprus as an island and Ephesus remain in the atlas but no longer serve as stops. The six itineraries trace selected scenes. Only adjacent visible stops are joined. The divided kingdom, exile, Jesus in Galilee and the Mediterranean coast are thematic collections. Their numbers give a suggested reading order.

The 81 passage links begin at verses associated with the specific ancient ID. For 47 readings the guide continues beyond the anchor verse. The endpoints were compared against [Svenska Folkbibeln 2015](https://ebible.org/swef/) and the [ESV](https://www.esv.org/). They agree for these selections. After removing repeated links, I checked 78 SFB15 and 78 ESV URLs directly on Bible Gateway on 20 December 2026. All 156 returned the requested edition and the expected first and last verse identifiers. This checks the destinations at the time of review. Future checks in CI compare the guide with the reviewed table offline. The separate fields allow differences in later guides. A range can include a textual variant. For example, [Apg 8:26–39](https://www.biblegateway.com/passage/?search=Apostlag%C3%A4rningarna+8%3A26-39&version=SFB15) includes a footnote about verse 37.

### Additional coordinates

Same method, date, sources and licenses as [above](#coordinate-review). Distances are rounded. A displayed 0.00 means less than 5 m. No coordinate was averaged or moved.

| Place and OpenBible ID | App lat, lon | K km | P km | Reading |
|---|---|---:|---:|---|
| [Gerar](https://www.openbible.info/geo/ancient/a3f5814/gerar) `a3f5814` | 31.382100, 34.606500 | [1.09](https://www.karnbibeln.se/bibel-plats/?pi=558) | [0.03](https://pleiades.stoa.org/places/687907) | Tel Haror. The town gives context for the stay. |
| [Rameses](https://www.openbible.info/geo/ancient/a079b21/rameses) `a079b21` | 30.799370, 31.834217 | [0.00](https://www.karnbibeln.se/bibel-plats/?pi=1078) | [0.16](https://pleiades.stoa.org/places/905314398) | Qantir, a proposed starting area in the delta. |
| [Succoth 2](https://www.openbible.info/geo/ancient/aa28709/succoth-2) `aa28709` | 30.552700, 32.099000 | [17.06](https://www.karnbibeln.se/bibel-plats/?pi=1212) | — | Tell el Maskhuta proposal. The camp is uncertain. |
| [Rephidim](https://www.openbible.info/geo/ancient/a05ebb7/rephidim) `a05ebb7` | 28.623056, 33.880278 | [12.57](https://www.karnbibeln.se/bibel-plats/?pi=1094) | — | Wadi Rufaiyil proposal, no precise camp. |
| [Kadesh-barnea](https://www.openbible.info/geo/ancient/ac2cef0/kadesh-barnea) `ac2cef0` | 30.648333, 34.422222 | [8.27](https://www.karnbibeln.se/bibel-plats/?pi=762) | [0.99](https://pleiades.stoa.org/places/687868) | Ain el Qudeirat. See below. |
| [Gilgal 1](https://www.openbible.info/geo/ancient/ab94aea/gilgal-1) `ab94aea` | 31.881883, 35.459969 | [0.00](https://www.karnbibeln.se/bibel-plats/?pi=575) | — | Near Jericho. Several candidates share the biblical name. |
| [Dan](https://www.openbible.info/geo/ancient/a513646/dan) `a513646` | 33.249000, 35.652000 | [0.06](https://www.karnbibeln.se/bibel-plats/?pi=422) | [1.04](https://pleiades.stoa.org/places/678109) | Tel Dan. The [Canaanite gate](https://pleiades.stoa.org/places/970549390) is within 0.3 km of the pin. |
| [Tirzah](https://www.openbible.info/geo/ancient/a80d317/tirzah) `a80d317` | 32.287400, 35.337800 | [4.46](https://www.karnbibeln.se/bibel-plats/?pi=1268) | [0.02](https://pleiades.stoa.org/places/589744740) | Tell el Farah North. Pleiades supports retaining the mound. |
| [Chebar](https://www.openbible.info/geo/ancient/a3d2f0a/chebar) `a3d2f0a` | 32.126944, 45.230833 | [158.52](https://www.karnbibeln.se/bibel-plats/?pi=382) | — | River or canal, represented near Nippur. See below. |
| [Sea of Galilee](https://www.openbible.info/geo/ancient/a562fcc/sea-of-galilee) `a562fcc` | 32.818906, 35.590033 | [1.35](https://www.karnbibeln.se/bibel-plats/?pi=3) | [0.57](https://pleiades.stoa.org/places/678430) | Lake, with modern shoreline available. |
| [Nain](https://www.openbible.info/geo/ancient/aee679c/nain) `aee679c` | 32.630694, 35.350139 | [0.22](https://www.karnbibeln.se/bibel-plats/?pi=39) | — | Nein. No claim to identify the gate. |
| [Gennesaret](https://www.openbible.info/geo/ancient/a7de69e/gennesaret) `a7de69e` | 32.860556, 35.507222 | [0.29](https://www.karnbibeln.se/bibel-plats/?pi=557) | — | Plain on the northwest shore. A landing area. |
| [Bethsaida 2](https://www.openbible.info/geo/ancient/a9fc13a/bethsaida-2) `a9fc13a` | 32.910380, 35.630960 | [0.03](https://www.karnbibeln.se/bibel-plats/?pi=330) | [2.22](https://pleiades.stoa.org/places/678065) | Et-Tell proposal. See also [el-Araj](https://www.karnbibeln.se/bibel-plats/?pi=319). |
| [Bethphage](https://www.openbible.info/geo/ancient/abff59d/bethphage) `abff59d` | 31.777619, 35.250839 | [0.00](https://www.karnbibeln.se/bibel-plats/?pi=328) | — | Et Tur proposal. Landmark on approach. |
| [Mount of Olives](https://www.openbible.info/geo/ancient/ac2c4c5/mount-of-olives) `ac2c4c5` | 31.777946, 35.245686 | [0.37](https://www.karnbibeln.se/bibel-plats/?pi=10) | — | Ridge. Part of the same approach scene. |
| [Lod](https://www.openbible.info/geo/ancient/a2c5cc7/lod) `a2c5cc7` | 31.950000, 34.900000 | [0.70](https://www.karnbibeln.se/bibel-plats/?pi=840) | [1.17](https://pleiades.stoa.org/places/687953) | Lydda in Acts. City location only. |
| [Ashdod](https://www.openbible.info/geo/ancient/a30c937/ashdod) `a30c937` | 31.757200, 34.657800 | [0.11](https://www.karnbibeln.se/bibel-plats/?pi=201) | [0.14](https://pleiades.stoa.org/places/687838) | Inland Ashdod, called Azotus in the ESV. |
| [Ptolemais](https://www.openbible.info/geo/ancient/abc2af0/ptolemais) `abc2af0` | 32.921400, 35.069200 | [1.36](https://www.karnbibeln.se/bibel-plats/?pi=1057) | [0.99](https://pleiades.stoa.org/places/678010) | Acre. Port city, specific landing unknown. |
| [Seleucia](https://www.openbible.info/geo/ancient/a6d306d/seleucia) `a6d306d` | 36.124000, 35.922000 | [1.51](https://www.karnbibeln.se/bibel-plats/?pi=1143) | [0.67](https://pleiades.stoa.org/places/658483) | Seleucia Pieria. Departure city, no exact quay. |
| [Salamis](https://www.openbible.info/geo/ancient/afa863b/salamis) `afa863b` | 35.184944, 33.901944 | [1.00](https://www.karnbibeln.se/bibel-plats/?pi=1114) | [0.60](https://pleiades.stoa.org/places/707617) | Cypriot port. The pin is near the [theater](https://pleiades.stoa.org/places/192519947). |
| [Paphos](https://www.openbible.info/geo/ancient/a314765/paphos) `a314765` | 34.755667, 32.404167 | [0.41](https://www.karnbibeln.se/bibel-plats/?pi=1017) | [0.28](https://pleiades.stoa.org/places/707586) | Nea Paphos, distinct from Palaepaphos. |
| [Antioch 2](https://www.openbible.info/geo/ancient/a6c704a/antioch-2) `a6c704a` | 38.306111, 31.189167 | [0.03](https://www.karnbibeln.se/bibel-plats/?pi=169) | [0.10](https://pleiades.stoa.org/places/609307) | Pisidian Antioch, distinct from the departure city. |

- **Succoth and Rephidim.** [Pleiades’ Heroonpolis](https://pleiades.stoa.org/places/727124) is close to the mapped Tell el Maskhuta. That verifies which mound is meant. The [Succoth identification](https://www.encyclopedia.com/philosophy-and-religion/bible/biblical-proper-names/succoth) remains a proposal. At [Rephidim](https://www.openbible.info/geo/ancient/a05ebb7/rephidim), a point on one proposed wadi would be misleading as the outline of a campsite. Both stops have explicit uncertainty notes.
- **Kadesh.** The [Israel Antiquities Authority excavation report](https://publications.iaa.org.il/iaareports/43/) identifies the oasis at Tell el-Qudeirat with Kadesh Barnea. This supports retaining the oasis as a reference. The camp location remains unknown.
- **Chebar.** Kärnbibeln’s Kevar record and OpenBible’s point near Nippur are nearly 159 km apart. [Encyclopaedia Judaica](https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/chebar) discusses the proposed canal. The distance between two waterway markers cannot locate Ezekiel’s vision.
- **Bethsaida.** The small distance to the et-Tell record only shows agreement about one proposal. [The alternative el-Araj](https://www.biblicalarchaeology.org/daily/biblical-sites-places/biblical-archaeology-sites/where-is-biblical-bethsaida/) appears separately in Kärnbibeln and can be compared on the map. The Pleiades entry itself signals uncertainty.
- **Tirzah and the ports.** The Tirzah point is close to Pleiades’ Tell el-Far’ah North. Ptolemais, Seleucia and Salamis are each within 1 km of their Pleiades city markers. Use them for city-level orientation. No landing, departure point or building is established by those distances.

All 17 guide places with more than one candidate in the snapshot have [bilingual identification notes and sources](../src/data/identification-notes.js). The visual comparison uses up to three imported alternatives for a place. A link leads to the full OpenBible listing. The location scores come from the pinned export and can differ from what a live source currently displays.

## Exodus reading review, 21 December 2026

The [nine stops](./guide-review.tsv) retain their order and ancient IDs. This is a selection of episodes from the departure to the capture of Jericho. The line skips camps and shows no surveyed crossing point. See the [landscape sources](./exodus-illustrations.md) for what each image can support.

- [Numbers 33](https://www.esv.org/Numbers+33/) orders Rameses, Succoth, Rephidim, the wilderness of Sinai and Kadesh. The reading at Succoth continues through Etham, the sea crossing, Marah and Elim. Compare [Exodus 14](https://www.esv.org/Exodus+14/) for the crossing itself. The guide makes no claim about the body of water’s modern boundaries.
- [Exodus 17](https://ebible.org/swef/EXO17.htm) distinguishes the camp at Rephidim from the rock at Horeb. In [Exodus 19](https://www.esv.org/Exodus+19/) the camp faces the mountain before the smoke and the summons to the summit. The giving of the two tablets in [Exodus 31:18](https://www.esv.org/verses/Ex%2031%3A18/) comes later. Two adjacent stops share the map coordinate, with separate readings and images.
- Kadesh appears in two narrative settings. The scouts report in Paran in [4 Mos 13:27–34 SFB15](https://www.biblegateway.com/passage/?search=4%20Moseboken%2013%3A27-34&version=SFB15) and [Numbers 13:26–33 ESV](https://www.biblegateway.com/passage/?search=Numbers%2013%3A26-33&version=ESV). [Numbers 20:1–13](https://www.esv.org/Numbers+20/) places Miriam’s death and the water episode in Zin. Here the command was to speak to the rock. The guide groups these accounts at the atlas’s single Kadesh record without inferring an exact campsite or number of visits.
- Numbers 33:36–49 traces the intervening stages via Mount Hor to the plains of Moab. [Deuteronomy 34](https://ebible.org/swef/DEU34.htm) connects Mount Nebo and Pisgah, records Moses’ death in Moab and describes Israel following Joshua. [Joshua 4–5](https://www.esv.org/Joshua+4/) puts the memorial at Gilgal after the Jordan crossing, then the Passover. The Jericho stop concerns [Joshua 6](https://www.esv.org/Joshua+6/), after the earlier visit by the spies.

The guide now has 17 readings. All 34 generated Bible Gateway URLs returned the requested edition and the correct first and last verse identifiers. The atlas now has 86 guide readings, 57 of them ranges. The counts in the earlier review describe that revision.

## How to maintain the review

1. **Define scope before counting stops.** Name the passages, traveler and start and end episodes. For a complete list, account for every place in that range, recording omissions, unknown sites and return visits. For highlights, name the selection principle. For a collection, drop the travel line.
2. **Give each stop its own evidence.** Keep a stable stop ID, ancient place ID, passage, role (visit, region, nearby landmark or later setting), short English and Swedish reason, geography sources and review date. For example, Gaza in Acts 8:26 is a road destination. Ashdod in 8:40 is where Philip appears. A place’s generic introduction cannot express that distinction.
3. **Support return visits before duplicating IDs.** [Map steps](../src/data/journey-map.js) and [reader positions](../src/app.js) currently use the first index of a place ID. Until distinct stop IDs are supported, describe returns in the text. Keep existing place and route URLs valid.
4. **Test what can be tested locally.** Extend the [validator](../scripts/validate-atlas-data.mjs) to check stop IDs, per-stop citations against the intended ancient record, both languages, expected order and unexplained shared pins. Allow documented contextual citations. A matching verse alone does not establish a visit. Derive subtitles from the stops in both languages to avoid omissions. On reimport, flag changes in the leading candidate, margin to the next candidate, marker role or coordinates for review.
5. **Prioritize expert review.** Start with disputed journey identifications and large differences. Then review common non-point features such as the Jordan, roads and regions. Of 1,309 mapped records, 756 have multiple scored candidates. Use that count to plan review, not to infer an error rate. Record disagreements, sources and rationale separately from the generated JSON. For contested claims, seek a historical geographer or biblical studies reviewer before presenting a definitive conclusion.
