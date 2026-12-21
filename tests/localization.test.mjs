import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { bookOrder, storyRoutes } from "../src/data/atlas-data.js";
import { createPlaceSearchIndex, matchPlaceSearch } from "../src/data/place-search.js";
import { locationSv } from "../src/locales/location-sv.js";
import { suggestPlaceNames } from "../src/data/search-suggestions.js";
import { referenceMatchesSearch, switchedReferenceQuery } from "../src/data/reference-search.js";
import { orderAtlasPlaces } from "../src/data/place-order.js";
import { booksSv, placesSv, typesSv, journeysSv, nameNotesSv, precisionSv } from "../src/locales/sv.js";
import { addressText, displayAddress, localeFor, localizeRoutes, passageLink, stopPassages } from "../src/locales/locale.js";
import { placeContext } from "../src/data/place-context.js";

const { places } = JSON.parse(await readFile(new URL("../public/data/openbible-places.json", import.meta.url)));
const byId = new Map(places.map(p => [p.id, p]));
const route = storyRoutes.find(item => item.id === "jesus_galilee_route");

test("the Swedish layer covers every journey, introduction and map type using canonical IDs", () => {
  assert.deepEqual(Object.keys(booksSv), bookOrder);
  assert.deepEqual(new Set(Object.keys(typesSv)), new Set(places.flatMap(p => p.types)));
  for (const id of Object.keys(placesSv)) assert.ok(byId.has(id), id);
  for (const id of Object.keys(journeysSv)) assert.ok(storyRoutes.some(r => r.id === id), id);
  const local = localizeRoutes(storyRoutes, "sv").find(r => r.id === route.id);
  assert.deepEqual(local.locations, route.locations);
  assert.deepEqual(local.stops.map(stop => stop.name || placesSv[stop.id].name), ["Nasaret", "Kana", "Kapernaum", "Galileiska sjön", "Nain", "Gennesaret", "Betsaida"]);
  assert.equal(route.title, "Jesus in Galilee");
  assert.deepEqual(new Set(Object.keys(journeysSv)), new Set(storyRoutes.map(r => r.id)));
  const stops = new Set(storyRoutes.flatMap(r => r.locations));
  assert.equal(stops.size, 52);
  assert.equal(new Set([...stops, ...Object.keys(placeContext)]).size, 58);
  for (const id of new Set([...stops, ...Object.keys(placeContext)])) {
    assert.ok(placesSv[id].summary, id);
    assert.ok(placeContext[id].summary, id);
    const place = byId.get(id);
    const preview = place.verseCount <= 12 ? place.references : placesSv[id].references ?? placeContext[id]?.references;
    assert.ok(preview?.length, id);
    for (const name of preview) {
      const ref = place.referenceDetails.find(r => r.readable === name);
      assert.equal(passageLink(ref, "sv").version, "SFB15", name);
      assert.equal(passageLink(ref, "en").version, "ESV", name);
    }
  }
});

test("both search languages work in both interfaces without changing reference identity", () => {
  const place = byId.get("af2161c");
  const verse = place.referenceDetails.find(r => r.readable === "Luke 4:31");
  for (const language of ["en", "sv"]) {
    const index = createPlaceSearchIndex(place, { language, routes: localizeRoutes(storyRoutes, language) });
    for (const q of ["Kapernaum", "Kafarnaum", "Capernaum", "Jesus i Galileen", "Jesus in Galilee", "Kapernaum i Galileen"]) {
      assert.ok(matchPlaceSearch(index, q), q);
    }
    for (const q of ["Lukasevangeliet 4:31", "Luk 4:31", "Lukas 4:31", "Luke 4:31"]) {
      assert.ok(matchPlaceSearch(index, q), q);
      assert.ok(referenceMatchesSearch(verse, q), q);
    }
    assert.equal(matchPlaceSearch(index, "Luk 4:3"), null);
  }
  assert.equal(verse.readable, "Luke 4:31");
  const gen = { bookId: "Gen", chapter: 12, verse: 8 };
  assert.ok(referenceMatchesSearch(gen, "1 Mos 12:8"));
  assert.equal(referenceMatchesSearch(gen, "2 Mos 12:8"), false);
});

test("Swedish links use Bible Gateway's numeric book prefix and fall back to ESV when unverified", () => {
  const refs = byId.get("a15257a").referenceDetails;
  const david = refs.find(r => r.readable === "2 Sam 5:5");
  assert.equal(new URL(passageLink(david, "sv").href).searchParams.get("search"), "2 Samuelsboken 5:5");
  const psalm = refs.find(r => r.readable === "Ps 51:18");
  assert.equal(passageLink(psalm, "sv").label, "Ps 51:20");
  assert.equal(passageLink(psalm, "en").label, "Ps 51:18");
  for (const ref of [{ ...psalm, osis: undefined }, { ...psalm, osis: "Ps.51.1", verse: 1, readable: "Ps 51:1" }]) {
    assert.equal(passageLink(ref, "sv").version, "ESV");
    assert.equal(passageLink(ref, "sv").href, passageLink(ref, "en").href);
  }
});

test("Swedish plurals and alphabetic order", () => {
  assert.equal(localeFor("sv").count(1, "reference"), "1 bibelställe");
  assert.equal(localeFor("sv").count(6, "journey stop"), "6 stopp på resan");
  assert.equal(localeFor("en").count(6, "journey stop"), "6 journey stops");
  const names = ["Ö", "Å", "Ä", "Z"].map(name => ({ name }));
  assert.deepEqual(orderAtlasPlaces(names, { order: "name", language: "sv" }).map(p => p.name), ["Z", "Å", "Ä", "Ö"]);
});

test("each pinned reference has a reviewed SFB15 destination and the original ESV link", () => {
  const sources = new Set();
  const targets = new Set();
  const changed = new Set();
  let associations = 0;
  for (const place of places) {
    const precision = place.bestIdentification.modern.precision.description;
    assert.ok(precisionSv[precision] || /^\d+ (?:m|km)$/.test(precision), precision);
    for (const ref of place.referenceDetails) {
      const en = passageLink(ref, "en");
      const sv = passageLink(ref, "sv");
      assert.equal(en.version, "ESV");
      assert.equal(en.label, ref.readable);
      const params = new URL(sv.href).searchParams;
      assert.equal(params.get("version"), "SFB15", ref.osis);
      const target = params.get("search");
      assert.ok(!/^(Första|Andra|Tredje|Fjärde|Femte) /.test(target), target);
      sources.add(ref.osis);
      targets.add(target);
      if (!target.endsWith(` ${ref.chapter}:${ref.verse}`)) {
        changed.add(ref.osis);
        associations++;
      }
    }
  }
  assert.equal(sources.size, 5552);
  assert.equal(changed.size, 88);
  assert.equal(associations, 128);
  assert.equal(targets.size, sources.size);
});

test("numbering changes apply to both search surfaces, including chapter boundaries", () => {
  const cases = [
    ["Ps.51.18", "Ps 51:20", "Ps 51:18", "Psaltaren 51:20"],
    ["Num.12.16", "4 Mos 13:1", "4 Mos 12:16", "4 Moseboken 13:1"],
    ["1Sam.23.29", "1 Sam 24:1", "1 Sam 23:29", "1 Samuelsboken 24:1"],
    ["1Sam.20.42", "1 Sam 20:42–43", "1 Sam 20:41", "1 Samuelsboken 20:42-43"],
    ["Song.6.13", "Höga V 6:12", "Höga V 6:13", "Höga Visan 6:12"]
  ];
  for (const [osis, label, wrong, destination] of cases) {
    const ref = places.flatMap(p => p.referenceDetails).find(r => r.osis === osis);
    const index = createPlaceSearchIndex({ referenceDetails: [ref] }, { language: "sv" });
    assert.ok(referenceMatchesSearch(ref, osis, "sv"), osis);
    assert.ok(matchPlaceSearch(index, osis), osis);
    const link = passageLink(ref, "sv");
    assert.equal(link.label, label);
    assert.equal(new URL(link.href).searchParams.get("search"), destination);
    for (const query of [label, destination, ...(osis === "1Sam.20.42" ? ["1 Sam 20:43"] : [])]) {
      assert.ok(referenceMatchesSearch(ref, query, "sv"), query);
      assert.ok(matchPlaceSearch(index, query), query);
    }
    assert.equal(referenceMatchesSearch(ref, wrong, "sv"), false, wrong);
    assert.equal(matchPlaceSearch(index, wrong), null, wrong);
    const number = label.split(" ").at(-1).split("–")[0];
    assert.ok(referenceMatchesSearch(ref, number, "sv"));
    assert.ok(referenceMatchesSearch(ref, ":" + number.split(":")[1], "sv"));
    assert.ok(referenceMatchesSearch(ref, ref.readable, "en"));
  }
});

test("split Swedish passages include both endpoints and preserve the source on language changes", () => {
  const refs = places.flatMap(p => p.referenceDetails);
  for (const [osis, book, title, chapter, start, end] of [
    ["Jer.25.22", "Jer", "Jeremia", 25, 21, 22],
    ["Luke.1.26", "Luk", "Lukasevangeliet", 1, 26, 27],
    ["Luke.23.50", "Luk", "Lukasevangeliet", 23, 50, 51],
    ["Acts.24.18", "Apg", "Apostlagärningarna", 24, 18, 19]
  ]) {
    const ref = refs.find(r => r.osis === osis);
    const index = createPlaceSearchIndex({ referenceDetails: [ref] }, { language: "sv" });
    const link = passageLink(ref, "sv");
    assert.equal(link.label, `${book} ${chapter}:${start}–${end}`);
    assert.equal(new URL(link.href).searchParams.get("search"), `${title} ${chapter}:${start}-${end}`);
    for (const verse of [start, end, `${start}–${end}`]) {
      for (const query of [`${chapter}:${verse}`, `${book} ${chapter}:${verse}`]) {
        assert.ok(matchPlaceSearch(index, query), query);
        assert.ok(referenceMatchesSearch(ref, query, "sv"), query);
        const en = switchedReferenceQuery(query, [ref], "sv", "en", ref.bookId);
        assert.ok(referenceMatchesSearch(ref, en, "en"), en);
      }
    }
    assert.equal(matchPlaceSearch(index, `${start}:${end}`), null);
  }
  const jer = refs.filter(r => ["Jer.25.21", "Jer.25.22"].includes(r.osis));
  assert.equal(switchedReferenceQuery("25:21", jer, "sv", "en", "Jer"), "25:21");
  assert.equal(switchedReferenceQuery("Jer 25:21", jer.reverse(), "sv", "en"), "Jer 25:21");
});

test("bare addresses follow displayed numbering and switch only with a book selected", () => {
  for (const { referenceDetails } of places) {
    for (const ref of referenceDetails) {
      const sv = addressText(displayAddress(ref, "sv")).trim();
      const en = addressText(ref).trim();
      if (sv === en) continue;
      for (const [from, to, query, other] of [["sv", "en", sv, en], ["en", "sv", en, sv]]) {
        const index = createPlaceSearchIndex({ referenceDetails: [ref] }, { language: from });
        assert.ok(matchPlaceSearch(index, query), ref.osis);
        assert.equal(Boolean(matchPlaceSearch(index, other)), referenceMatchesSearch(ref, other, from), ref.osis);
        assert.equal(switchedReferenceQuery(query, referenceDetails, from, to), query);
        const switched = switchedReferenceQuery(query, referenceDetails, from, to, ref.bookId);
        assert.ok(referenceMatchesSearch(ref, switched, to), ref.osis);
        assert.equal(switchedReferenceQuery(ref.osis, referenceDetails, from, to, ref.bookId), ref.osis);
      }
    }
  }
});

test("compact Swedish references match a whole book designation", () => {
  for (const [bookId, query] of [
    ["Gen", "1Mos12:8"], ["Gen", "1 Moseboken 12:8"], ["Deut", "5Mos12:8"], ["John", "Joh12:8"],
    ["Acts", "Apg12:8"], ["1 Cor", "1Kor 12:8"], ["1 Cor", "1 Korinthierbrevet 12:8"]
  ]) {
    const ref = { bookId, chapter: 12, verse: 8 };
    for (const language of ["en", "sv"]) {
      assert.ok(matchPlaceSearch(createPlaceSearchIndex({ referenceDetails: [ref] }, { language }), query), query);
      assert.ok(referenceMatchesSearch(ref, query, language), query);
    }
  }
  for (const [bookId, query] of [["Job", "Ob 1:1"], ["Jonah", "Nah 1:1"], ["1 John", "Joh 1:1"], ["1 Thess", "Hes 1:1"]]) {
    const ref = { bookId, chapter: 1, verse: 1, readable: bookId + " 1:1" };
    assert.equal(matchPlaceSearch(createPlaceSearchIndex({ referenceDetails: [ref] }), query), null, query);
    assert.equal(referenceMatchesSearch(ref, query), false, query);
  }
});

test("Swedish coverage preserves the four unresolved biblical place identities and the source language", () => {
  const missing = places.filter(p => !placesSv[p.id]);
  assert.equal(places.length - missing.length, 1279);
  assert.deepEqual(missing.filter(p => p.verseCount).map(p => p.name).sort(), [
    "Elonbeth-hanan", "Galilee 2", "Gebim", "Trogyllium"
  ]);
  assert.equal(places.filter(p => placesSv[p.id]).reduce((sum, p) => sum + p.verseCount, 0), 8643);
  for (const p of missing.filter(p => p.verseCount)) assert.ok(nameNotesSv[p.id]?.note, p.name);
  for (const id of Object.keys(nameNotesSv)) assert.ok(byId.has(id), id);
  const galilee = byId.get("a4e39f6");
  assert.ok(matchPlaceSearch(createPlaceSearchIndex(galilee), "Galileen"));
  assert.equal(placesSv[galilee.id], undefined);
  assert.equal(Object.values(placesSv).filter(p => p.summary).length, 58);
  for (const [id, entry] of Object.entries(placesSv)) {
    assert.ok(entry.name.trim(), id);
    for (const ref of entry.references || []) assert.ok(byId.get(id).references.includes(ref), id + " " + ref);
  }
  assert.equal(placesSv.a041bb3.name, "Samaria");
  assert.equal(placesSv.a282dce.name, "Samarien");
  assert.equal(storyRoutes.find(r => r.id === "jesus_final_route").locations[1], "aaf03fa");
  assert.equal(storyRoutes.find(r => r.id === "exodus_route").locations.at(-1), "a231f80");
  assert.equal(byId.get("af301ca").name, "Egypt");
  for (const [language, displayName, query] of [["sv", "Kapernaum", "Capernuam"], ["en", "Capernaum", "Kapernuam"]]) {
    const searchIndex = createPlaceSearchIndex(byId.get("af2161c"), { displayName, language });
    assert.equal(suggestPlaceNames([{ searchIndex }], query)[0], displayName);
  }
});

test("geographical descriptions distinguish historical labels, modern sites and distances", () => {
  assert.equal(locationSv("Beyond the River"), "Området på andra sidan floden");
  assert.equal(locationSv("within 10 km of Mount Carmel"), "Inom 10 km från Karmel");
  assert.equal(locationSv("about 15 km around Afula"), "Cirka 15 km runt Afula");
  assert.equal(locationSv("in the region between Lachish and Gath"), "I området mellan Lakish och Gat");
  assert.equal(locationSv("along Wadi el Esh"), "Längs Wadi el Esh");
  assert.equal(locationSv("Tell Balatah"), "Tell Balatah");
  for (const place of places) {
    for (const item of [place.bestIdentification, ...place.alternatives]) {
      const description = locationSv(item.description);
      if (description) assert.doesNotMatch(description, /\b(?:within|between|around|the|of|along|about)\b/, item.description);
    }
  }
});

test("each displayed name, alias and passage can be found on its own record in both languages", () => {
  for (const language of ["en", "sv"]) {
    for (const place of places) {
      const english = place.name.replace(/ \d+$/, "");
      const local = placesSv[place.id];
      const displayName = language === "sv" && local ? local.name : english;
      const entries = createPlaceSearchIndex(place, { displayName, language });
      const names = [english, local?.name, ...local?.aliases || [], ...nameNotesSv[place.id]?.aliases || []];
      for (const name of names.filter(Boolean)) assert.ok(matchPlaceSearch(entries, name), place.id + " " + name);

      const indexed = new Map(entries.filter(e => e.kind === "reference").map(e => [e.osis, e]));
      for (const ref of place.referenceDetails) {
        const query = passageLink(ref, language).label;
        const entry = indexed.get(ref.osis.toLowerCase());
        assert.ok(entry && matchPlaceSearch([entry], query), place.id + " " + query);
        assert.ok(referenceMatchesSearch(ref, query, language), query);
      }
    }
  }
});

test("every stop opens its own readings in both editions without changing atlas references", () => {
  let readings = 0;
  let extended = 0;
  for (const { stops } of storyRoutes) {
    for (const stop of stops) {
      const source = byId.get(stop.id).referenceDetails;
      const passages = stopPassages(stop, source);
      assert.deepEqual(passages.map(ref => ref.readable), stop.references);
      assert.ok(passages.length);
      for (const passage of passages) {
        readings++;
        if (passage.readingEnds) extended++;
        for (const [language, version, i] of [["sv", "SFB15", 1], ["en", "ESV", 0]]) {
          const { href, label } = passageLink(passage, language);
          const params = new URL(href).searchParams;
          assert.equal(params.get("version"), version);
          const end = passage.readingEnds?.[i];
          const address = addressText(displayAddress(passage, language));
          const suffix = end ? address + "–" + end : address;
          assert.ok(label.endsWith(suffix), label);
          assert.ok(params.get("search").endsWith(suffix.replace("–", "-")), href);
        }
      }
      assert.ok(source.every(ref => !ref.readingEnds));
    }
  }
  assert.equal(readings, 86);
  assert.equal(extended, 57);
});

test("extended passages can differ at both ends between SFB15 and ESV", () => {
  const ref = byId.get("a15257a").referenceDetails.find(item => item.osis === "Ps.51.18");
  const [reading] = stopPassages({ references: [ref.readable], ranges: { [ref.readable]: [19, 21] } }, [ref]);
  assert.equal(new URL(passageLink(reading, "en").href).searchParams.get("search"), "Psalms 51:18-19");
  assert.equal(new URL(passageLink(reading, "sv").href).searchParams.get("search"), "Psaltaren 51:20-21");
  assert.equal(passageLink(reading, "sv").label, "Ps 51:20–21");
});

test("guide-specific names find the same ancient record in either interface", () => {
  for (const language of ["sv", "en"]) {
    const routes = localizeRoutes(storyRoutes, language);
    for (const { stops } of storyRoutes) {
      for (const { id, name } of stops) {
        if (!name) continue;
        const index = createPlaceSearchIndex(byId.get(id), { language, routes });
        for (const label of Object.values(name)) assert.ok(matchPlaceSearch(index, label), label);
      }
    }
  }
});

// A reimport can keep the same record counts while changing an identification.
// Compare against the reviewed table, which is deliberately outside the importer.
test("guide order, readings and leading candidate data match the editorial review", async () => {
  const records = ["Guide\tStopp\tPlats\tSFB15\tPlace\tESV\tOpenBible\tLat\tLon\tPunkttyp\tFörstahandsval\tPoäng\tAndrahandsval\tPoäng för andra förslaget"];
  for (const route of storyRoutes) {
    for (const [index, stop] of route.stops.entries()) {
      const place = byId.get(stop.id);
      const readings = stopPassages(stop, place.referenceDetails);
      const labels = language => readings.map(ref => passageLink(ref, language).label).join(", ");
      const candidate = place.bestIdentification;
      const other = place.alternatives[0];
      records.push([
        journeysSv[route.id].title, index + 1, stop.name?.sv || placesSv[place.id].name, labels("sv"),
        stop.name?.en || place.name.replace(/ \d+$/, ""), labels("en"),
        place.id, place.lat, place.lng, candidate.resolution.lonlatType,
        candidate.modernId, candidate.locationScore, other?.modernId || "–", other?.locationScore ?? "–"
      ].join("\t"));
    }
  }
  const reviewed = await readFile(new URL("../docs/guide-review.tsv", import.meta.url), "utf8");
  assert.deepEqual(records, reviewed.trimEnd().split(/\r?\n/));
});
