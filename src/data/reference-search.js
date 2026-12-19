import { normalizeReferenceQuery, referenceSearchValues, sourceOsis } from "./place-search.js";
import { displayAddress, passageLink } from "../locales/locale.js";

export function referenceMatchesSearch(reference, rawQuery, language = "en") {
  const osis = sourceOsis(rawQuery);
  if (osis) return reference.osis?.toLowerCase() === osis;
  const query = normalizeReferenceQuery(rawQuery);
  if (!query) return true;

  const { chapter, verse, endVerse } = displayAddress(reference, language);
  const matchesVerse = n => verse === n || endVerse === n;
  const verseOnly = String(rawQuery).trim().match(/^:\s*(\d+)$/);
  if (verseOnly) return matchesVerse(Number(verseOnly[1]));
  if (/^\d+$/.test(query)) return chapter === Number(query);
  const chapterVerse = query.match(/^(\d+) (\d+)$/);
  if (chapterVerse) {
    return chapter === Number(chapterVerse[1]) && matchesVerse(Number(chapterVerse[2]));
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ending = /\d$/.test(query) ? "(?= |$)" : "[\\p{L}]*(?= |$)";
  const beginning = /\p{L}/u.test(query) && /\d/.test(query) ? "^" : "(?:^| )";
  const pattern = new RegExp(`${beginning}${escapedQuery}${ending}`, "u");
  return [...referenceSearchValues(reference, language), reference.bookId, reference.testament]
    .some((value) => pattern.test(normalizeReferenceQuery(value)));
}

// Preserve an exact passage when the same abbreviation (e.g. Ps) has
// different numbers. Keep free text and cross-language searches intact.
export function switchedReferenceQuery(query, references, from, to) {
  if (sourceOsis(query)) return query;
  const normalized = normalizeReferenceQuery(query);
  if (!/\p{L}.* \d+ \d+$/u.test(normalized)) return query;
  for (const ref of references) {
    const source = displayAddress(ref, from);
    const target = displayAddress(ref, to);
    if (source.chapter === target.chapter && source.verse === target.verse && source.endVerse === target.endVerse) continue;
    if (!referenceSearchValues(ref, from).some(value => normalizeReferenceQuery(value) === normalized)) continue;
    if (referenceMatchesSearch(ref, query, to)) return query;
    return passageLink(ref, to).label;
  }
  return query;
}
