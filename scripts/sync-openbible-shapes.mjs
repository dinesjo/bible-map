import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const atlas = JSON.parse(await readFile("public/data/openbible-places.json", "utf8"));
assert.match(atlas.source.commit, /^[a-f0-9]{40}$/);
const raw = `https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/${atlas.source.commit}`;
const destination = "public/data/shapes";

// Use the same candidate as the marker. Only draw a feature's own extent.
// For example, a settlement located along a river can reference the whole river.
const featureTypes = new Set([
  "river", "wadi", "body of water", "road", "region", "island", "valley",
  "mountain range", "mountain ridge", "mountain pass", "natural area", "promontory"
]);
const excludedGeometry = new Set([
  "g3ccc7b", "g323d81", "g51b30d", // Amalek, India and Zin pins outside every estimated band
  "g1911ef", // Wadi Malaqi is a locator for the Rock of Escape
  "g9d73e6" // modern Nahavand administrative area as a proxy for Harhar
]);
const excludedPlaces = new Set(["ac5e5c4", "a1d9047"]); // Havilah 2 and 3 are within Arabia

async function load(path) {
  const response = await fetch(`${raw}/${path}`, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${response.statusText}`);
  return response.text();
}

function shapeId(place) {
  const r = place.bestIdentification.resolution;
  if (r.lonlatType !== "representative point" || !featureTypes.has(r.type)) return null;
  if (excludedPlaces.has(place.id)) return null;
  const id = r.preciseGeometryId || r.geometryId;
  return excludedGeometry.has(id) ? null : id;
}

function counterclockwise(ring) {
  assert.deepEqual(ring[0], ring.at(-1));
  let area = 0;
  for (let i = 1; i < ring.length; i++) {
    area += ring[i - 1][0] * ring[i][1] - ring[i][0] * ring[i - 1][1];
  }
  assert(area !== 0);
  return area > 0 ? ring : ring.toReversed();
}

async function makeShape(source) {
  const { id } = source;
  // The full Arabian Peninsula perimeter alone has over 228,000 vertices.
  const file = id === "g9ace11" ? source.simplified_geojson_file
    : source.isobands_geojson_file || source.geojson_file;
  assert.match(file, /^g[a-f0-9]{6}\.(geometry|simplified|isobands)\.geojson$/);
  const { geometry, properties } = JSON.parse(await load(`geometry/${file}`));
  const bands = source.geometry === "isobands";
  const kind = bands ? "region" : source.format === "osm" ? "modern" : "approximate";
  const type = bands ? "Polygon" : geometry.type;
  assert(["LineString", "Polygon"].includes(type));
  if (bands) {
    // OpenBible encodes overlapping confidence bands as one MultiPolygon.
    // Separate them so a renderer can shade overlaps instead of cutting holes.
    assert.equal(geometry.type, "MultiPolygon");
    assert.equal(properties.min_confidence, 10);
    assert.equal(geometry.coordinates.length * 10, properties.max_confidence);
  }

  const bbox = [180, 90, -180, -90];
  const parts = bands ? geometry.coordinates : [geometry.coordinates];
  const features = parts.map((part, i) => {
    if (type === "Polygon") assert.equal(part.length, 1, "Review new inner rings");
    const line = type === "Polygon" ? counterclockwise(part[0]) : part;
    for (const [x, y] of line) {
      assert(Number.isFinite(x) && Math.abs(x) <= 180 && Number.isFinite(y) && Math.abs(y) <= 90);
      bbox[0] = Math.min(bbox[0], x);
      bbox[1] = Math.min(bbox[1], y);
      bbox[2] = Math.max(bbox[2], x);
      bbox[3] = Math.max(bbox[3], y);
    }
    return {
      type: "Feature",
      properties: bands ? { kind, confidence: (i + 1) * 10 } : { kind },
      geometry: { type, coordinates: type === "Polygon" ? [line] : line }
    };
  });

  return {
    entry: { id, kind, type, bbox },
    collection: {
      type: "FeatureCollection",
      source: `${raw}/geometry/${file}`,
      attribution: kind === "modern"
        ? "© OpenStreetMap contributors (ODbL 1.0) via OpenBible.info"
        : "OpenBible.info (CC BY 4.0)",
      features
    }
  };
}

const metadata = new Map((await load("data/geometry.jsonl")).trim().split("\n").map(line => {
  const source = JSON.parse(line);
  return [source.id, source];
}));
const places = atlas.places.filter(place => {
  const id = shapeId(place);
  if (!id) return false;
  assert(metadata.has(id), `Missing geometry ${id} for ${place.id}`);
  return metadata.get(id).geometry !== "probability";
});
const ids = [...new Set(places.map(shapeId))].sort();
assert.equal(places.length, 238);
assert.equal(ids.length, 187);

// Limit parallel requests and finish every download before publishing any file.
const shapes = new Map();
const queue = ids.values();
await Promise.all(Array.from({ length: 6 }, async () => {
  for (const id of queue) shapes.set(id, await makeShape(metadata.get(id)));
}));
const index = Object.fromEntries(places.map(place => [place.id, shapes.get(shapeId(place)).entry]));
await mkdir(destination, { recursive: true });
for (const id of ids) {
  await writeFile(`${destination}/${id}.json`, JSON.stringify(shapes.get(id).collection) + "\n");
}
await writeFile(`${destination}/index.json`, JSON.stringify(index) + "\n");
console.log(`Generated ${ids.length} shapes for ${places.length} places in ${destination}`);
