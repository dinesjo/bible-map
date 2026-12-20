import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const directory = new URL("../public/data/shapes/", import.meta.url);
const { places, source } = JSON.parse(await readFile(new URL("../openbible-places.json", directory)));
const index = JSON.parse(await readFile(new URL("index.json", directory)));
const entries = Object.values(index);
const assets = new Map(entries.map(entry => [entry.id, entry]));

test("shapes match the pinned candidate and omit proxy shapes for points", async () => {
  assert.equal(assets.size, 187);
  assert.deepEqual((await readdir(directory)).sort(), ["index.json", ...Array.from(assets.keys(), id => id + ".json")].sort());
  assert.equal(entries.length, 238);
  const counts = {};
  for (const place of places) {
    const entry = index[place.id];
    const r = place.bestIdentification.resolution;
    if (r.type === "river") assert.equal(entry?.type, "LineString", place.name);
    if (!entry) continue;
    assert.equal(r.lonlatType, "representative point");
    assert.equal(entry.id, r.preciseGeometryId || r.geometryId);
    assert.deepEqual(entry, assets.get(entry.id));
    const key = entry.kind + entry.type;
    counts[key] = (counts[key] || 0) + 1;
  }
  assert.deepEqual(counts, {
    modernLineString: 39, modernPolygon: 25,
    approximateLineString: 8, approximatePolygon: 72, regionPolygon: 94
  });
  assert.equal(index.a012705.id, "gbd7010"); // Nile
  assert.equal(index.ae686c9.id, "ga8da80"); // Jordan
  assert.equal(index.a562fcc.type, "Polygon"); // Sea of Galilee
  assert.equal(index.a9cf1e8.kind, "region"); // Galilee
  assert.equal(index.af301ca.kind, "region"); // Egypt
  assert.equal(index.ae50cf1, undefined); // radius around a proposed Sinai
  assert.equal(index.a05ebb7, undefined); // Rephidim, a campsite along a wadi
});

// Small local distances only. Compare the pin against the segments themselves,
// since an unrelated line can pass a bounding-box check.
function distanceToLineKm(place, line) {
  const scale = Math.cos(place.lat * Math.PI / 180);
  let nearest = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [x0, y0] = line[i - 1];
    const dx = (line[i][0] - x0) * scale;
    const dy = line[i][1] - y0;
    const x = (place.lng - x0) * scale;
    const y = place.lat - y0;
    const t = Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy || 1)));
    nearest = Math.min(nearest, Math.hypot(x - dx * t, y - dy * t));
  }
  return nearest * 111;
}

function contains(place, ring) {
  let inside = false;
  for (let i = 1; i < ring.length; i++) {
    const [x0, y0] = ring[i - 1];
    const [x1, y1] = ring[i];
    if ((y0 > place.lat) !== (y1 > place.lat)
        && place.lng < x0 + (x1 - x0) * (place.lat - y0) / (y1 - y0)) inside = !inside;
  }
  return inside;
}

test("GeoJSON files have matching extents, ordered confidence bands and geographic alignment", async () => {
  let vertices = 0;
  let features = 0;
  for (const [id, entry] of assets) {
    const collection = JSON.parse(await readFile(new URL(id + ".json", directory)));
    assert.equal(collection.type, "FeatureCollection");
    assert.ok(collection.source.includes(`/${source.commit}/geometry/${id}.`));
    assert.ok(collection.attribution.includes(entry.kind === "modern" ? "OpenStreetMap" : "OpenBible.info"));
    assert.ok(collection.features.length >= 1 && collection.features.length <= 9);
    if (entry.kind !== "region") assert.equal(collection.features.length, 1);
    const bbox = [180, 90, -180, -90];
    for (const [i, feature] of collection.features.entries()) {
      features++;
      assert.equal(feature.type, "Feature");
      assert.equal(feature.properties.kind, entry.kind);
      assert.equal(feature.properties.confidence, entry.kind === "region" ? (i + 1) * 10 : undefined);
      assert.equal(feature.geometry.type, entry.type);
      const polygon = entry.type === "Polygon";
      const line = polygon ? feature.geometry.coordinates[0] : feature.geometry.coordinates;
      assert.ok(line.length >= (polygon ? 4 : 2), id);
      if (polygon) assert.deepEqual(line[0], line.at(-1), id);
      for (const [x, y] of line) {
        vertices++;
        assert.ok(Number.isFinite(x) && Math.abs(x) <= 180 && Number.isFinite(y) && Math.abs(y) <= 90);
        bbox[0] = Math.min(bbox[0], x);
        bbox[1] = Math.min(bbox[1], y);
        bbox[2] = Math.max(bbox[2], x);
        bbox[3] = Math.max(bbox[3], y);
      }
      if (i !== 0) continue; // outermost band
      for (const place of places.filter(p => index[p.id]?.id === id)) {
        if (polygon) assert.ok(contains(place, line), place.name);
        else assert.ok(distanceToLineKm(place, line) < (entry.kind === "modern" ? 2 : 4), place.name);
      }
    }
    assert.deepEqual(entry.bbox, bbox, id);
  }
  assert.equal(features, 646);
  assert.equal(vertices, 237914);
});

test("the Nile note describes the separation between the course and the mouth marker", async () => {
  const nile = places.find(p => p.id === "a012705");
  const file = new URL(index[nile.id].id + ".json", directory);
  const course = JSON.parse(await readFile(file)).features[0].geometry.coordinates;
  const mouth = course.at(-1);
  assert.deepEqual(mouth, [30.371279, 31.458954]);
  assert.equal(Math.round(distanceToLineKm(nile, course) * 10), 8);
});
