import { matchesNumericAddress, normalizeReferenceQuery, parseNumericAddress, referenceSearchValues, sourceOsis } from "./place-search.js";
import { addressText, displayAddress, passageLink } from "../locales/locale.js";

export function referenceMatchesSearch(reference, rawQuery, language = "en") {
  const osis = sourceOsis(rawQuery);
  if (osis) return reference.osis?.toLowerCase() === osis;
  const query = normalizeReferenceQuery(rawQuery);
  if (!query) return true;

  const address = displayAddress(reference, language);
  const verseOnly = String(rawQuery).trim().match(/^:\s*(\d+)$/);
  if (verseOnly) return [address.verse, address.endVerse].includes(Number(verseOnly[1]));
  if (/^\d+$/.test(query)) return address.chapter === Number(query);
  const numbers = parseNumericAddress(query);
  if (numbers) return matchesNumericAddress(address, numbers);

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ending = /\d$/.test(query) ? "(?= |$)" : "[\\p{L}]*(?= |$)";
  const beginning = /\p{L}/u.test(query) && /\d/.test(query) ? "^" : "(?:^| )";
  const pattern = new RegExp(`${beginning}${escapedQuery}${ending}`, "u");
  return [...referenceSearchValues(reference, language), reference.bookId, reference.testament]
    .some((value) => pattern.test(normalizeReferenceQuery(value)));
}

// Preserve an exact passage when the same abbreviation (e.g. Ps) has
// different numbers. Keep free text and cross-language searches intact.
export function switchedReferenceQuery(query, references, from, to, book = "all") {
  if (sourceOsis(query)) return query;
  const normalized = normalizeReferenceQuery(query);
  const address = normalized.match(/^(?:(.*\p{L}) )?(\d+ \d+(?: \d+)?)$/u);
  if (!address) return query;
  const named = Boolean(address[1]);
  if (!named && book === "all") return query;

  const numbers = parseNumericAddress(address[2]);
  let match;
  for (const ref of references) {
    if (!named && ref.bookId !== book) continue;
    if (!matchesNumericAddress(displayAddress(ref, from), numbers)) continue;
    if (named && !referenceMatchesSearch(ref, query, from)) continue;
    // A range endpoint can also be a separate verse. Never pick one
    // of two distinct source passages just because it came first.
    if (match && match.osis !== ref.osis) return query;
    match = ref;
  }
  if (!match || referenceMatchesSearch(match, query, to)) return query;
  return named ? passageLink(match, to).label : addressText(displayAddress(match, to)).trim();
}
