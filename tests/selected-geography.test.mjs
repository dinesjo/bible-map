import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { comparisonFor, separationKm } from "../src/data/location-comparison.js";
import { geographyLoader, shapeBounds } from "../src/ui/selected-geography.js";

const data = path => JSON.parse(readFileSync(new URL("../public/data/" + path + ".json", import.meta.url)));
const { places } = data("openbible-places");
const index = data("shapes/index");

test("comparisons are tied to the selected record and must have distinct map points", () => {
  const cana = places.find(p => p.id === "a031bda");
  const second = comparisonFor(cana, "ma43757");
  assert.equal(second.name, "Kefr Kenna");
  assert.ok(Math.abs(separationKm(cana, second) - 9) < 0.1);
  assert.equal(comparisonFor(cana, cana.bestIdentification.modernId), null);
  assert.equal(comparisonFor(cana, null), null);
  assert.equal(comparisonFor(cana, "m8c21f0"), null);
  const same = places.find(p => p.id === "a8e4a15");
  assert.equal(comparisonFor(same, "m8c21f0"), null);
});

test("the initial Nile view frames Egypt while full extent includes the upstream reach", () => {
  const place = places.find(p => p.id === "a012705");
  const entry = index[place.id];
  const initial = shapeBounds(place, entry);
  const full = shapeBounds(place, entry, true);
  assert.equal(initial[0][1], 22);
  assert.ok(full[0][1] < 16);
  assert.equal(full[0][1], entry.bbox[1]);
  assert.deepEqual(initial[1], full[1]);
  assert.ok(initial[1][1] >= place.lat);
});

test("a stale Nile response cannot overwrite a lake or leave a layer after clearing", async t => {
  let release;
  const delayed = new Promise(resolve => { release = resolve; });
  const calls = [];
  let drawn;
  const map = { getSource: () => ({ setData(value) { drawn = value; } }) };
  const select = geographyLoader(map, id => calls.push(id));
  t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("index.json")) return Response.json(index);
    if (url.endsWith("gbd7010.json")) await delayed;
    return Response.json(data(url.slice(6, -5)));
  });
  select("a012705");
  await setImmediate();
  select("a562fcc");
  await setImmediate();
  release();
  await setImmediate();
  assert.deepEqual(calls, ["a562fcc"]);
  assert.equal(drawn.features[0].geometry.type, "Polygon");
  select(null);
  assert.equal(drawn.features.length, 0);
});

test("a malformed extent never reaches the camera or triggers a geometry download", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ a012705: { ...index.a012705, bbox: [0, null, 1, 2] } }));
  const calls = [];
  const select = geographyLoader({ getSource: () => ({ setData() {} }) }, (id, result) => calls.push([id, result]));
  select("a012705");
  await setImmediate();
  assert.deepEqual(calls, [["a012705", { failed: true }]]);
  assert.equal(fetch.mock.callCount(), 1);
});
