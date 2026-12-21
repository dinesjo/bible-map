# Bible Map

A static atlas of biblical places in English and Swedish. It maps 1,309 places from a pinned [OpenBible.info Bible Geocoding Data](https://github.com/openbibleinfo/Bible-Geocoding-Data) snapshot, shows how confident the source is in each location, and links verse references to Bible Gateway. Both languages cover six journeys, four themed guides and 58 short place introductions. There is no backend.

Shared links include the language, map view, place, journey, atlas search and atlas filters. The reader’s book and passage filters stay in browser history. The three views are **Atlas** (OpenFreeMap vector tiles), **Relief** (Mapterhorn elevation hillshade) and **Satellite** (EOxCloudless 2025 imagery, licensed for non-commercial use). The browser loads tiles directly from those providers. See [NOTICE.md](./NOTICE.md) for attribution and licenses.

## Swedish and English

Use the language selector in the toolbar or open [Jesus i Galileen](http://localhost:5173/?lang=sv&route=jesus_galilee_route) on the development server. Explicit `lang=sv` and `lang=en` links override the last language chosen in the toolbar. A fresh visit defaults to English. The app works without local storage. Both languages accept Swedish and English searches, including aliases such as Kafarnaum and book abbreviations such as Joh 2:1.

Swedish covers all 66 stops across the ten guides, including all seven in Jesus i Galileen. Of the 1,309 mapped records, 1,279 have reviewed Swedish labels, including names with the same spelling in both languages. The remaining 30 use their OpenBible name. Four of these have verse references and a Swedish note explaining the discrepancy. The other 26 are related historical records without verse references. Original research notes and quotations stay in English. Modern basemap labels use Swedish when the tile provider supplies it, with English and local fallbacks.

[Svenska Folkbibeln 2015](https://ebible.org/swef/) (SFB15) and its footnotes are the primary naming source. Some places are only described, named through their inhabitants or associated with a passage by OpenBible. The notes in `src/locales/sv.js` distinguish conflicting readings and secondary forms from [Bibel 2000](https://www.bibeln.se/bibel/B2000/EZK.27). For historical sites without verses, the comments in `src/locales/places-sv.js` identify the comparison text or reference work. Names are attached to a specific ancient ID. A common spelling or coordinate does not merge two records.

All 5,552 distinct source references (8,647 associations) in the pinned snapshot link to SFB15 in Swedish and the ESV in English. Comparing chapter boundaries, psalm headings and split verses identified 88 changes in numbering or verse range, affecting 128 associations. For instance, [Psalm 51:18 in the ESV](https://www.biblegateway.com/passage/?search=Psalm+51%3A18&version=ESV) corresponds to [Psaltaren 51:20 in SFB15](https://www.biblegateway.com/passage/?search=Psaltaren+51%3A20&version=SFB15). An ambiguous abbreviation like `Ps` uses the selected language. A dotted OSIS key such as `Ps.51.18` always looks up the source verse. Only reference metadata is stored. The app opens the text on Bible Gateway.

After a data update, review new references against the [SFB15 text and notes](https://ebible.org/find/details.php?id=swef) and [Bible Gateway’s SFB15 index](https://www.biblegateway.com/versions/Svenska-Folkbibeln-2015-SFB15-Bible/). Check both sides of chapter boundaries and the numbering of titles. Add the source verses to `reviewed` in `src/locales/sfb15.js`, and enter changed destinations in `changes`. Unverified destinations keep the English numbering and a visible ESV label. Update the coverage assertions in `tests/localization.test.mjs` after review. CI works entirely from local data.

## Guides and geography

The [journey audit](./docs/journey-audit.md) records the source comparisons, selections and uncertainties for all 52 places used by the guides. Each stop explains its own episode. The 86 passage links include 57 longer readings with independent ESV and SFB15 end verses. Only itineraries draw lines. These are schematic and break at filtered stops. Themed guides such as Jesus i Galileen give a reading order. Both kinds are selective. Existing route IDs remain stable. Older Galilee links with Bethany or Jerusalem open the corresponding stop in Toward Jerusalem.

The Swedish-first [review table](./docs/guide-review.tsv) fixes each stop’s order, bilingual labels and passages, ancient ID, coordinates, point role, top two modern IDs and scores. The importer leaves it untouched. When tests report a difference, review the passages and the source locations before editing the affected rows. Each guide place with competing identifications needs a bilingual source note.

Open **Visa förslag** or **View proposals** to compare a leading location (A) with an imported alternative (B), for example [Kana](http://localhost:5173/?lang=sv&place=a031bda&tab=evidence&compare=ma43757). The URL parameter `compare` takes a modern OpenBible ID belonging to the selected place. The dataset includes up to three alternatives per place. Coincident points share a location and cannot be compared visually.

Where available, a selected feature displays its course or extent. [Nilen](http://localhost:5173/?lang=sv&place=a012705) opens on Egypt. The full mapped course extends from Khartoum to the Rosetta mouth. The marker retains the source coordinate. Map notes distinguish modern geography, approximate extents and uncertain regional estimates.

### Illustrated places

[Abraham’s migration](http://localhost:5173/?lang=en&route=abraham_route&place=a6cf75c) and [Exodus and wilderness](http://localhost:5173/?lang=en&route=exodus_route&place=a079b21) have AI-generated landscapes at every stop. Open [Abrahams vandring](http://localhost:5173/?lang=sv&route=abraham_route&place=a6cf75c) or [Uttåget och ökenvandringen](http://localhost:5173/?lang=sv&route=exodus_route&place=a079b21) in Swedish. Select an illustration to read its source and see which details are conjectural. The pictures also appear on individual place pages and stay visible when viewing proposals. Other guides can visit the same place in a different period, so they omit these scenes. Jerusalem has a separate, modern view outside guides.

`src/data/place-illustrations.js` pairs ancient IDs with local WebP assets and bilingual captions, descriptions and notes. Vite fingerprints the files. The browser requests the selected image only. Sources, limitations and prompts are recorded for [Abraham’s eight landscapes](./docs/abraham-illustrations.md) and [the nine Exodus landscapes](./docs/exodus-illustrations.md).

## Development

```sh
npm install
npm run dev
```

The map needs WebGL2. If the renderer or map style fails, the place list keeps search, filters, journeys and the reader working.

| Command | Purpose |
| --- | --- |
| `npm run check` | Type check, unit tests, data validation and production build. CI and the Docker build run this. |
| `npm run typecheck` | `tsc` over `src/components`, `e2e` and `playwright.config.ts`. |
| `npm test` | Unit tests in `tests/` for `src/data` and the map theme. |
| `npm run validate:data` | Checks the committed place data: exact counts, scores, confidence bands, coordinates, source URLs, journey stops and introduction references. |
| `npm run build` | Production bundle in `dist/`. |
| `npm run format:check` | Prettier over `src/components`, `src/styles`, `e2e` and TypeScript config. Other files are not Prettier-formatted. |
| `npm run test:ui` | Builds, then runs the Playwright suite in `e2e/`. |
| `npm run test:ui:smoke` | The four `@smoke` browser tests that CI runs, against an existing build. |
| `npm run preview:fixtures` | Serves `dist/` with synthetic map tiles and controls for slow or failing responses. |
| `npm run check:server` | Compares a running production container with `dist/`. |
| `npm run import:openbible` | Regenerates the place data from the pinned OpenBible commit. Needs network access. |
| `npm run import:shapes` | Regenerates the index and selected GeoJSON overlays for the imported place data. Needs network access. |

## Architecture

- `src/app.js` owns atlas selection, filters, the URL, browser history and MapLibre. It passes display data and callbacks to React components in `src/components`. Keep shareable state in the controller.
- `src/locales/sv.js` holds Swedish introductions, exceptional name notes, guide metadata derived from the bilingual guides, feature types and book labels. It combines the editorial records with `places-sv.js`. The latter lists names and aliases by ancient ID with sample Swedish references in USFM book notation or a source note. Keep the original references, IDs and geography intact.
- `src/locales/locale.js` formats labels and passage links with the address mapping in `sfb15.js`. `location-sv.js` handles modern site descriptions and distances separately. Interface strings are paired at their usage sites. `src/locales/shell.js` binds static HTML labels before React mounts.
- `src/components/mount.tsx` attaches a React root to each stable host and supplies the controller’s active locale. Rendering commits synchronously so the controller can measure the panel and restore its scroll position.
- On phones, tap the place summary or swipe up on its handle to open the reader. Swipe down, tap the close button or tap outside to return to the map. `src/components/place-sheet.tsx` uses Base UI Drawer for gestures, focus and on-screen keyboard handling. It moves the same reader host into the drawer until the exit transition finishes. The controller keeps the open state and browser history in sync.
- The reader has three views: an overview, the full reference list and “About this location”. Their URL values, `tab=overview|references|evidence`, predate the current design and stay for existing shared links.
- The reader owns its focus targets and native disclosure state. `DisclosureScope` remembers expanded sections across reader views and resets on a place change. Book and passage filters live in browser history so Back and Forward can restore them.
- Extend the shared controls in `src/components/ui` before adding feature-specific buttons. Use the existing button variants, Radix keyboard behavior and Lucide icons. The reader uses Motion for brief transitions and respects reduced motion.
- `src/data` holds framework-free logic (search, filters, ordering, journeys, map views, URL camera state) and editorial content: `atlas-data.js` has constants, Bible book order, confidence bands and guide definitions derived from `journey-content.js`. The latter contains bilingual narratives and passage selections. `place-context.js` holds English introductions. `identification-notes.js` gives bilingual explanations with links to sources.
- `src/ui/selected-geography.js` loads a shape on demand and renders proposal markers. `src/data/location-comparison.js` calculates distances between map points.
- `src/ui` holds MapLibre layers and theming, the renderer chunk that loads alongside the place data, and development-only audit tools.
- Set colors, typography, spacing and timing in `src/styles/theme.css`. Shared control styles live in `src/styles/primitives.css` and feature styles alongside it. The map canvas, overlays and viewport layout remain in `src/styles.css`.

## Testing

The browser suite runs against the compiled app with local fixture tiles. It uses ports 5186 and 5187 and blocks external HTTPS requests, so it does not cover live cartography: review that in `npm run dev`. Install Playwright's browser with `npx playwright install chromium`, or set `CHROMIUM_PATH` to an existing Chromium executable.

Pull requests run **Check app**: `npm run check`, then the four `@smoke` browser tests (60-second limit) while the production image builds, then `nginx -t` and `npm run check:server` against the running container. Pushes to `main` run **Publish container**: `npm run check`, then push `ghcr.io/dinesjo/bible-map` tagged `latest`, `main` and `sha-<commit>`.

Development-only tools, excluded from production builds:

- **Audits.** Open the dev server with `?audit`. **Alt+Shift+A** runs an axe accessibility scan (open dialogs and disclosures first), **Alt+Shift+M** checks map markers, labels and hit areas against the controls, **Alt+Shift+T** starts and stops a journey-motion recording, and **Alt+Shift+H** hides the results.
- **Provider failures.** After `npm run build`, `npm run preview:fixtures` serves the atlas at `127.0.0.1:5178` and response controls at `http://127.0.0.1:5179/__fixtures`. The controls can hold or fail place data, the base style, Relief and Satellite. `BIBLE_MAP_FIXTURE_PORT` and `BIBLE_MAP_FIXTURE_CONTROL_PORT` change the ports. Map-label glyphs still load from OpenFreeMap.

## Data

`public/data/openbible-places.json` is generated from OpenBible commit `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f` (snapshot of November 2021) under CC BY 4.0. Of its 1,342 ancient records, 1,309 resolve to a scored location with coordinates and are mapped; the other 33 are only counted in the file's source metadata. The import ranks candidate locations by OpenBible's final association score, which sets each marker and its confidence band.

CI never fetches upstream data. To change the data, edit `scripts/sync-openbible-data.mjs` and run `npm run import:openbible`. Moving to another OpenBible commit also means updating `OPENBIBLE_SOURCE_COMMIT` in `src/data/atlas-data.js`, the expected counts and snapshot date in the import script, the expected values at the top of `scripts/validate-atlas-data.mjs`, and the figures in this file and `NOTICE.md`.

After a place import, run `npm run import:shapes` and review the files under `public/data/shapes/`. The current index links 238 ancient IDs to 187 files. There are 64 records with modern paths or outlines, 80 with approximate geometry and 94 with regional estimates. These include all 29 records resolved as rivers. The generator excludes proximity buffers, unrelated locator shapes and regional estimates that miss the source point. The tests verify attribution, geometry, marker alignment and the exact file list. Review exclusions, remove obsolete generated files when changing snapshots and update the tests along with [NOTICE.md](./NOTICE.md).

The Open Atlas favicon in `public/favicon.svg` includes a simplified drawing for sizes below 32 pixels. The header uses `src/assets/open-atlas.svg`, a transparent version with dark page edges for the light background. Regenerate the ICO, Apple touch icon and web app PNGs from the favicon with a separate local Sharp installation.

```sh
npm install --prefix /tmp/bible-map-artwork --no-package-lock sharp
SHARP_MODULE=/tmp/bible-map-artwork/node_modules/sharp node scripts/generate-icons.mjs
```

## Production

The `Dockerfile` runs `npm run check` in a Node 22 build stage and serves `dist/` with Nginx. `nginx/default.conf` gzips data, scripts and styles, caches fingerprinted `/assets/` files for a year, and revalidates every other file on each visit.

Vite fingerprints the complete production build, including the atlas data, and writes the same version to `index.html` and `/version.json`. Deploy the two together. The installed app and browser tabs check this small file every five minutes while visible and online, when returning to the foreground and on reconnect. Development builds skip these checks.

When the version changes, **Update** checks the connection again, saves the current view in the URL and browser history, then reloads the page. **Later** hides the prompt for that version in the current tab. The app never reloads automatically for an update. It uses no service worker or offline cache.

```sh
docker build -t ghcr.io/dinesjo/bible-map:latest .
docker run --rm -p 8080:80 ghcr.io/dinesjo/bible-map:latest
npm run check:server   # with the matching build in dist/
```

`compose.yml` runs the published image on port 8080. To deploy a new `main` build on the server:

```sh
docker compose pull
docker compose up -d
```
