import { journeyContent } from "./journey-content.js";

export const OPENBIBLE_SOURCE_COMMIT = "7eb18a5ee62f27b9b93bd6689ea272d76dd23b8f";
export const OPENBIBLE_SOURCE_NAME = "OpenBible.info Bible Geocoding Data";
export const OPENBIBLE_LICENSE = "CC BY 4.0";
export const DEFAULT_SELECTED_PLACE_ID = "a15257a";

export const FALLBACK_MAP_BOUNDS = [[-8.5, 10.2], [69.0, 46.2]];

export const bookOrder = [
  "Gen", "Exod", "Lev", "Num", "Deut", "Josh", "Judg", "Ruth",
  "1 Sam", "2 Sam", "1 Kgs", "2 Kgs", "1 Chr", "2 Chr", "Ezra", "Neh", "Esth",
  "Job", "Ps", "Prov", "Eccl", "Song", "Isa", "Jer", "Lam", "Ezek", "Dan",
  "Hos", "Joel", "Amos", "Obad", "Jonah", "Mic", "Nah", "Hab", "Zeph", "Hag", "Zech", "Mal",
  "Matt", "Mark", "Luke", "John", "Acts", "Rom", "1 Cor", "2 Cor", "Gal", "Eph", "Phil", "Col",
  "1 Thess", "2 Thess", "1 Tim", "2 Tim", "Titus", "Phlm", "Heb", "Jas",
  "1 Pet", "2 Pet", "1 John", "2 John", "3 John", "Jude", "Rev"
];

export const testamentMeta = {
  OT: { label: "Old Testament" },
  NT: { label: "New Testament" }
};

export const confidenceMeta = {
  high: {
    label: "High",
    range: "500+",
    color: "#2f7476",
    soft: "rgba(47, 116, 118, 0.22)"
  },
  medium: {
    label: "Medium",
    range: "200-499",
    color: "#ba8843",
    soft: "rgba(186, 136, 67, 0.24)"
  },
  low: {
    label: "Low",
    range: "1-199",
    color: "#a7633c",
    soft: "rgba(167, 99, 60, 0.22)"
  },
  unknown: {
    label: "Unknown",
    range: "0 or below",
    color: "#71786e",
    soft: "rgba(113, 120, 110, 0.22)"
  }
};

const routeColors = {
  abraham_route: "#b07b3d",
  exodus_route: "#9a5a41",
  kingdom_route: "#69734c",
  exile_route: "#7a5f87",
  jesus_galilee_route: "#2e7b89",
  jesus_final_route: "#2f7476",
  peter_coast_route: "#4b688e",
  coast_route: "#446c79",
  paul_levant_route: "#4b688e",
  aegean_route: "#596a9c"
};

export const storyRoutes = Object.entries(journeyContent).map(([id, guide]) => ({
  id,
  color: routeColors[id],
  kind: guide.kind,
  title: guide.title.en,
  description: guide.description.en,
  locations: guide.stops.map(stop => stop.id),
  stops: guide.stops
}));
