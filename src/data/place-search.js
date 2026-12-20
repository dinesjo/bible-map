import { locationSv } from "../locales/location-sv.js";
import { addressText, displayAddress, swedishBookNames } from "../locales/locale.js";
import { journeysSv, nameNotesSv, placesSv, typesSv } from "../locales/sv.js";
import { bookOrder, storyRoutes } from "./atlas-data.js";

const FIELD_PRIORITY = {
  name: 0,
  alias: 20,
  modern: 40,
  book: 55,
  reference: 60,
  alternative: 80,
  type: 100,
  journey: 110
};

const REASON_LABELS = {
  name: "Place name",
  alias: "Also named",
  modern: "Modern place",
  book: "Bible book",
  reference: "Bible reference",
  alternative: "Alternative candidate",
  type: "Place type",
  journey: "Guide"
};

const SWEDISH_REASONS = {
  name: "Platsnamn", alias: "Även kallad", modern: "Nutida plats", book: "Bibelbok",
  reference: "Bibelställe", alternative: "Alternativ plats", type: "Platstyp", journey: "Guide"
};

const IDENTITY_FIELDS = new Set(["name", "alias"]);
const IGNORED_QUERY_TOKENS = new Set(["and", "in", "of", "the"]);

export function normalizeSearchText(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .replace(/[\u2018\u2019\u02bc']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("en");
}

function titleCase(value) {
  return String(value || "").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function pluralize(count, singular) {
  return `${count.toLocaleString("en-US")} ${singular}${count === 1 ? "" : "s"}`;
}

function referenceDisplay(reference) {
  const book = reference.bookLabel || reference.bookId || "Bible";
  if (!Number.isInteger(reference.chapter)) return book;
  const verse = Number.isInteger(reference.verse) ? `:${reference.verse}` : "";
  return `${book} ${reference.chapter}${verse}`;
}

function compactBookAlias(value) {
  return String(value || "").replace(/\s+/g, "");
}

function addEntry(entries, seen, kind, value, { searchValues = [], detail = "", weight = 0, osis, address } = {}) {
  const displayValue = String(value || "").trim();
  if (!displayValue) return;

  const normalizedValues = [...new Set(
    [displayValue, ...searchValues]
      .map(normalizeSearchText)
      .filter(Boolean)
  )];
  if (!normalizedValues.length) return;

  const key = `${kind}|${normalizedValues.join("|")}`;
  if (seen.has(key)) return;
  seen.add(key);
  entries.push({
    kind,
    label: REASON_LABELS[kind],
    value: displayValue,
    detail,
    normalizedValues,
    ...(osis && { osis: osis.toLowerCase() }),
    ...(address && { address }),
    priority: FIELD_PRIORITY[kind],
    weight
  });
}

export function createPlaceSearchIndex(place, { displayName = place?.name || "", routes = [], language = "en" } = {}) {
  const sv = language === "sv";
  const localized = placesSv[place.id];
  const entries = [];
  const seen = new Set();
  const canonicalNames = [displayName, place?.name, place?.name?.replace(/ \d+$/, ""), localized?.name].filter(Boolean);
  addEntry(entries, seen, "name", displayName || place?.name, { searchValues: canonicalNames });

  const canonicalNormalized = new Set(canonicalNames.map(normalizeSearchText));
  for (const alias of localized?.aliases || nameNotesSv[place.id]?.aliases || []) addEntry(entries, seen, "alias", alias);
  Object.entries(place?.translationNameCounts || {})
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en"))
    .forEach(([name, count]) => {
      if (canonicalNormalized.has(normalizeSearchText(name))) return;
      addEntry(entries, seen, "alias", name, { weight: -count });
    });

  const modernName = place?.bestIdentification?.modern?.name || place?.bestIdentification?.name;
  if (modernName && !canonicalNormalized.has(normalizeSearchText(modernName))) {
    const translated = locationSv(modernName);
    addEntry(entries, seen, "modern", sv ? translated : modernName, { searchValues: [modernName, translated] });
  }

  const bookCounts = new Map();
  (place?.referenceDetails || []).forEach((reference) => {
    const bookId = reference.bookId || "";
    const bookLabel = reference.bookLabel || bookId;
    const bookKey = normalizeSearchText(bookId || bookLabel);
    if (bookKey) {
      const current = bookCounts.get(bookKey) || { bookId, bookLabel, count: 0 };
      current.count += 1;
      bookCounts.set(bookKey, current);
    }

    const [label, ...searchValues] = referenceSearchValues(reference, language);
    const { chapter, verse, endVerse } = displayAddress(reference, language);
    addEntry(entries, seen, "reference", label, {
      searchValues, osis: reference.osis,
      address: { bookId, chapter, verse, endVerse }
    });
  });

  [...bookCounts.values()]
    .sort((a, b) => b.count - a.count || a.bookLabel.localeCompare(b.bookLabel, "en"))
    .forEach((book) => {
      const labels = swedishBookNames[book.bookId] || [];
      addEntry(entries, seen, "book", sv && labels.length ? labels[0] : book.bookLabel, {
        searchValues: [
          book.bookId, book.bookLabel, ...labels, ...labels.map(compactBookAlias),
          compactBookAlias(book.bookId),
          compactBookAlias(book.bookLabel)
        ],
        detail: sv ? `${book.count} ${book.count === 1 ? "bibelställe" : "bibelställen"}` : pluralize(book.count, "reference"),
        weight: -book.count
      });
    });

  (place?.alternatives || []).forEach((candidate) => {
    const candidateName = candidate.modern?.name || candidate.name || candidate.description;
    if (!candidateName) return;
    const normalizedCandidate = normalizeSearchText(candidateName);
    if (canonicalNormalized.has(normalizedCandidate) || normalizedCandidate === normalizeSearchText(modernName)) return;
    const translated = locationSv(candidateName);
    addEntry(entries, seen, "alternative", sv ? translated : candidateName, {
      searchValues: [candidate.name, candidate.modern?.name, candidateName, translated],
      detail: !sv && candidate.confidence ? `${titleCase(candidate.confidence)} confidence` : ""
    });
  });

  (place?.types || []).forEach((type) => {
    addEntry(entries, seen, "type", sv ? typesSv[type] || titleCase(type) : titleCase(type), { searchValues: [type, typesSv[type]] });
  });

  routes.forEach((route) => {
    const stopIndex = route.locations?.indexOf(place?.id) ?? -1;
    if (stopIndex === -1) return;
    const guide = storyRoutes.find(item => item.id === route.id);
    const names = guide?.stops.find(stop => stop.id === place.id)?.name;
    for (const name of Object.values(names || {})) {
      if (!canonicalNormalized.has(normalizeSearchText(name))) addEntry(entries, seen, "alias", name);
    }
    addEntry(entries, seen, "journey", route.title, {
      searchValues: [journeysSv[route.id]?.title, guide?.title],
      detail: sv ? `Stopp ${stopIndex + 1} av ${route.locations.length}` : `Stop ${stopIndex + 1} of ${route.locations.length}`,
      weight: stopIndex
    });
  });

  if (sv) entries.forEach(entry => { entry.label = SWEDISH_REASONS[entry.kind]; });
  return entries;
}

// Canonical dotted IDs always address the imported record. Human-readable
// chapter and verse queries follow the current translation instead.
const osisBooks = new Set(bookOrder.map(id => id.replaceAll(" ", "").toLowerCase()));
export function sourceOsis(value) {
  const match = String(value).trim().toLowerCase().match(/^([1-3]?[a-z]+)\.\d+\.\d+$/);
  return match && osisBooks.has(match[1]) ? match[0] : null;
}

export function normalizeReferenceQuery(value) {
  return normalizeSearchText(String(value ?? "")
    .replace(/(\p{L})(\d)/gu, "$1 $2")
    .replace(/([1-5])(?=\p{L})/gu, "$1 "));
}

// Keep ambiguous abbreviations such as Ps in the displayed numbering.
// Unambiguous titles like Psalms and Psaltaren work in either interface.
export function referenceSearchValues(reference, language) {
  const english = [referenceDisplay(reference), reference.readable, reference.osis].filter(Boolean);
  const names = swedishBookNames[reference.bookId] || [];
  const target = displayAddress(reference, "sv");
  const translated = names.map(name => name + addressText(target));
  if (target.endVerse) {
    translated.push(...names.map(name => name + addressText({ chapter: target.chapter, verse: target.endVerse })));
  }
  const [primary, other] = language === "sv" ? [translated, english] : [english, translated];
  if (target.chapter === reference.chapter && target.verse === reference.verse && !target.endVerse) {
    return primary.concat(other);
  }
  const book = value => normalizeReferenceQuery(value).replace(/( \d+)+$/, "");
  const used = new Set(primary.map(book));
  return primary.concat(other.filter(value => !used.has(book(value))));
}

export function parseNumericAddress(query) {
  const match = query.match(/^(\d+) (\d+)(?: (\d+))?$/);
  return match && { chapter: Number(match[1]), verse: Number(match[2]), endVerse: match[3] && Number(match[3]) };
}

// Compare bare addresses with the displayed numbering, never with a
// translated search alias or with the last two numbers of a range.
export function matchesNumericAddress({ chapter, verse, endVerse }, numbers) {
  if (chapter !== numbers.chapter) return false;
  if (numbers.endVerse !== undefined) return verse === numbers.verse && endVerse === numbers.endVerse;
  return verse === numbers.verse || endVerse === numbers.verse;
}

function hasNumericEdgeCollision(value, start, query) {
  const before = value[start - 1] || "";
  const after = value[start + query.length] || "";
  return (/^\p{N}/u.test(query) && /\p{N}/u.test(before))
    || (/\p{N}$/u.test(query) && /\p{N}/u.test(after));
}

function validPhraseIndex(value, query) {
  let start = value.indexOf(query);
  while (start !== -1) {
    if (!hasNumericEdgeCollision(value, start, query)) return start;
    start = value.indexOf(query, start + 1);
  }
  return -1;
}

function matchQuality(value, query) {
  if (value === query) return 0;
  const phraseIndex = validPhraseIndex(value, query);
  if (phraseIndex === 0) return 4;
  if (value.split(" ").some((word) => word.startsWith(query) && !hasNumericEdgeCollision(word, 0, query))) return 7;
  if (phraseIndex !== -1) return 10;
  return null;
}

function compareEntryMatches(a, b) {
  if (a.score !== b.score) return a.score - b.score;
  if (a.entry.weight !== b.entry.weight) return a.entry.weight - b.entry.weight;
  return a.entry.value.localeCompare(b.entry.value, "en", { sensitivity: "base" });
}

function identityPrefixQuality(value, query) {
  if (value === query) return 0;
  if (/^\p{N}+$/u.test(query)) return value.startsWith(query) ? 4 : null;
  if (value.split(" ").some((word) => word.startsWith(query) && !hasNumericEdgeCollision(word, 0, query))) return 4;
  return null;
}

function bestEntryMatch(entries, query, { identityPrefixOnly = query.length <= 2 } = {}) {
  const matches = [];
  const namedReference = /\p{L}/u.test(query) && looksLikeReferenceQuery(query);
  entries.forEach((entry) => {
    let quality = null;
    entry.normalizedValues.forEach((value) => {
      // "Ob 1:1" must not find Job. "Joh 1:1" must not find 1 Joh.
      if (namedReference && entry.kind === "reference" && !value.startsWith(query)) return;
      const nextQuality = identityPrefixOnly
        ? (value === query
          ? 0
          : IDENTITY_FIELDS.has(entry.kind) ? identityPrefixQuality(value, query) : null)
        : matchQuality(value, query);
      if (nextQuality !== null && (quality === null || nextQuality < quality)) quality = nextQuality;
    });
    if (quality === null) return;
    // The displayed name is first. Keep other-language exact hits above prefixes.
    if (entry.kind === "name" && quality === 0 && entry.normalizedValues[0] !== query) quality = 1;
    matches.push({ entry, score: entry.priority + quality });
  });
  return matches.sort(compareEntryMatches)[0] || null;
}

function reasonForEntry(entry) {
  return {
    kind: entry.kind,
    label: entry.label,
    value: entry.value,
    detail: entry.detail
  };
}

function uniqueEntryMatches(matches) {
  const seen = new Set();
  return matches.filter((match) => {
    const key = `${match.entry.kind}|${normalizeSearchText(match.entry.value)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function queryTerms(query) {
  const tokens = query.split(" ").filter(Boolean);
  const terms = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (IGNORED_QUERY_TOKENS.has(token) || (tokens.length > 1 && token === "i")) continue;
    const nextToken = tokens[index + 1];
    if (/^[1-5]$/.test(token) && /^\p{L}+$/u.test(nextToken || "")) {
      terms.push(`${token} ${nextToken}`);
      index += 1;
      continue;
    }
    terms.push(token);
  }
  return terms;
}

function looksLikeReferenceQuery(query) {
  const tokens = query.split(" ").filter(Boolean);
  if (tokens.length >= 2 && tokens.every((token) => /^\p{N}+$/u.test(token))) return true;
  return /^(?:[1-5]\s*)?\p{L}+(?:\s+\p{L}+)*\s+\p{N}+(?:\s+\p{N}+)?$/u.test(query);
}

export function matchPlaceSearch(entries, rawQuery) {
  const query = normalizeReferenceQuery(rawQuery);
  if (!query) return null;
  const terms = queryTerms(query);
  if (!terms.length) return null;

  const osis = sourceOsis(rawQuery);
  if (osis) {
    const entry = entries.find(item => item.osis === osis);
    return entry ? { query, score: entry.priority, tieBreaker: entry.weight, reasons: [reasonForEntry(entry)] } : null;
  }

  // Keep the matching books so changing the book filter can reuse this index
  // without attributing another book's verse to the selected book.
  const numbers = parseNumericAddress(query);
  if (numbers) {
    const reasonsByBook = new Map();
    for (const entry of entries) {
      if (!entry.address || !matchesNumericAddress(entry.address, numbers)) continue;
      reasonsByBook.set(entry.address.bookId, reasonForEntry(entry));
    }
    if (!reasonsByBook.size) return null;
    return {
      query, score: FIELD_PRIORITY.reference, tieBreaker: 0,
      reasons: [reasonsByBook.values().next().value], reasonsByBook
    };
  }

  const directMatch = bestEntryMatch(entries, query);
  if (directMatch) {
    return {
      query,
      score: directMatch.score,
      tieBreaker: directMatch.entry.weight,
      reasons: [reasonForEntry(directMatch.entry)]
    };
  }

  // A book-plus-number query is reference-shaped. Requiring one reference
  // entry to match prevents unrelated verse numbers from satisfying it across
  // several fields (for example, "2 Kings 5:12").
  if (looksLikeReferenceQuery(query)) return null;

  const termMatches = terms.map((term) => bestEntryMatch(entries, term));
  if (termMatches.some((match) => !match)) return null;

  const uniqueMatches = uniqueEntryMatches(termMatches).sort(compareEntryMatches);
  const crossFieldPenalty = terms.length > 1 ? 200 : 0;
  return {
    query,
    score: crossFieldPenalty + uniqueMatches.reduce((total, match) => total + match.score, 0),
    tieBreaker: uniqueMatches.reduce((total, match) => total + match.entry.weight, 0),
    reasons: uniqueMatches.map((match) => reasonForEntry(match.entry))
  };
}
