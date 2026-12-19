# AGENTS.md

Bible Map is a static atlas of biblical places in English and Swedish. It is a Vite app with a JavaScript controller (`src/app.js`), React and TypeScript components (`src/components`), MapLibre and a generated OpenBible data file. There is no backend. It runs as a quiet beta; treat it as an MVP candidate until the launch bar below is met.

`README.md` documents the architecture, every npm script, testing, data import and deployment. Read it before larger changes, and keep it accurate when you change any of those.

## Before you finish

- `npm run check` must pass (type check, unit tests, data validation and build).
- After changing `src/components`, `src/styles`, `e2e` or TypeScript config, run `npm run format:check`.
- After UI changes, run `npm run test:ui` and look at the result at desktop and phone widths. If Playwright's own Chromium is not installed, set `CHROMIUM_PATH` to an existing Chromium executable. The tests use synthetic map tiles, so live cartography needs a separate look in `npm run dev`.

## Rules

- Keep English fully supported. Localize shared controls in English and Swedish. Swedish editorial coverage starts with Jesus i Galileen and follows Svenska Folkbibeln 2015. Use English fallbacks for untranslated content and label ESV links when Swedish numbering is unverified.
- Keep the app static unless there is a clear reason for a backend.
- Keep shareable state in the controller. Components receive display data and callbacks; the controller owns the URL and browser history.
- Never hand-edit `public/data/openbible-places.json`. Change `scripts/sync-openbible-data.mjs` and rerun `npm run import:openbible`, which needs network access. CI never fetches upstream data.
- Keep OpenBible ancient ids such as `a15257a` (Jerusalem) stable. Journeys, place introductions, the default selection and shared URLs depend on them.
- Add any new reference book to `bookOrder` in `src/data/atlas-data.js`.
- The data validator pins exact counts and distributions. If the data changes on purpose, update its expected values; don't loosen the checks.
- Keep the reader's URL values `tab=overview|references|evidence`. Shared links use them, although the reader no longer has tabs.
- When changing map providers or layers, keep complete attribution in the map's attribution control (provider credits in `src/data/map-views.js`, the OpenBible credit in `src/app.js`) and in `NOTICE.md`.
- Satellite is modern imagery, not a reconstruction of biblical geography, and its EOxCloudless source is licensed for non-commercial use only.
- Prettier covers only the `format:check` paths. Don't reformat `src/app.js`, `src/data`, `src/ui`, `scripts` or `src/styles.css`.

## Known gaps

- No social preview metadata.
- No analytics, error monitoring or privacy text.
- No visual regression tests.
- The map depends on the public OpenFreeMap, Mapterhorn and EOX endpoints.
- First load is about 1.2 MB gzipped: mostly the place data (about 740 KB) and MapLibre (about 270 KB), which load in parallel.
- The place data is a pinned 2021 OpenBible snapshot, not a live feed.
- Images, OpenStreetMap polygons and paths, and user contributions are deferred on purpose.

## Launch bar

Before advertising broadly: check the live site on desktop and mobile, add brand and social metadata, decide whether the public map providers can handle the expected traffic, add privacy text if analytics is introduced, and keep `npm run check` green.
