# Third-Party Notices

## OpenBible.info Bible Geocoding Data

This application includes adapted data from OpenBible.info Bible Geocoding Data.

- Source: https://github.com/openbibleinfo/Bible-Geocoding-Data
- Snapshot commit: `7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f`
- License: Creative Commons Attribution 4.0 International, https://creativecommons.org/licenses/by/4.0/
- OpenStreetMap-derived data: Open Database License 1.0, https://opendatacommons.org/licenses/odbl/1-0/
- Changes: the source JSONL records are transformed into a browser JSON file. Markup is stripped, final location-association scores are normalized into confidence bands, and point role, precision, and coordinate-source provenance are preserved. Thumbnails, images and KML are excluded. Some retained point coordinates derive from OpenStreetMap, and those records retain per-place provenance in the application.

### Selected place shapes

The [source geometry records](https://github.com/openbibleinfo/Bible-Geocoding-Data/blob/7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f/data/geometry.jsonl) identify the contributors, versions and source objects for the shapes. The [shape index](./public/data/shapes/index.json) maps ancient IDs to geometry IDs. The GeoJSON files at `/data/shapes/<geometry ID>.json` include the original source URL and attribution. They can be downloaded directly. The selection and conversion are reproducible with `scripts/sync-openbible-shapes.mjs`.

- **Modern courses and outlines** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via OpenBible.info. The OpenStreetMap-derived data is made available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The shapes use the snapshot's coordinates, with its simplified perimeter for the Arabian Peninsula. The outlines may omit interior holes, including islands. Modern geography can differ from biblical geography.
- **Approximate paths, areas and regional estimates** © [OpenBible.info](https://www.openbible.info/geo/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Regional estimates are split into individual overlapping polygons from OpenBible’s confidence bands. They illustrate the degree of agreement about the region's location. They do not establish historical borders.
- The conversion packages features into GeoJSON collections, normalizes exterior ring orientation, computes extents and supplies display metadata. It excludes proximity circles and shapes that merely locate nearby point features.

## OpenFreeMap and OpenStreetMap

The default Atlas view uses the public OpenFreeMap service and its Liberty style.

- Service: https://openfreemap.org/
- Style and vector tiles: OpenMapTiles schema, https://openmaptiles.org/
- Map data: OpenStreetMap contributors, https://www.openstreetmap.org/copyright
- License: Open Database License 1.0, https://opendatacommons.org/licenses/odbl/1-0/
- Use: the browser requests the style, fonts, and vector tiles from OpenFreeMap at runtime. They are not bundled with or persisted by this application.
- Style adaptation: the application adjusts Liberty's colors, label contrast, and road prominence for the atlas interface. Modern road shields, transit symbols, and POIs are hidden; journey views also simplify modern settlement labels. Underlying geographic data and source attribution are preserved.

## Mapterhorn

The Relief view adds hillshading generated in the browser from Mapterhorn elevation tiles.

- Source and attribution: https://mapterhorn.com/attribution/
- TileJSON endpoint: https://tiles.mapterhorn.com/tilejson.json
- Global elevation source: primarily Copernicus GLO-30, with higher-resolution public elevation data where available
- Required credit: © Mapterhorn
- Use: elevation tiles are requested directly from Mapterhorn only when the Relief view is selected. The application renders tonal hillshade over the Atlas view and does not bundle or persist the source tiles.

## EOxCloudless

The Satellite view uses EOxCloudless 2025, a cloudless Sentinel-2 composite supplied as a public WMTS layer by EOX.

- Source: https://cloudless.eox.at/
- Layer: `s2cloudless-2025_3857`
- License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International, https://creativecommons.org/licenses/by-nc-sa/4.0/
- Required credit: [EOxCloudless](https://cloudless.eox.at/) by [EOX IT Services GmbH](https://eox.at/) (Contains modified Copernicus Sentinel data 2025)
- Use: image tiles are requested directly from EOX only when the Satellite view is selected. The application applies restrained tonal styling for legibility and does not bundle or persist the source tiles. This non-commercial educational application uses the layer within the terms of its public license.

## MapLibre GL JS

Map rendering uses MapLibre GL JS under the BSD 3-Clause License.

- Project: https://maplibre.org/maplibre-gl-js/docs/
- License: https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt

## Interface fonts

The interface self-hosts variable Lora and DM Sans from Fontsource under the SIL Open Font License 1.1. License texts are distributed in `public/fonts/Lora-OFL.txt` and `public/fonts/DM-Sans-OFL.txt`.

## Artwork

The Jerusalem panorama interprets the modern skyline. The landscapes for [Abraham’s migration](./docs/abraham-illustrations.md) and [Exodus and wilderness](./docs/exodus-illustrations.md) draw on biblical descriptions, regional geography and archaeological comparisons. These AI-generated illustrations are separate from the imported OpenBible data. They provide no evidence for historical events, dates or locations. The linked artwork notes document sources and artistic choices.

## Editorial notes and passage links

The short biblical-context introductions and journey descriptions are editorial guides authored for Bible Map. Passage links open the [English Standard Version](https://www.biblegateway.com/versions/English-Standard-Version-ESV-Bible/) or [Svenska Folkbibeln 2015](https://www.biblegateway.com/versions/Svenska-Folkbibeln-2015-SFB15-Bible/) on Bible Gateway. Swedish names and reference numbers were checked against [Svenska Folkbibeln 2015 and its notes](https://ebible.org/find/details.php?id=swef). Selected names also draw on [Bibel 2000](https://www.bibeln.se/) and Swedish historical reference works. The introductions and explanatory notes are original editorial text. No Bible translation text is bundled.
