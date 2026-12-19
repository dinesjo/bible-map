import { swedishAddress } from "./sfb15.js";
import { booksSv, journeysSv, placesSv } from "./sv.js";

const units = {
  place: ["plats", "platser"], "mapped place": ["plats på kartan", "platser på kartan"],
  stop: ["stopp", "stopp"], "journey stop": ["stopp på resan", "stopp på resan"],
  reference: ["bibelställe", "bibelställen"], "verse reference": ["bibelställe", "bibelställen"],
  verse: ["vers", "verser"], record: ["post", "poster"],
  "source reference": ["källhänvisning", "källhänvisningar"],
  "scored source vote": ["poängsatt röst", "poängsatta röster"]
};

export function localeFor(language) {
  const sv = language === "sv";
  const numberFormat = new Intl.NumberFormat(sv ? "sv-SE" : "en-US");
  return {
    sv, language: sv ? "sv" : "en",
    /** @param {string} english @param {string} swedish */
    t: (english, swedish) => sv ? swedish : english,
    number: numberFormat.format,
    /** @param {number} n @param {string} unit */
    count(n, unit) {
      const label = sv && units[unit] ? units[unit][n === 1 ? 0 : 1] : unit + (n === 1 ? "" : "s");
      return numberFormat.format(n) + " " + label;
    }
  };
}

export function localizeRoutes(routes, language) {
  return routes.map(route => {
    const translation = journeysSv[route.id];
    if (!translation || language !== "sv") return route;
    return {
      ...route, ...translation, language,
      subtitle: route.locations.every(id => placesSv[id])
        ? route.locations.map(id => placesSv[id].name).join(", ")
        : route.subtitle
    };
  });
}

// Bible Gateway expects numerals for numbered Swedish books.
const ordinals = { Första: 1, Andra: 2, Tredje: 3, Fjärde: 4, Femte: 5 };
function numericTitle(name) {
  return name.replace(/^\S+(?= )/u, word => ordinals[word] || word);
}

export const swedishBookNames = Object.fromEntries(
  Object.entries(booksSv).map(([id, names]) => [id, [...new Set([...names, ...names.map(numericTitle)])]])
);

export function displayAddress(reference, language) {
  return (language === "sv" && swedishAddress(reference)) || reference;
}

export function addressText({ chapter, verse, endVerse }, separator = "–") {
  if (!Number.isInteger(chapter)) return "";
  const number = Number.isInteger(verse) ? ":" + verse : "";
  return " " + chapter + number + (endVerse ? separator + endVerse : "");
}

export function passageLink(reference, language) {
  const { bookId, bookLabel, readable } = reference;
  const swedish = language === "sv" && booksSv[bookId];
  const target = swedish && swedishAddress(reference);
  const version = target ? "SFB15" : "ESV";
  const book = target ? numericTitle(swedish[0]) : bookLabel;
  const address = target || reference;
  const passage = address.verse && book ? book + addressText(address, "-") : readable;
  return {
    version,
    label: swedish && address.verse ? swedish[1] + addressText(address) : readable,
    href: "https://www.biblegateway.com/passage/?search=" + encodeURIComponent(passage) + "&version=" + version
  };
}
