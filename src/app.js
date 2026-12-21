import { PlaceList } from "./components/place-list";
import { mount } from "./components/mount";
import { Toolbar, JourneyMenu } from "./components/toolbar";
import { UpdateNotice } from "./components/update-notice";
import { Filters, ActiveFilters } from "./components/filters";
import { About } from "./components/about";
import { detailTabs, PlacePanel } from "./components/reader";
import { PlaceIndex } from "./components/place-index";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  DEFAULT_SELECTED_PLACE_ID,
  FALLBACK_MAP_BOUNDS,
  bookOrder,
  confidenceMeta,
  storyRoutes as englishRoutes,
  testamentMeta
} from "./data/atlas-data.js";
import { coordinateKey, coordinateStacks, groupPlacesByCoordinate } from "./data/coordinate-groups.js";
import {
  DEFAULT_MAP_VIEW_ID,
  ATLAS_STYLE_URL,
  MAP_VIEW_QUERY_PARAM,
  createMapViewOverlay,
  mapViewById,
  normalizeMapViewId,
  serializedMapViewId
} from "./data/map-views.js";
import { createPlaceSearchIndex, matchPlaceSearch, normalizeSearchText, sourceOsis } from "./data/place-search.js";
import { locationSv } from "./locales/location-sv.js";
import { referenceMatchesSearch, switchedReferenceQuery } from "./data/reference-search.js";
import { addressText, displayAddress, localeFor, localizeRoutes, stopPassages } from "./locales/locale.js";
import { booksSv, nameNotesSv, placesSv, precisionSv, typesSv } from "./locales/sv.js";
import { bindShell } from "./locales/shell.js";
import { identificationNotes } from "./data/identification-notes.js";
import { comparisonFor, separationKm } from "./data/location-comparison.js";
import { addGeographyLayers, geographyLoader, shapeBounds, comparisonMarkers } from "./ui/selected-geography.js";
import { placeContext } from "./data/place-context.js";
import { illustrationFor } from "./data/place-illustrations.js";
import { suggestPlaceNames } from "./data/search-suggestions.js";
import { createJourneyMapData, placesInJourney, clusterJourneyStops } from "./data/journey-map.js";
import { placeMatchesFilters, placeFilterFacets } from "./data/place-filters.js";
import { normalizePlaceOrder, orderAtlasPlaces } from "./data/place-order.js";
import { CAMERA_QUERY_PARAM, parseMapCamera, serializeMapCamera } from "./data/map-camera.js";
import { applyAtlasLabelTheme, applyAtlasMapTheme, applyBiblicalLabelTheme } from "./ui/map-theme.js";
import { ATLAS_SOURCE as SOURCE_ID, ATLAS_STACK_SOURCE as COORDINATE_STACK_SOURCE_ID, ATLAS_CLUSTER_MAX_ZOOM as CLUSTER_MAX_ZOOM, ATLAS_LAYERS, clusterLabel, atlasSource, atlasLayers, atlasHitRadius, atlasClusterHitRadius, atlasStackHitRadius } from "./ui/atlas-layers.js";
import { JOURNEY_LINE_SOURCE as ROUTE_LINE_SOURCE_ID, JOURNEY_STOP_SOURCE as ROUTE_STOP_SOURCE_ID, JOURNEY_STOP_HIT_LAYER as ROUTE_STOP_HIT_LAYER_ID, journeyGroupLabel, journeyLayers } from "./ui/journey-layers.js";

let maplibregl;
const COMPACT_LANDSCAPE_MEDIA_QUERY = "(min-width: 500px) and (max-height: 500px)";
const MOBILE_MEDIA_QUERY = "(max-width: 760px), (max-height: 500px)";
const languageKey = "bible-map.language";
function requestedLanguage() {
  const language = new URLSearchParams(location.search).get("lang");
  if (language === "en" || language === "sv") return language;
  try { return localStorage.getItem(languageKey) === "sv" ? "sv" : "en"; }
  catch { return "en"; }
}

let locale = localeFor(requestedLanguage());
const getLocale = () => locale;
const t = (english, swedish) => locale.t(english, swedish);
let storyRoutes = localizeRoutes(englishRoutes, locale.language);
let collator = new Intl.Collator(locale.language, { sensitivity: "base" });
const updateShell = bindShell(document);
document.documentElement.lang = locale.language;
updateShell(locale);
const state = {
  testament: "all",
  book: "all",
  confidence: "all",
  type: "all",
  route: null,
  search: "",
  mapView: DEFAULT_MAP_VIEW_ID,
  selectedId: window.matchMedia(MOBILE_MEDIA_QUERY).matches ? null : DEFAULT_SELECTED_PLACE_ID,
  detailTab: "overview",
  comparison: null,
  referenceBook: "all",
  referenceSearch: "",
  referenceLimit: 160,
  placeListLimit: 160,
  placeOrder: "auto",
  placeSheet: "peek",
  journeyGuideOpen: false
};

const {
  singleHit: HIT_LAYER_ID, label: LABEL_LAYER_ID,
  clusterHit: CLUSTER_HIT_LAYER_ID, stackHit: COORDINATE_STACK_HIT_LAYER_ID
} = ATLAS_LAYERS;
const confidenceOrder = ["high", "medium", "low", "unknown"];
const REFERENCE_PAGE_SIZE = 160;
const PLACE_LIST_PAGE_SIZE = 160;
const sheetStates = ["peek", "full"];
const SCROLL_EDGE_THRESHOLD = 3;
const DISMISS_DRAG_ACTIVATION = 8;
const DISMISS_DRAG_DISTANCE = 92;
const DISMISS_DRAG_VELOCITY = 0.62;
const MOBILE_PLACE_DOCK_HEIGHT = 76;
const URL_STATE_PARAMS = ["lang", "place", "route", "q", "testament", "book", "confidence", "type", "tab", "compare", MAP_VIEW_QUERY_PARAM, CAMERA_QUERY_PARAM];
const mapViewOverlays = ["relief", "satellite"].map(createMapViewOverlay);
const scrollEdgeConfigs = [
  { selector: ".filter-stack", axis: "y" },
  { selector: ".book-row", axis: "y" },
  { selector: ".character-grid", axis: "y" },
  { selector: ".about-content", axis: "y" },
  { selector: ".place-list", axis: "y" },
  { selector: ".route-menu-options", axis: "y" }
];

const updateToolbar = mount(".atlas-bar", Toolbar, getLocale);
updateToolbar({ onLanguage: changeLanguage });
const renderUpdateNotice = mount("#appUpdate", UpdateNotice, getLocale);
renderUpdateNotice({ onReload: reloadCurrentView });
const updateJourneyMenu = mount("#routeMenu", JourneyMenu, getLocale);
const updateFilters = mount(".filter-stack", Filters, getLocale);
const updatePanel = mount("#detailCard", PlacePanel, getLocale);
const updateList = mount("#placeList", PlaceList, getLocale);
const updateIndex = mount("#mapFallback", PlaceIndex, getLocale);

const routePicker = document.getElementById("routePicker");
const routePickerButton = document.getElementById("routePickerButton");
const routeMenu = document.getElementById("routeMenu");
const routeMenuScrim = document.getElementById("routeMenuScrim");
const detailCard = document.getElementById("detailCard");
const placeList = document.getElementById("placeList");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const searchClear = document.getElementById("searchClear");
const placesSearchForm = document.getElementById("placesSearchForm");
const placesSearchInput = document.getElementById("placesSearchInput");
const placesSearchClear = document.getElementById("placesSearchClear");
const placesKicker = document.getElementById("placesKicker");
const placesTitle = document.getElementById("placesTitle");
const placesContextNote = document.getElementById("placesContextNote");
const summaryText = document.getElementById("summaryText");
const visibleCount = document.getElementById("visibleCount");
const activeFilterCount = document.getElementById("activeFilterCount");
const listCounter = document.getElementById("listCounter");
const updateActiveFilters = mount("#activeFilters", ActiveFilters, getLocale);
const updateAbout = mount("#aboutContent", About, getLocale);
const compassReset = document.getElementById("compassReset");
const zoomIn = document.getElementById("zoomIn");
const zoomOut = document.getElementById("zoomOut");
const zoomHome = document.getElementById("zoomHome");
const clearFilters = document.getElementById("clearFilters");
const filterDone = document.getElementById("filterDone");
const mapFallback = document.getElementById("mapFallback");
const mapLoadStatus = document.getElementById("mapLoadStatus");
const filterToggle = document.getElementById("filterToggle");
const filterPanel = document.getElementById("filterPanel");
const filterClose = document.getElementById("filterClose");
const placesToggle = document.getElementById("placesToggle");
const placesPanel = document.getElementById("placesPanel");
const placesClose = document.getElementById("placesClose");
const placesListTools = document.getElementById("placesListTools");
const placesContextRow = document.getElementById("placesContextRow");
const placesClearFilters = document.getElementById("placesClearFilters");
const placeOrderSelect = document.getElementById("placeOrderSelect");
const placesBackdrop = document.getElementById("placesBackdrop");
const mapViewSwitcher = document.getElementById("mapViewSwitcher");
const mapViewInputs = [...mapViewSwitcher.querySelectorAll("input[name='mapView']")];
const mapViewStatus = document.getElementById("mapViewStatus");
const mapViewFullMessage = document.getElementById("mapViewFullMessage");
const mapViewCompactMessage = document.getElementById("mapViewCompactMessage");
const mapViewDismiss = document.getElementById("mapViewDismiss");
const mapStage = document.querySelector(".map-stage");
const leaveJourney = document.getElementById("leaveJourney");
const comparisonExit = document.getElementById("comparisonExit");
const mapLegendBody = document.getElementById("mapLegendBody");
const mapLegend = mapLegendBody.closest("details");
// The journey key replaces the contents of the legend, so retain the
// original bound nodes to render either language again.
const atlasLegendNodes = [...mapLegendBody.childNodes];
const keyboardHint = mapLegendBody.querySelector(".map-keyboard-hint");
const placesMapPanel = document.querySelector(".map-panel");
const aboutToggle = document.getElementById("aboutToggle");
const aboutPanel = document.getElementById("aboutPanel");
const aboutClose = document.getElementById("aboutClose");
const aboutContent = document.getElementById("aboutContent");
const shareButton = document.getElementById("shareButton");
const shareButtonText = document.getElementById("shareButtonText");
const shareStatus = document.getElementById("shareStatus");
const drawerScrim = document.getElementById("drawerScrim");
const placeDetailScrim = document.getElementById("placeDetailScrim");
const inspectorPanel = document.getElementById("inspectorPanel");
const mobilePlaceSummary = document.getElementById("mobilePlaceSummary");
const mobilePlaceSummaryTitle = document.getElementById("mobilePlaceSummaryTitle");
const mobilePlaceSummaryMeta = document.getElementById("mobilePlaceSummaryMeta");
const mobilePlaceSummaryAction = document.getElementById("mobilePlaceSummaryAction");
const placesPanelAnchor = document.createComment("places-panel-anchor");
const placesBackdropAnchor = document.createComment("places-backdrop-anchor");
const inspectorPanelAnchor = document.createComment("inspector-panel-anchor");
const placeDetailScrimAnchor = document.createComment("place-detail-scrim-anchor");
const routeMenuAnchor = document.createComment("route-menu-anchor");
const filterPanelAnchor = document.createComment("filter-panel-anchor");
const aboutPanelAnchor = document.createComment("about-panel-anchor");
const drawerScrimAnchor = document.createComment("drawer-scrim-anchor");
const sheetModalSiblings = [
  document.querySelector(".atlas-bar"),
  document.querySelector(".map-panel"),
  inspectorPanel
].filter(Boolean);
const placeDetailModalSiblings = [
  document.querySelector(".atlas-bar"),
  document.querySelector(".map-panel")
].filter(Boolean);
const placesModalSiblings = [
  document.querySelector(".atlas-bar"),
  document.querySelector(".map-strip"),
  inspectorPanel,
  ...[...mapStage.children].filter((element) => element !== placesPanel && element !== placesBackdrop)
].filter(Boolean);
const mapStageTabIndex = mapStage.getAttribute("tabindex");
const routeModalSiblings = [
  document.querySelector(".atlas-bar"),
  document.querySelector(".map-panel"),
  inspectorPanel
].filter(Boolean);

let map = null;
let mapLoaded = false;
let fallbackTimer = 0;
let openDrawer = null;
let drawerReturnFocus = null;
let sourceMeta = null;
let allPlaces = [];
const sharedSwedishNames = new Set();
let bookLabelsById = new Map();
let placesById = new Map();
let visiblePlacesCache = [];
let mapDataRevision = 0;
let mapFrameIntent = null;
let loadGeography;
let geography = null;
let proposalMarkers = [];
let journeyStopFeatures = [];
let journeyMarkerZoom = null;
let cameraUrlActive = false;
let cameraState = null;
let restoringHistoryView = false;
let activeSearchQuery = null;
let searchMatchesById = new Map();
let detailPlaceId = null;
let detailScrollPositions = new Map();
let placeListRenderKey = "";
let placeListObserver = null;
let summaryAnnouncementTimer = 0;
const composingSearchInputs = new WeakSet();
const configuredMapCanvases = new WeakSet();
let dismissDrag = null;
let viewportUpdateFrame = 0;
let scrollEdgeResizeObserver = null;
const scrollEdgeObservedElements = new Set();
let activeCoordinateStackKey = null;
let overlayHistoryActive = false;
let overlayHistoryBaseId = null;
let overlayHistoryReleasePending = false;
let overlayHistorySyncPaused = false;
let closingOverlayFromHistory = false;
let suppressNextOverlayPop = false;
let pendingUrlMode = null;
let restoringUrlState = false;
let urlStateReady = false;
let urlFramePending = false;
let selectedPlaceUrlActive = false;
let shareFeedbackTimer = 0;
let mobileLayoutActive = isMobileLayout();
let pendingMapViewSourceId = null;
const failedMapViewSourceIds = new Set();
const dragExcludedSelector = [
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "summary",
  "[role='button']",
  "[contenteditable='true']"
].join(",");

placesPanel.before(placesPanelAnchor);
placesBackdrop.before(placesBackdropAnchor);
inspectorPanel.before(inspectorPanelAnchor);
placeDetailScrim.before(placeDetailScrimAnchor);
routeMenu.before(routeMenuAnchor);
filterPanel.before(filterPanelAnchor);
aboutPanel.before(aboutPanelAnchor);
drawerScrim.before(drawerScrimAnchor);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function iconMarkup(name, className = "") {
  const classes = ["ui-icon", className].filter(Boolean).join(" ");
  return `<svg class="${escapeHtml(classes)}" aria-hidden="true" focusable="false"><use href="#icon-${escapeHtml(name)}"></use></svg>`;
}

function externalLinkMarkup(label, href, className = "") {
  const classes = ["external-link", className].filter(Boolean).join(" ");
  return `
    <a class="${escapeHtml(classes)}" href="${escapeHtml(href)}" target="_blank" rel="noreferrer">
      <span>${escapeHtml(label)}</span>
      ${iconMarkup("external", "external-link-icon")}
      <span class="sr-only">${t("opens in a new tab", "öppnas i en ny flik")}</span>
    </a>
  `;
}

function bookSort(a, b) {
  const aIndex = bookOrder.indexOf(a);
  const bIndex = bookOrder.indexOf(b);
  const safeA = aIndex === -1 ? Number.MAX_SAFE_INTEGER : aIndex;
  const safeB = bIndex === -1 ? Number.MAX_SAFE_INTEGER : bIndex;
  if (safeA !== safeB) return safeA - safeB;
  return collator.compare(a, b);
}

function placeById(id) {
  return placesById.get(id) || null;
}

function getActiveRoute() {
  return state.route ? storyRoutes.find((route) => route.id === state.route) || null : null;
}

function confidenceWeight(confidence) {
  return Math.max(0, confidenceOrder.length - confidenceOrder.indexOf(confidence));
}

function typeLabel(type) {
  if (locale.sv && typesSv[type]) return typesSv[type];
  const labels = { "district in settlement": "City district", special: "Other feature" };
  return labels[type] || (type ? type.charAt(0).toUpperCase() + type.slice(1) : "Place");
}

function placeTypeLabel(place) {
  return place.types.map(typeLabel).join(" / ") || "Place";
}

function placeNameParts(place) {
  const name = String(place?.name || "");
  const match = name.match(/^(.+?)\s+(\d+)$/);
  if (!match) return { name, variant: null };
  return { name: match[1].trim(), variant: match[2] };
}

function displayPlaceName(place) {
  return getActiveRoute()?.stops.find(stop => stop.id === place.id)?.name || atlasPlaceName(place);
}

function atlasPlaceName(place) {
  return (locale.sv && placesSv[place.id]?.name) || placeNameParts(place).name;
}

function placeVariantLabel(place) {
  const { variant } = placeNameParts(place);
  if (!variant && !(locale.sv && sharedSwedishNames.has(displayPlaceName(place)))) return "";
  const first = place.referenceDetails?.[0];
  return first ? `${t("First reference", "Första bibelstället")}: ${bookLabel(first)}${addressText(displayAddress(first, locale.language))}` : t("Related historical record", "Relaterad historisk plats");
}

function accessiblePlaceName(place) {
  const displayName = displayPlaceName(place);
  const variant = placeVariantLabel(place);
  return variant ? `${displayName}, ${variant}` : displayName;
}

function confidenceLabel(confidence) {
  const meta = confidenceMeta[confidence] || confidenceMeta.unknown;
  return locale.sv ? ({ high: "Hög", medium: "Medelhög", low: "Låg", unknown: "Okänd" })[confidence] || "Okänd" : meta.label;
}

function testamentLabel(key) {
  return locale.sv ? ({ OT: "Gamla testamentet", NT: "Nya testamentet" })[key] : testamentMeta[key]?.label;
}

function bookLabel(reference) {
  return (locale.sv && booksSv[reference.bookId]?.[0]) || reference.bookLabel || reference.bookId;
}

function preparePlaces(places) {
  sharedSwedishNames.clear();
  if (locale.sv) {
    // Different English names may have a common Swedish form, e.g. Cana and Kanah.
    const seen = new Set();
    for (const place of places) {
      const name = atlasPlaceName(place);
      if (seen.has(name)) sharedSwedishNames.add(name);
      seen.add(name);
    }
  }
  allPlaces = places.map((place) => ({
    ...place,
    searchIndex: createPlaceSearchIndex(place, {
      displayName: atlasPlaceName(place),
      routes: storyRoutes, language: locale.language
    })
  }));
  placesById = new Map(allPlaces.map((place) => [place.id, place]));
  bookLabelsById = new Map(allPlaces.flatMap((place) => (place.referenceDetails || []).map((reference) => [reference.bookId, bookLabel(reference)])));
  activeSearchQuery = null;
  searchMatchesById = new Map();
}

function uniqueBooks() {
  return [...new Set(allPlaces.flatMap((place) => place.books))].sort(bookSort);
}

function uniqueTypes() {
  const counts = new Map();
  allPlaces.forEach((place) => {
    place.types.forEach((type) => counts.set(type, (counts.get(type) || 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return collator.compare(a[0], b[0]);
    })
    .map(([type, count]) => ({ type, count }));
}

function ensureSearchMatches() {
  const query = sourceOsis(state.search) || normalizeSearchText(state.search);
  if (query === activeSearchQuery) return query;

  activeSearchQuery = query;
  searchMatchesById = new Map();
  if (!query) return query;

  allPlaces.forEach((place) => {
    const match = matchPlaceSearch(place.searchIndex, query);
    if (match) searchMatchesById.set(place.id, match);
  });
  return query;
}

function activeSearchLabel() {
  const query = state.search.trim();
  return normalizeSearchText(query) ? query : "";
}

function matchesPlaceFilters(place) {
  return placeMatchesFilters(place, state);
}

function matchesSearch(place, book = state.book) {
  if (!activeSearchQuery) return true;
  const match = searchMatchesById.get(place.id);
  return Boolean(match && (book === "all" || !match.reasonsByBook || match.reasonsByBook.has(book)));
}

function matchesFilters(place) {
  ensureSearchMatches();
  return matchesPlaceFilters(place) && matchesSearch(place);
}

function getVisiblePlaces() {
  const search = ensureSearchMatches();
  const route = getActiveRoute();
  const filtered = placesInJourney(allPlaces.filter(matchesFilters), route);
  visiblePlacesCache = route ? filtered : orderAtlasPlaces(filtered, {
    order: state.placeOrder, searchMatches: search ? searchMatchesById : null, nameForPlace: displayPlaceName, language: locale.language
  });
  return visiblePlacesCache;
}

function normalizeSelection(visiblePlaces) {
  if (state.selectedId === null) return;
  if (visiblePlaces.some((place) => place.id === state.selectedId)) return;
  if (isMobileLayout()) {
    rememberDetailScroll();
    state.selectedId = null;
    return;
  }
  rememberDetailScroll();

  const route = getActiveRoute();
  if (route) {
    const routeCandidate = route.locations.find((id) => visiblePlaces.some((place) => place.id === id));
    if (routeCandidate) {
      state.selectedId = routeCandidate;
      return;
    }
  }

  state.selectedId = visiblePlaces[0]?.id || null;
}

function getActiveFilterTokens({ includeSearch = true } = {}) {
  const tokens = [];
  if (state.testament !== "all") tokens.push(testamentLabel(state.testament));
  if (state.book !== "all") tokens.push(bookLabelsById.get(state.book) || state.book);
  if (state.confidence !== "all") tokens.push(`${confidenceLabel(state.confidence)} ${t("confidence", "säkerhet")}`);
  if (state.type !== "all") tokens.push(typeLabel(state.type));
  const query = activeSearchLabel();
  if (includeSearch && query) tokens.push(`"${query}"`);
  return tokens;
}

function hasActivePlaceFilters() {
  return state.testament !== "all"
    || state.book !== "all"
    || state.confidence !== "all"
    || state.type !== "all";
}

function syncSearchControls() {
  if (searchInput.value !== state.search) searchInput.value = state.search;
  if (placesSearchInput.value !== state.search) placesSearchInput.value = state.search;
  searchClear.hidden = !state.search.trim();
  placesSearchClear.hidden = !state.search.trim();
  const placeholder = getActiveRoute() ? t("Search this guide", "Sök i guiden") : t("Place or Bible reference", "Plats eller bibelställe");
  const width = searchForm.clientWidth;
  searchInput.placeholder = width < 225 ? t("Search", "Sök") : width < 420 || getActiveRoute() ? placeholder : t("Search places or Bible references", "Sök plats eller bibelställe");
  placesSearchInput.placeholder = placeholder;
  document.querySelector('label[for="searchInput"]').textContent = getActiveRoute() ? t("Search this guide", "Sök i guiden") : t("Search places or Bible references", "Sök plats eller bibelställe");
  document.querySelector('label[for="placesSearchInput"]').textContent = getActiveRoute() ? t("Search guide stops", "Sök bland guidens stopp") : t("Search current places", "Sök bland aktuella platser");
}

function resetPlaceFilters({ fitMap = false } = {}) {
  state.testament = "all";
  state.book = "all";
  state.confidence = "all";
  state.type = "all";
  renderAll();
  if (fitMap) fitCurrentPlaces(true);
}

function resetSearchAndFilters({ fitMap = false, focusSearch = false } = {}) {
  activeCoordinateStackKey = null;
  state.search = "";
  resetPlaceFilters({ fitMap });
  if (focusSearch) searchInput.focus();
}

function resetCurrentContext() {
  const route = getActiveRoute();
  resetSearchAndFilters({ fitMap: !route });
  if (route) handleRouteSelection(route.id);
}

function revealSearchResults() {
  activeCoordinateStackKey = null;
  setDrawer("places", true);
  requestAnimationFrame(() => {
    if (openDrawer !== "places") return;
    (selectedPlaceListRow() || placeList.querySelector("[data-place], [data-search-suggestion], #emptyListReset") || placesClose).focus({ preventScroll: true });
  });
}

function submitSearch(sourceInput = searchInput) {
  activeCoordinateStackKey = null;
  state.search = sourceInput.value;
  const query = activeSearchLabel();
  if (!query) state.search = "";
  renderAll();
  updateSummaryAnnouncement(visiblePlacesCache, { immediate: true });

  if (!query) {
    sourceInput.blur();
    return;
  }
  const visiblePlaces = visiblePlacesCache;
  revealSearchResults();
  if (!visiblePlaces.length) {
    return;
  }

  if (visiblePlaces.length === 1) {
    selectPlace(visiblePlaces[0].id, { focusMap: true });
    return;
  }

  if (mapLoaded && map) {
    focusOnLocations(visiblePlaces.map((place) => place.id), true);
  }
}

function updatePlaceSearch(value) {
  activeCoordinateStackKey = null;
  state.search = value;
  renderAll({ summaryImmediate: false });
}

function handleSearchFocus() {
  searchForm.classList.add("is-expanded");
  if (!isMobileLayout()) return;

  if (!routeMenu.hidden) closeRouteMenu(false);
  if (openDrawer) closeDrawers();
  if (state.placeSheet !== "peek") {
    setPlaceSheetState("peek", { animate: false });
  }

  requestAnimationFrame(() => {
    if (!openDrawer && routeMenu.hidden && document.activeElement !== searchInput) {
      searchInput.focus({ preventScroll: true });
    }
  });
}

function featureForPlace(place, coordinateGroups = groupPlacesByCoordinate([place])) {
  const selected = place.id === state.selectedId;
  const stackCount = coordinateGroups.get(coordinateKey(place))?.length || 1;
  const labelPriority = selected
    ? 2000
    : Math.min(place.verseCount, 180)
      + confidenceWeight(place.confidence) * 40
      + (place.types.includes("settlement") ? 26 : 0);

  return {
    type: "Feature",
    id: place.id,
    properties: {
      id: place.id,
      key: coordinateKey(place),
      name: displayPlaceName(place),
      confidence: place.confidence,
      confidenceLabel: confidenceLabel(place.confidence),
      type: place.types[0] || "place",
      typeLabel: typeLabel(place.types[0]),
      books: place.books.slice(0, 3).map(id => (locale.sv && booksSv[id]?.[1]) || id).join(" / "),
      verseCount: place.verseCount,
      selected,
      labelPriority,
      stackCount
    },
    geometry: {
      type: "Point",
      coordinates: [place.lng, place.lat]
    }
  };
}

function featureForCoordinateStack(stack) {
  const selectedPlace = stack.places.find((place) => place.id === state.selectedId);
  const selected = Boolean(selectedPlace);
  const representative = stack.places[0];

  return {
    type: "Feature",
    id: stack.key,
    properties: {
      key: stack.key,
      count: stack.places.length,
      selectedName: selectedPlace ? displayPlaceName(selectedPlace) : "",
      selected
    },
    geometry: {
      type: "Point",
      coordinates: [representative.lng, representative.lat]
    }
  };
}

function featureCollection(features = []) {
  return { type: "FeatureCollection", features };
}

function datasetBounds(withMargin = 0) {
  const bounds = sourceMeta?.bounds || FALLBACK_MAP_BOUNDS;
  return [
    [bounds[0][0] - withMargin, bounds[0][1] - withMargin],
    [bounds[1][0] + withMargin, bounds[1][1] + withMargin]
  ];
}

function isMobileLayout() {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function motionDuration(duration) {
  return prefersReducedMotion() ? 0 : duration;
}

function scrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}

function blurActiveMobileControl() {
  if (!isMobileLayout()) return false;
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || active === document.body) return false;
  if (!active.matches("input, textarea, select, [contenteditable='true']")) return false;
  active.blur();
  return true;
}

function blurActiveMobileControlIn(container) {
  if (!isMobileLayout() || !container) return false;
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !container.contains(active)) return false;
  return blurActiveMobileControl();
}

function syncViewportMetrics() {
  if (isMobileLayout()) {
    document.documentElement.style.removeProperty("--app-viewport-height");
    return;
  }

  document.documentElement.style.setProperty("--app-viewport-height", `${Math.round(window.innerHeight)}px`);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function capturePointer(element, pointerId) {
  try {
    element.setPointerCapture?.(pointerId);
    return true;
  } catch {
    return false;
  }
}

function releasePointer(element, pointerId) {
  try {
    element.releasePointerCapture?.(pointerId);
  } catch {
    // Pointer capture can be absent for synthetic or canceled pointer streams.
  }
}

function resetDetailScroll() {
  detailCard.scrollTop = 0;
  syncDetailScrollState();
}

function detailScrollKey(placeId = detailPlaceId, tab = state.detailTab) {
  return placeId && detailTabs.includes(tab) ? `${placeId}:${tab}` : "";
}

function rememberDetailScroll(placeId = detailPlaceId, tab = state.detailTab) {
  const key = detailScrollKey(placeId, tab);
  if (!key) return;
  detailScrollPositions.set(key, detailCard.scrollTop);
}

function restoreDetailScroll(placeId = detailPlaceId, tab = state.detailTab) {
  const key = detailScrollKey(placeId, tab);
  const savedScroll = key ? detailScrollPositions.get(key) : null;
  if (!Number.isFinite(savedScroll)) return false;

  requestAnimationFrame(() => {
    const maxScroll = Math.max(0, detailCard.scrollHeight - detailCard.clientHeight);
    detailCard.scrollTop = clamp(savedScroll, 0, maxScroll);
    syncDetailScrollState();
  });
  return true;
}

function keepFocusedDetailControlVisible(control) {
  const alignControl = () => {
    if (!control.isConnected || document.activeElement !== control) return;
    control.scrollIntoView({
      block: "center",
      inline: "nearest",
      behavior: scrollBehavior()
    });
    syncDetailScrollState();
  };

  window.requestAnimationFrame(() => window.requestAnimationFrame(alignControl));
  window.setTimeout(alignControl, 180);
  window.setTimeout(alignControl, 360);
}

function handleDetailFocusIn(event) {
  if (!isMobileLayout()) return;
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.matches("input, textarea, select")) return;

  if (openDrawer) closeDrawers();
  if (state.placeSheet !== "full") setPlaceSheetState("full");
  keepFocusedDetailControlVisible(target);
}

function syncScrollEdgeState(element) {
  if (!element) return;
  const axis = element.dataset.scrollAxis || "y";
  const scrollPosition = axis === "x" ? element.scrollLeft : element.scrollTop;
  const visibleSize = axis === "x" ? element.clientWidth : element.clientHeight;
  const contentSize = axis === "x" ? element.scrollWidth : element.scrollHeight;
  const maxScroll = Math.max(0, contentSize - visibleSize);
  const isScrollable = maxScroll > SCROLL_EDGE_THRESHOLD;

  element.classList.toggle("is-scrollable", isScrollable);
  element.classList.toggle("can-scroll-before", isScrollable && scrollPosition > SCROLL_EDGE_THRESHOLD);
  element.classList.toggle("can-scroll-after", isScrollable && scrollPosition < maxScroll - SCROLL_EDGE_THRESHOLD);
}

function revealActiveScrollItem(container) {
  if (!container || container.dataset.scrollAxis !== "x") return;
  const active = container.querySelector(".is-active, [aria-selected='true']");
  if (!active) return;

  const activeKey = active.id
    || active.textContent?.trim()
    || "";
  if (container.dataset.activeScrollKey === activeKey) return;
  container.dataset.activeScrollKey = activeKey;

  const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
  const targetLeft = clamp(active.offsetLeft - (container.clientWidth - active.offsetWidth) / 2, 0, maxScroll);
  container.scrollTo({ left: targetLeft, behavior: scrollBehavior() });
  requestAnimationFrame(() => syncScrollEdgeState(container));
}

function ensureScrollEdgeResizeObserver() {
  if (scrollEdgeResizeObserver || !("ResizeObserver" in window)) return;
  scrollEdgeResizeObserver = new ResizeObserver((entries) => {
    entries.forEach((entry) => syncScrollEdgeState(entry.target));
  });
}

function bindScrollEdgeContainers(root = document, { revealActive = false } = {}) {
  ensureScrollEdgeResizeObserver();
  // Searches and place changes replace panels. Release their old DOM trees
  // instead of retaining every rendered panel in the shared observer.
  for (const element of scrollEdgeObservedElements) {
    if (element.isConnected) continue;
    scrollEdgeResizeObserver?.unobserve(element);
    scrollEdgeObservedElements.delete(element);
  }

  scrollEdgeConfigs.forEach(({ selector, axis }) => {
    const rootMatches = root instanceof Element && root.matches(selector) ? [root] : [];
    const descendants = [...root.querySelectorAll(selector)];
    [...rootMatches, ...descendants].forEach((element) => {
      element.dataset.scrollAxis = axis;
      element.classList.add("scroll-edge-container");

      if (!element.dataset.scrollEdgeBound) {
        element.dataset.scrollEdgeBound = "true";
        element.addEventListener("scroll", () => syncScrollEdgeState(element), { passive: true });
      }
      if (scrollEdgeResizeObserver && !scrollEdgeObservedElements.has(element)) {
        scrollEdgeResizeObserver.observe(element);
        scrollEdgeObservedElements.add(element);
      }

      syncScrollEdgeState(element);
      if (revealActive) revealActiveScrollItem(element);
    });
  });
}

function syncAllScrollEdgeStates() {
  document.querySelectorAll(".scroll-edge-container").forEach(syncScrollEdgeState);
}

function syncDetailScrollState() {
  const maxScroll = Math.max(0, detailCard.scrollHeight - detailCard.clientHeight);
  const canScroll = isMobileLayout() && state.placeSheet !== "peek" && maxScroll > SCROLL_EDGE_THRESHOLD;
  const canScrollUp = canScroll && detailCard.scrollTop > SCROLL_EDGE_THRESHOLD;
  const canScrollDown = canScroll && detailCard.scrollTop < maxScroll - SCROLL_EDGE_THRESHOLD;

  inspectorPanel.classList.toggle("has-detail-scroll", canScroll);
  inspectorPanel.classList.toggle("can-scroll-up", canScrollUp);
  inspectorPanel.classList.toggle("can-scroll-down", canScrollDown);
}

function hasSelectedPlace() {
  return Boolean(placeById(state.selectedId));
}

function sheetVisibleHeight() {
  if (!isMobileLayout() || !hasSelectedPlace()) return 0;
  return MOBILE_PLACE_DOCK_HEIGHT;
}

function mapViewPadding() {
  if (!isMobileLayout()) {
    const mapRect = mapStage.getBoundingClientRect();
    const listRect = openDrawer === "places" ? placesPanel.getBoundingClientRect() : null;
    const listOverlapsMap = listRect && listRect.left < mapRect.right && listRect.right > mapRect.left;
    const listPadding = listOverlapsMap ? Math.max(34, listRect.right - mapRect.left + 24) : 34;
    return { top: 92, right: 104, bottom: 142, left: Math.min(Math.max(52, listPadding), mapRect.width * .56) };
  }

  const mapRect = mapStage.getBoundingClientRect();
  const headerRect = document.querySelector(".atlas-bar")?.getBoundingClientRect();
  if (window.matchMedia(COMPACT_LANDSCAPE_MEDIA_QUERY).matches) {
    return {
      top: Math.round((headerRect?.bottom || 61) - mapRect.top + 28),
      right: Math.round(Math.min(300, mapRect.width * .42) + 52),
      bottom: 126,
      left: 32
    };
  }
  const compassRect = compassReset.getBoundingClientRect();
  const topCompass = headerRect && compassRect.top < headerRect.bottom + 130;
  const controlsBottom = Math.max(...[placesToggle, mapViewSwitcher].map((control) => control.getBoundingClientRect().bottom));
  const legend = mapLegendBody.closest("details");
  const legendRect = legend.getBoundingClientRect();
  // Resolved CSS inset values can turn `bottom: auto` into a pixel distance.
  // Use the visible toolbar position to distinguish the top and bottom key.
  const legendAtTop = legendRect.top < controlsBottom + 8;
  const scaleRect = mapStage.querySelector(".maplibregl-ctrl-scale")?.getBoundingClientRect();
  const bottomClearance = legendAtTop
    ? Math.max(132, scaleRect?.height ? mapRect.bottom - scaleRect.top + 70 : sheetVisibleHeight() + 64)
    : mapRect.bottom - legendRect.bottom + legend.querySelector("summary").getBoundingClientRect().height + 80;
  const measuredTop = headerRect && mapRect.height
    ? Math.max(headerRect.bottom, controlsBottom) - mapRect.top + 64
    : 212;
  const maxTop = Math.max(24, mapRect.height * 0.55);
  const top = Math.round(clamp(measuredTop, 24, maxTop));

  return {
    top,
    right: 108,
    bottom: Math.round(Math.min(bottomClearance, Math.max(24, mapRect.height - top - 64))),
    left: topCompass ? 88 : 52
  };
}

// Keep room for the name above the northern point and below the southern one.
// Compact landscape puts a fixed-width control panel to the right of both.
function comparisonPadding() {
  const padding = mapViewPadding();
  const { width, height, left } = mapStage.getBoundingClientRect();
  const halfLabel = Math.ceil(Math.min(174, width * .30) / 2) + 6;
  padding.left = Math.max(padding.left, halfLabel);
  padding.right = Math.max(padding.right, halfLabel);
  if (window.matchMedia(COMPACT_LANDSCAPE_MEDIA_QUERY).matches) {
    const controls = mapStage.querySelector(".map-primary-controls").getBoundingClientRect();
    padding.top += 38;
    padding.right = Math.round(width - controls.left + left + halfLabel);
    padding.bottom = Math.min(126, Math.max(50, height - padding.top - 52));
  } else if (!isMobileLayout()) {
    padding.top += 42;
  }
  return padding;
}

function currentMapCamera() {
  if (!mapLoaded || !map) return cameraState;
  const center = map.getCenter();
  return { center: [center.lng, center.lat], zoom: map.getZoom(), bearing: map.getBearing() };
}

function clearCameraLink() {
  const wasActive = cameraUrlActive;
  cameraUrlActive = false;
  cameraState = null;
  if (wasActive) requestUrlSync("replace");
}

function applyLanguage(language) {
  if (language === locale.language) return;
  locale = localeFor(language);
  document.documentElement.lang = locale.language;
  collator = new Intl.Collator(locale.language, { sensitivity: "base" });
  storyRoutes = localizeRoutes(englishRoutes, locale.language);
  updateShell(locale);
  updateToolbar({ onLanguage: changeLanguage });
  renderUpdateNotice({ onReload: reloadCurrentView });
  preparePlaces(allPlaces);
  localizeAttribution();
  renderAbout();
  if (mapLoaded) {
    localizeBaseMap();
    map.setLayoutProperty(ATLAS_LAYERS.selectedClusterLabel, "text-field", clusterLabel(language));
    map.setLayoutProperty("story-route-group-count", "text-field", journeyGroupLabel(language));
    beginMapViewLoadAnnouncement();
  } else if (map?.isStyleLoaded()) {
    localizeBaseMap();
  }
}

function changeLanguage(language) {
  // Pin the outgoing language before changing the preference, even on a bare URL.
  requestUrlSync("replace");
  try { localStorage.setItem(languageKey, language); } catch { /* The URL still works. */ }
  const from = locale.language;
  if (state.search) state.search = switchedReferenceQuery(state.search, allPlaces.flatMap(p => p.referenceDetails), from, language, state.book);
  const refs = placeById(state.selectedId)?.referenceDetails || [];
  state.referenceSearch = switchedReferenceQuery(state.referenceSearch, refs, from, language, state.referenceBook);
  applyLanguage(language);
  renderAll({ urlMode: "push" });
}

function urlForCurrentState({ clean = false, includeImplicitPlace = false } = {}) {
  const url = clean
    ? new URL(window.location.pathname, window.location.origin)
    : new URL(window.location.href);
  URL_STATE_PARAMS.forEach((parameter) => url.searchParams.delete(parameter));
  url.hash = "";
  url.searchParams.set("lang", locale.language);

  const hasShareableDetailTab = state.detailTab !== "overview" && detailTabs.includes(state.detailTab);
  const serializePlace = Boolean(
    state.selectedId
    && placesById.has(state.selectedId)
    && (includeImplicitPlace || selectedPlaceUrlActive || hasShareableDetailTab)
  );
  if (serializePlace) {
    url.searchParams.set("place", state.selectedId);
  }
  if (state.route && storyRoutes.some((route) => route.id === state.route)) {
    url.searchParams.set("route", state.route);
  }
  const search = activeSearchLabel().slice(0, 160);
  if (search) url.searchParams.set("q", search);
  if (state.testament !== "all") url.searchParams.set("testament", state.testament);
  if (state.book !== "all") url.searchParams.set("book", state.book);
  if (state.confidence !== "all") url.searchParams.set("confidence", state.confidence);
  if (state.type !== "all") url.searchParams.set("type", state.type);
  const serializedMapView = serializedMapViewId(state.mapView);
  if (serializedMapView) url.searchParams.set(MAP_VIEW_QUERY_PARAM, serializedMapView);
  if (serializePlace && hasShareableDetailTab) {
    url.searchParams.set("tab", state.detailTab);
    if (state.comparison) url.searchParams.set("compare", state.comparison.modernId);
  }
  if (cameraUrlActive) {
    const camera = serializeMapCamera(currentMapCamera());
    if (camera) url.searchParams.set(CAMERA_QUERY_PARAM, camera);
  }
  return url;
}

function durableHistoryState(extra = {}) {
  const nextState = { ...currentHistoryState() };
  delete nextState.bibleMapOverlay;
  delete nextState.bibleMapOverlayBase;
  return {
    ...nextState,
    bibleMapView: true,
    bibleMapEntryId: nextState.bibleMapEntryId || newHistoryEntryId(),
    bibleMapUi: historyUiSnapshot(),
    ...extra
  };
}

function historyUiSnapshot() {
  return {
    sheet: state.placeSheet,
    coordinateStack: activeCoordinateStackKey,
    journeyGuideOpen: state.journeyGuideOpen,
    referenceBook: state.referenceBook,
    referenceSearch: state.referenceSearch,
    referenceLimit: state.referenceLimit,
    placeOrder: state.placeOrder
  };
}

function newHistoryEntryId() {
  return window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function flushPendingUrlSync() {
  if (!urlStateReady || restoringUrlState || overlayHistoryReleasePending || !pendingUrlMode) return;
  const requestedMode = pendingUrlMode;
  pendingUrlMode = null;
  const url = urlForCurrentState();
  const mode = requestedMode === "push" && url.href !== window.location.href ? "push" : "replace";

  try {
    window.history[`${mode}State`](durableHistoryState(mode === "push" ? { bibleMapEntryId: newHistoryEntryId() } : {}), "", url.href);
  } catch {
    // URL state is an enhancement; the app remains usable if history writes are unavailable.
  }
}

function requestUrlSync(mode = "replace") {
  if (!urlStateReady || restoringUrlState || restoringHistoryView) return;
  pendingUrlMode = pendingUrlMode === "push" || mode === "push" ? "push" : "replace";

  if (overlayHistoryActive && isOverlayHistoryState() && !overlayHistoryReleasePending) {
    try {
      window.history.replaceState(
        durableHistoryState({ bibleMapOverlay: activeMobileOverlayKind(), bibleMapOverlayBase: overlayHistoryBaseId }),
        "",
        urlForCurrentState().href
      );
    } catch {
      // Keep the pending durable write for when the overlay entry is released.
    }
    return;
  }

  flushPendingUrlSync();
}

function frameCurrentUrlState(animated = false) {
  if (!mapLoaded || !map) {
    urlFramePending = true;
    return;
  }

  if (cameraUrlActive && cameraState) {
    mapFrameIntent = null;
    map.easeTo({ ...cameraState, padding: mapViewPadding(), duration: animated ? motionDuration(500) : 0 });
    urlFramePending = false;
    return;
  }

  if (state.comparison) {
    focusOnLocations([state.selectedId], animated);
    urlFramePending = false;
    return;
  }
  const route = getActiveRoute();
  if (route) {
    const visibleIds = new Set(visiblePlacesCache.map((place) => place.id));
    const routeIds = route.locations.filter((id) => visibleIds.has(id));
    if (routeIds.length) {
      focusOnLocations(routeIds, animated);
      urlFramePending = false;
      return;
    }
  }

  if (selectedPlaceUrlActive && placeById(state.selectedId)) {
    focusOnLocations([state.selectedId], animated);
  } else if (getActiveFilterTokens().length && visiblePlacesCache.length) {
    focusOnLocations(visiblePlacesCache.map((place) => place.id), animated);
  } else {
    fitDefaultView(animated);
  }
  urlFramePending = false;
}

function restoreUrlStateFromLocation({ frame = true, syncUrl = true } = {}) {
  if (!allPlaces.length) return;
  const params = new URL(window.location.href).searchParams;
  const savedUi = currentHistoryState().bibleMapUi || {};
  applyLanguage(requestedLanguage());
  let route = storyRoutes.find((item) => item.id === params.get("route")) || null;
  const testament = ["OT", "NT"].includes(params.get("testament")) ? params.get("testament") : "all";
  const confidence = confidenceOrder.includes(params.get("confidence")) ? params.get("confidence") : "all";
  const requestedBook = params.get("book");
  const requestedType = params.get("type");
  const book = uniqueBooks().includes(requestedBook) ? requestedBook : "all";
  const type = uniqueTypes().some((item) => item.type === requestedType) ? requestedType : "all";
  const requestedPlace = params.get("place");
  let explicitPlace = requestedPlace && placesById.has(requestedPlace) ? requestedPlace : null;
  const requestedTab = params.get("tab");
  const requestedMapView = normalizeMapViewId(params.get(MAP_VIEW_QUERY_PARAM));
  const requestedCamera = parseMapCamera(params.get(CAMERA_QUERY_PARAM));

  restoringUrlState = true;
  try {
    activeCoordinateStackKey = null;
    state.testament = testament;
    state.book = book;
    state.confidence = confidence;
    state.type = type;
    state.search = (params.get("q") || "").trim().slice(0, 160);
    // Early Gospel journey links used the Old Testament Jericho. Retain
    // that record if the shared search or filters exclude the Gospel site.
    if (route?.id === "jesus_final_route" && explicitPlace === "a231f80" && matchesFilters(placeById("aaf03fa"))) {
      explicitPlace = "aaf03fa";
    }
    // Shared links to the two Judean stops now belong to the Jerusalem guide.
    if (route?.id === "jesus_galilee_route" && ["a4f35bc", "a15257a"].includes(explicitPlace)) {
      route = storyRoutes.find(item => item.id === "jesus_final_route");
    }
    if (route && explicitPlace && !route.locations.includes(explicitPlace)) route = null;
    state.route = route?.id || null;
    state.journeyGuideOpen = Boolean(route && savedUi.journeyGuideOpen);
    state.placeOrder = normalizePlaceOrder(savedUi.placeOrder);
    state.mapView = mapViewById(requestedMapView).id;
    cameraState = requestedCamera;
    cameraUrlActive = Boolean(requestedCamera);
    selectedPlaceUrlActive = Boolean(explicitPlace);

    if (explicitPlace) {
      state.selectedId = explicitPlace;
    } else if (route) {
      state.selectedId = route.locations.find((id) => {
        const place = placeById(id);
        return place && matchesFilters(place);
      }) || null;
    } else {
      state.selectedId = isMobileLayout() ? null : DEFAULT_SELECTED_PLACE_ID;
    }

    state.detailTab = explicitPlace && detailTabs.includes(requestedTab) ? requestedTab : "overview";
    state.comparison = state.detailTab === "evidence" ? comparisonFor(placeById(explicitPlace), params.get("compare")) : null;
    state.referenceBook = typeof savedUi.referenceBook === "string" ? savedUi.referenceBook : "all";
    state.referenceSearch = typeof savedUi.referenceSearch === "string" ? savedUi.referenceSearch.slice(0, 160) : "";
    state.referenceLimit = Number.isInteger(savedUi.referenceLimit) ? clamp(savedUi.referenceLimit, REFERENCE_PAGE_SIZE, 100000) : REFERENCE_PAGE_SIZE;
    state.placeListLimit = PLACE_LIST_PAGE_SIZE;
    const savedSheet = savedUi.sheet;
    state.placeSheet = isMobileLayout() && (savedSheet === "full" || savedSheet !== "peek" && !state.comparison && explicitPlace && state.detailTab !== "overview") ? "full" : "peek";
    detailPlaceId = state.selectedId;
    renderAll({ urlMode: null });
  } finally {
    restoringUrlState = false;
  }

  if (mapLoaded) beginMapViewLoadAnnouncement();
  if (syncUrl) requestUrlSync("replace");
  urlFramePending = frame;
  if (urlFramePending && mapLoaded) frameCurrentUrlState(true);
}

function restoreHistoryView({ frame = true } = {}) {
  const saved = currentHistoryState();
  const kind = isMobileLayout() && ["details", "places", "filters", "about", "route"].includes(saved.bibleMapOverlay) ? saved.bibleMapOverlay : null;
  overlayHistoryActive = Boolean(kind && saved.bibleMapOverlayBase);
  overlayHistoryBaseId = overlayHistoryActive ? saved.bibleMapOverlayBase : null;
  pendingUrlMode = null;
  restoringHistoryView = true;
  try { runWithOverlayHistoryPaused(() => {
    closeDrawers();
    closeRouteMenu();
    restoreUrlStateFromLocation({ frame: false, syncUrl: false });
    if (kind === "details") {
      setPlaceSheetState("full", { animate: false });
      requestAnimationFrame(() => mobilePlaceSummary.focus({ preventScroll: true }));
    } else if (kind === "route") openRouteMenu(true);
    else if (kind) {
      if (kind === "places" && typeof saved.bibleMapUi?.coordinateStack === "string") {
        const key = saved.bibleMapUi.coordinateStack;
        if ((groupPlacesByCoordinate(visiblePlacesCache).get(key)?.length || 0) > 1) activeCoordinateStackKey = key;
      }
      if (kind === "places") renderPlacesPanel(visiblePlacesCache);
      setDrawer(kind, true);
    }
    // Finish dialog layout before restoring the camera. A drawer's padding
    // animation must not cancel a Back/Forward destination halfway through.
    if (frame && mapLoaded) map.stop();
  }); } finally { restoringHistoryView = false; }
  urlFramePending = frame;
  if (frame && mapLoaded) frameCurrentUrlState(false);
  requestUrlSync("replace");
}

async function writeClipboardText(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Clipboard copy was unavailable");
}

function showShareFeedback(message, copied) {
  window.clearTimeout(shareFeedbackTimer);
  shareStatus.textContent = message;
  shareButtonText.textContent = copied ? t("Copied", "Kopierad") : t("Try again", "Försök igen");
  shareButton.classList.toggle("is-copied", copied);
  shareButton.classList.add("has-feedback");
  shareFeedbackTimer = window.setTimeout(() => {
    shareStatus.textContent = "";
    shareButtonText.textContent = t("Share", "Dela");
    shareButton.classList.remove("is-copied");
    shareButton.classList.remove("has-feedback");
  }, 2200);
}

function saveCurrentView() {
  if (mapLoaded && map) {
    if (map.isMoving() && mapFrameIntent) syncMapPadding(0);
    map.stop();
  }
  mapFrameIntent = null;
  const camera = currentMapCamera();
  if (camera) {
    cameraState = camera;
    cameraUrlActive = true;
  }
  if (state.selectedId) selectedPlaceUrlActive = true;
  requestUrlSync("replace");
}

function reloadCurrentView() {
  saveCurrentView();
  window.location.reload();
}

async function copyCurrentViewLink() {
  try {
    // The address bar remains a complete fallback if clipboard access fails.
    saveCurrentView();
    await writeClipboardText(urlForCurrentState({ clean: true, includeImplicitPlace: true }).href);
    showShareFeedback(t("Link copied to clipboard.", "Länken har kopierats."), true);
  } catch {
    showShareFeedback(t("Could not copy the link. Copy it from the address bar instead.", "Kopiera länken från adressfältet i stället."), false);
  }
}

function currentHistoryState() {
  const historyState = window.history.state;
  return historyState && typeof historyState === "object" ? historyState : {};
}

function isOverlayHistoryState() {
  return Boolean(window.history.state?.bibleMapOverlay);
}

function hasDismissibleMobileOverlay() {
  return isMobileLayout() && (Boolean(openDrawer) || !routeMenu.hidden || state.placeSheet !== "peek");
}

function activeMobileOverlayKind() {
  if (!isMobileLayout()) return null;
  if (openDrawer) return openDrawer;
  if (!routeMenu.hidden) return "route";
  return state.placeSheet === "full" ? "details" : null;
}

function runWithOverlayHistoryPaused(callback) {
  const wasPaused = overlayHistorySyncPaused;
  overlayHistorySyncPaused = true;
  try {
    callback();
  } finally {
    overlayHistorySyncPaused = wasPaused;
  }
}

function ensureOverlayHistoryEntry() {
  if (!urlStateReady || overlayHistoryReleasePending || !hasDismissibleMobileOverlay()) return;
  if (overlayHistoryActive) {
    try {
      window.history.replaceState(durableHistoryState({ bibleMapOverlay: activeMobileOverlayKind(), bibleMapOverlayBase: overlayHistoryBaseId }), "", window.location.href);
    } catch { /* History is optional in restricted browsing contexts. */ }
    return;
  }

  try {
    const base = durableHistoryState({ bibleMapUi: currentHistoryState().bibleMapUi || { sheet: "peek" } });
    window.history.replaceState(base, "", window.location.href);
    window.history.pushState({
      ...base,
      bibleMapEntryId: newHistoryEntryId(),
      bibleMapUi: historyUiSnapshot(),
      bibleMapOverlay: activeMobileOverlayKind(),
      bibleMapOverlayBase: base.bibleMapEntryId
    }, "", window.location.href);
    overlayHistoryActive = true;
    overlayHistoryBaseId = base.bibleMapEntryId;
  } catch {
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
  }
}

function releaseOverlayHistoryEntry() {
  if (!overlayHistoryActive || overlayHistoryReleasePending) return;

  if (closingOverlayFromHistory) {
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
    overlayHistoryReleasePending = false;
    return;
  }

  if (!isOverlayHistoryState()) {
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
    overlayHistoryReleasePending = false;
    return;
  }

  suppressNextOverlayPop = true;
  overlayHistoryReleasePending = true;
  try {
    window.history.back();
  } catch {
    suppressNextOverlayPop = false;
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
    overlayHistoryReleasePending = false;
    flushPendingUrlSync();
  }
}

function syncOverlayHistory({ persistView = true } = {}) {
  if (overlayHistorySyncPaused || restoringUrlState) return;

  if (hasDismissibleMobileOverlay()) {
    ensureOverlayHistoryEntry();
    return;
  }

  releaseOverlayHistoryEntry();
  if (persistView && !overlayHistoryActive && !overlayHistoryReleasePending && urlStateReady) {
    try { window.history.replaceState(durableHistoryState(), "", window.location.href); } catch { /* Keep the view usable without history storage. */ }
  }
}

function syncPlaceSheetSummaryState() {
  if (!hasSelectedPlace()) {
    mobilePlaceSummary.setAttribute("aria-expanded", "false");
    mobilePlaceSummary.removeAttribute("aria-label");
    mobilePlaceSummaryAction.textContent = t("Details", "Detaljer");
    return;
  }
  const detailsOpen = isMobileLayout() && state.placeSheet === "full" && hasSelectedPlace();
  mobilePlaceSummary.setAttribute("aria-expanded", String(detailsOpen));
  mobilePlaceSummary.removeAttribute("aria-label");
  mobilePlaceSummaryAction.textContent = detailsOpen ? t("Close", "Stäng") : t("Details", "Detaljer");
}

function syncPlaceDetailSurface() {
  const mobile = isMobileLayout();
  const hasPlace = hasSelectedPlace();
  const detailsOpen = mobile && hasPlace && state.placeSheet === "full";

  document.body.classList.toggle("has-mobile-place", mobile && hasPlace);
  document.body.classList.toggle("place-details-open", detailsOpen);
  inspectorPanel.classList.toggle("has-place", hasPlace);
  inspectorPanel.setAttribute("aria-hidden", String(mobile && !hasPlace));
  inspectorPanel.toggleAttribute("inert", mobile && !hasPlace);

  detailCard.setAttribute("aria-hidden", String(mobile && !detailsOpen));
  detailCard.toggleAttribute("inert", mobile && !detailsOpen);
  detailCard.hidden = mobile && !detailsOpen;

  if (detailsOpen) {
    inspectorPanel.setAttribute("role", "dialog");
    inspectorPanel.setAttribute("aria-modal", "true");
    inspectorPanel.setAttribute("aria-labelledby", "detailPlaceTitle");
  } else {
    inspectorPanel.removeAttribute("role");
    inspectorPanel.removeAttribute("aria-modal");
    inspectorPanel.removeAttribute("aria-labelledby");
  }

  placeDetailScrim.hidden = !detailsOpen;
  syncPlaceSummaryHeight();
  syncOverlayInert();
}

function syncPlaceSummaryHeight() {
  if (!isMobileLayout() || !hasSelectedPlace() || state.placeSheet === "full") return false;
  const height = `${Math.ceil(inspectorPanel.getBoundingClientRect().height)}px`;
  if (document.body.style.getPropertyValue("--place-peek-height") === height) return false;
  document.body.style.setProperty("--place-peek-height", height);
  return true;
}

function setPlaceSheetState(nextState, { updateMapPadding = true, animate = true, persistView = true } = {}) {
  if (!sheetStates.includes(nextState)) return;
  if (nextState === "full" && (!isMobileLayout() || !hasSelectedPlace())) nextState = "peek";
  const previousState = state.placeSheet;
  if (nextState === "peek") {
    rememberDetailScroll();
    blurActiveMobileControlIn(inspectorPanel);
  }
  state.placeSheet = nextState;
  inspectorPanel.dataset.sheetState = nextState;
  if (isMobileLayout() && previousState === "peek" && nextState === "full") restoreDetailScroll();
  syncPlaceSheetSummaryState();
  syncPlaceDetailSurface();

  if (updateMapPadding && mapLoaded && map) {
    syncMapPadding(animate ? motionDuration(220) : 0);
  }
  syncDetailScrollState();
  requestAnimationFrame(syncDetailScrollState);
  syncOverlayHistory({ persistView });
}

function cyclePlaceSheetState() {
  const nextState = state.placeSheet === "peek" ? "full" : "peek";
  setPlaceSheetState(nextState);
}

function dismissPanelForKind(kind) {
  if (kind === "filters") return filterPanel;
  if (kind === "places") return placesPanel;
  if (kind === "about") return aboutPanel;
  if (kind === "route") return routeMenu;
  return null;
}

function dismissScrollContainerForKind(kind) {
  if (kind === "filters") return filterPanel.querySelector(".filter-stack");
  if (kind === "places") return placeList;
  if (kind === "about") return aboutContent;
  if (kind === "route") return routeMenu.querySelector(".route-menu-options");
  return null;
}

function isDismissTargetOpen(kind) {
  if (kind === "route") return !routeMenu.hidden;
  return openDrawer === kind;
}

function closeDismissTarget(kind) {
  if (kind === "route") {
    closeRouteMenu(true);
    return;
  }

  if (openDrawer === kind) closeDrawers();
}

function clearDismissDragStyles(panel) {
  panel.classList.remove("is-dismiss-dragging");
  panel.style.transform = "";
  panel.style.opacity = "";
}

function beginDismissDrag(event, kind) {
  if (
    !isMobileLayout()
    || !window.matchMedia("(max-width: 760px)").matches
    || dismissDrag
    || event.button > 0
    || !isDismissTargetOpen(kind)
  ) return;
  const targetElement = event.target instanceof Element ? event.target : null;
  const listRowDragTarget = targetElement?.closest(".place-row, .route-option");
  const canDragInteractiveRow = (kind === "places" || kind === "route") && listRowDragTarget;
  if (targetElement?.closest(dragExcludedSelector) && !canDragInteractiveRow) return;

  const panel = dismissPanelForKind(kind);
  const scrollContainer = dismissScrollContainerForKind(kind);
  if (!panel) return;

  const fromHeader = targetElement?.closest(".drawer-head");
  const canStartFromContentTop = scrollContainer && scrollContainer.scrollTop <= 1;
  if (!fromHeader && !canStartFromContentTop) return;

  dismissDrag = {
    kind,
    panel,
    pointerId: event.pointerId,
    startY: event.clientY,
    lastY: event.clientY,
    lastTime: event.timeStamp,
    currentOffset: 0,
    velocity: 0,
    active: false,
    captured: false
  };
}

function activateDismissDrag(event) {
  if (!dismissDrag || dismissDrag.active) return Boolean(dismissDrag);

  const deltaY = event.clientY - dismissDrag.startY;
  if (deltaY < -DISMISS_DRAG_ACTIVATION) {
    if (dismissDrag.captured) releasePointer(dismissDrag.panel, dismissDrag.pointerId);
    dismissDrag = null;
    return false;
  }

  if (deltaY < DISMISS_DRAG_ACTIVATION) return false;

  dismissDrag.active = true;
  dismissDrag.panel.classList.add("is-dismiss-dragging");
  dismissDrag.captured = capturePointer(dismissDrag.panel, dismissDrag.pointerId);
  return true;
}

function moveDismissDrag(event) {
  if (!dismissDrag || event.pointerId !== dismissDrag.pointerId) return;
  if (!activateDismissDrag(event)) return;

  const deltaY = Math.max(0, event.clientY - dismissDrag.startY);
  const timeDelta = Math.max(1, event.timeStamp - dismissDrag.lastTime);
  dismissDrag.velocity = (event.clientY - dismissDrag.lastY) / timeDelta;
  dismissDrag.lastY = event.clientY;
  dismissDrag.lastTime = event.timeStamp;
  dismissDrag.currentOffset = deltaY;
  dismissDrag.panel.style.transform = `translate3d(0, ${Math.round(deltaY)}px, 0)`;
  dismissDrag.panel.style.opacity = String(Math.max(0.62, 1 - deltaY / 420));
  event.preventDefault();
}

function endDismissDrag(event) {
  if (!dismissDrag || event.pointerId !== dismissDrag.pointerId) return;

  const drag = dismissDrag;
  const shouldDismiss = drag.active
    && (drag.currentOffset >= DISMISS_DRAG_DISTANCE || drag.velocity >= DISMISS_DRAG_VELOCITY);
  dismissDrag = null;

  if (drag.captured) releasePointer(drag.panel, event.pointerId);
  drag.panel.classList.remove("is-dismiss-dragging");

  if (shouldDismiss) {
    closeDismissTarget(drag.kind);
    return;
  }

  clearDismissDragStyles(drag.panel);
}

function setDetailTab(tab, place, visiblePlaces) {
  if (!detailTabs.includes(tab) || !place || state.detailTab === tab) return false;
  rememberDetailScroll(place.id, state.detailTab);
  const nextScrollTop = detailScrollPositions.get(detailScrollKey(place.id, tab)) || 0;
  const wasComparing = Boolean(state.comparison);
  state.comparison = null;
  state.detailTab = tab;
  if (wasComparing) {
    renderSummary(visiblePlaces);
    renderMobilePlaceSummary(place);
    renderMap(visiblePlaces);
    focusOnLocations([place.id]);
  }
  selectedPlaceUrlActive = true;
  syncDocumentTitle();
  if (tab === "references" && state.referenceLimit < REFERENCE_PAGE_SIZE) {
    state.referenceLimit = REFERENCE_PAGE_SIZE;
  }

  renderDetails(place, visiblePlaces);

  // Each reader view starts at its beginning and keeps its own reading position.
  // Reusing the previous view's offset can skip the new view's controls entirely.
  detailCard.scrollTop = clamp(nextScrollTop, 0, Math.max(0, detailCard.scrollHeight - detailCard.clientHeight));
  syncDetailScrollState();
  requestAnimationFrame(syncDetailScrollState);

  requestUrlSync("replace");
  return true;
}

function fitDefaultView(animated = false) {
  clearCameraLink();
  if (!mapLoaded || !map) return;
  mapFrameIntent = { kind: "atlas" };
  map.fitBounds(datasetBounds(), {
    padding: mapViewPadding(),
    absolutePadding: true,
    duration: animated ? motionDuration(700) : 0
  });
}

function syncMapPadding(duration = motionDuration(180)) {
  if (!mapLoaded || !map || restoringHistoryView) return;
  // Padding-only easing cancels a running fit. Finish its destination before
  // a drawer changes the layout, so quick interactions cannot strand the map.
  if (map.isMoving() && mapFrameIntent?.kind === "atlas") fitDefaultView(false);
  else if (map.isMoving() && mapFrameIntent?.kind === "places") focusOnLocations(mapFrameIntent.ids, false, { frame: mapFrameIntent.frame });
  else map.easeTo({ padding: mapViewPadding(), duration });
}

function fitCurrentPlaces(animated = false) {
  if (state.comparison) return focusOnLocations([state.selectedId], animated);
  const route = getActiveRoute();
  const routePlaces = route ? visibleRoutePlaces(route, visiblePlacesCache) : [];
  if (routePlaces.length) {
    focusOnLocations(routePlaces.map((place) => place.id), animated);
  } else if ((activeSearchLabel() || hasActivePlaceFilters()) && visiblePlacesCache.length) {
    focusOnLocations(visiblePlacesCache.map((place) => place.id), animated);
  } else {
    fitDefaultView(animated);
  }
}

function focusOnLocations(ids, animated = true, { preserveZoom = false, minimumZoom = null, frame = "auto" } = {}) {
  const points = ids.map((id) => placeById(id)).filter(Boolean);
  if (!points.length) return;
  clearCameraLink();
  if (!mapLoaded || !map) return;
  mapFrameIntent = { kind: "places", frame, ids: points.map((place) => place.id) };

  if (points.length === 1) {
    const place = points[0];
    if (state.comparison && place.id === state.selectedId) {
      const other = state.comparison;
      const bounds = new maplibregl.LngLatBounds([place.lng, place.lat], [place.lng, place.lat]).extend([other.lng, other.lat]);
      const padding = comparisonPadding();
      map.fitBounds(bounds, { padding, absolutePadding: true, maxZoom: 18, duration: animated ? motionDuration(500) : 0 });
      return;
    }
    if (geography?.placeId === place.id && geography.bbox && frame !== "pin") {
      map.fitBounds(shapeBounds(place, geography, frame === "full"), {
        padding: mapViewPadding(), absolutePadding: true, maxZoom: 14, duration: animated ? motionDuration(600) : 0
      });
      return;
    }
    const broadType = ["region", "island", "body of water", "river"].some((type) => place.types.includes(type));
    const zoom = Math.max(frame === "pin" ? 11 : broadType ? 6 : 9, preserveZoom ? map.getZoom() : 0);
    if (preserveZoom) mapFrameIntent = null;
    map.easeTo({
      center: [place.lng, place.lat],
      zoom,
      padding: mapViewPadding(),
      duration: animated ? motionDuration(700) : 0
    });
    return;
  }

  const bounds = points.reduce((accumulator, place) => {
    if (!accumulator) {
      return new maplibregl.LngLatBounds([place.lng, place.lat], [place.lng, place.lat]);
    }
    accumulator.extend([place.lng, place.lat]);
    return accumulator;
  }, null);

  const fitOptions = {
    padding: mapViewPadding(),
    absolutePadding: true,
    maxZoom: 11.5,
    duration: animated ? motionDuration(760) : 0
  };
  const fitted = Number.isFinite(minimumZoom) ? map.cameraForBounds(bounds, fitOptions) : null;
  if (fitted && fitted.zoom < minimumZoom) {
    // A small viewport can fit a group back into the same cluster. Drilling
    // down must still advance the scale, like the atlas's native clusters.
    mapFrameIntent = null;
    map.easeTo({ ...fitted, zoom: Math.min(minimumZoom, map.getMaxZoom()), duration: fitOptions.duration });
  } else map.fitBounds(bounds, fitOptions);
}

function compareLocation(modernId) {
  const place = placeById(state.selectedId);
  state.comparison = comparisonFor(place, modernId);
  mapLegend.open = false;
  renderAll({ urlMode: "replace" });
  centerPlaceFromDetails(place.id, "auto", false);
}

function centerPlaceFromDetails(placeId, frame = "auto", preserveZoom = frame === "auto") {
  if (isMobileLayout()) {
    setPlaceSheetState("peek");
    mapStage.focus({ preventScroll: true });
  }
  focusOnLocations([placeId], true, { preserveZoom, frame });
}

function selectPlaceFromDetailNav(placeId) {
  selectPlace(placeId, { focusMap: true, preserveTab: true });
  mapFallback.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
}

function selectPlace(id, { focusMap = false, revealSheet = false, preserveTab = false } = {}) {
  if (!id || !placesById.has(id)) return;
  if (revealSheet && openDrawer === "places") closeDrawers();
  const changedPlace = state.selectedId !== id;
  if (changedPlace) rememberDetailScroll();
  if (changedPlace && preserveTab) {
    const tab = state.detailTab;
    ensureDetailState(placeById(id));
    state.detailTab = tab;
  }
  const targetSheet = revealSheet && isMobileLayout() ? "peek" : null;
  state.selectedId = id;
  selectedPlaceUrlActive = true;
  renderAll({ urlMode: changedPlace ? "push" : "replace" });
  if (changedPlace) resetDetailScroll();
  if (targetSheet) setPlaceSheetState(targetSheet, { updateMapPadding: !focusMap });
  if (focusMap) focusOnLocations([id], true);
}

function clearPlaceSelection() {
  if (!hasSelectedPlace()) return false;
  rememberDetailScroll();
  state.selectedId = null;
  selectedPlaceUrlActive = false;
  state.placeSheet = "peek";
  renderAll({ urlMode: "push" });
  if (mapLoaded && map) {
    syncMapPadding();
  }
  return true;
}

function selectPlaceFromList(id) {
  const sharedPointChoice = Boolean(activeCoordinateStackKey);
  if (sharedPointChoice && mapLoaded) {
    mapFrameIntent = null;
    cameraState = currentMapCamera();
    cameraUrlActive = true;
  }
  closeDrawers();
  selectPlace(id, { focusMap: !sharedPointChoice, revealSheet: true });
  if (isMobileLayout()) {
    if (mapFallback.classList.contains("is-visible")) setPlaceSheetState("full");
    requestAnimationFrame(() => {
      mobilePlaceSummary.focus({ preventScroll: true });
    });
  }
}

function restoreAnchoredElement(element, anchor) {
  const parent = anchor.parentNode;
  if (parent && element.parentNode !== parent) parent.insertBefore(element, anchor.nextSibling);
}

function syncMobileOverlayPlacement() {
  if (isMobileLayout()) {
    if (drawerScrim.parentNode !== document.body) document.body.append(drawerScrim);
    if (filterPanel.parentNode !== document.body) document.body.append(filterPanel);
    if (aboutPanel.parentNode !== document.body) document.body.append(aboutPanel);
    if (placeDetailScrim.parentNode !== document.body) document.body.append(placeDetailScrim);
    if (inspectorPanel.parentNode !== document.body) document.body.append(inspectorPanel);
    if (placesBackdrop.parentNode !== document.body) document.body.append(placesBackdrop);
    if (placesPanel.parentNode !== document.body) document.body.append(placesPanel);
    if (routeMenu.parentNode !== document.body) document.body.append(routeMenu);
    return;
  }

  restoreAnchoredElement(inspectorPanel, inspectorPanelAnchor);
  restoreAnchoredElement(placeDetailScrim, placeDetailScrimAnchor);
  restoreAnchoredElement(placesBackdrop, placesBackdropAnchor);
  const workspace = document.querySelector(".atlas-workspace");
  if (placesPanel.parentNode !== workspace) workspace.append(placesPanel);
  restoreAnchoredElement(routeMenu, routeMenuAnchor);
  restoreAnchoredElement(filterPanel, filterPanelAnchor);
  restoreAnchoredElement(aboutPanel, aboutPanelAnchor);
  restoreAnchoredElement(drawerScrim, drawerScrimAnchor);
}

function syncOverlayInert() {
  const filtersOpen = openDrawer === "filters";
  const placesOpen = openDrawer === "places";
  const placesModalOpen = placesOpen && isMobileLayout();
  const listCoversIndex = placesOpen && !isMobileLayout() && mapFallback.classList.contains("is-visible");
  const aboutOpen = openDrawer === "about";
  const routeOpen = isMobileLayout() && !routeMenu.hidden;
  const detailsOpen = isMobileLayout() && state.placeSheet === "full" && hasSelectedPlace();
  const elements = new Set([
    ...sheetModalSiblings,
    ...placeDetailModalSiblings,
    ...placesModalSiblings,
    ...routeModalSiblings
  ]);

  elements.forEach((element) => {
    const inert = Boolean(
      ((filtersOpen || aboutOpen) && sheetModalSiblings.includes(element))
      || (detailsOpen && placeDetailModalSiblings.includes(element))
      || (placesModalOpen && element === placesMapPanel)
      || (placesModalOpen && placesModalSiblings.includes(element))
      || (listCoversIndex && element === placesMapPanel)
      || (placesOpen && !listCoversIndex && element === inspectorPanel)
      || (routeOpen && routeModalSiblings.includes(element))
      || (isMobileLayout() && !hasSelectedPlace() && element === inspectorPanel)
    );

    if (inert) {
      element.setAttribute("inert", "");
    } else {
      element.removeAttribute("inert");
    }
  });

  if (placesModalOpen) {
    mapStage.setAttribute("tabindex", "-1");
  } else if (mapStageTabIndex === null) {
    mapStage.removeAttribute("tabindex");
  } else {
    mapStage.setAttribute("tabindex", mapStageTabIndex);
  }

  // The backdrop remains pointer-operable as a redundant close target, while
  // the close button inside the modal remains the keyboard-accessible action.
  placesBackdrop.setAttribute("tabindex", "-1");
  placesBackdrop.setAttribute("aria-hidden", "true");
}

function focusOpenedDrawer(name, panel, preferredTarget) {
  const focus = () => {
    if (openDrawer !== name || panel.contains(document.activeElement)) return;
    preferredTarget()?.focus({ preventScroll: true });
  };
  focus();
  requestAnimationFrame(() => {
    focus();
    // A visibility transition can still make the panel unfocusable on its
    // first frame. Retry when its own animations finish, without stealing
    // focus from someone who has already started using the dialog.
    const animations = panel.getAnimations?.() || [];
    if (animations.length) Promise.allSettled(animations.map((animation) => animation.finished)).then(focus);
  });
}

function setDrawer(name, open) {
  const fromReader = open && isMobileLayout() && state.placeSheet === "full";
  if (fromReader) {
    // Replace the visible sheet in the current overlay history entry. The
    // reader's launch button will be hidden after the drawer is dismissed.
    runWithOverlayHistoryPaused(() => setPlaceSheetState("peek", { updateMapPadding: false }));
  }
  if (open && !routeMenu.hidden) {
    runWithOverlayHistoryPaused(() => closeRouteMenu());
  }

  const scrollLeft = window.scrollX;
  const scrollTop = window.scrollY;
  const wasOpen = Boolean(openDrawer);
  const previousDrawer = openDrawer;
  if (previousDrawer && (!open || previousDrawer !== name)) {
    blurActiveMobileControlIn(dismissPanelForKind(previousDrawer));
  }
  openDrawer = open ? name : null;
  if (previousDrawer === "places" && openDrawer !== "places") {
    activeCoordinateStackKey = null;
  }

  const filtersOpen = openDrawer === "filters";
  const placesOpen = openDrawer === "places";
  const aboutOpen = openDrawer === "about";
  const hasOpenPanel = filtersOpen || placesOpen || aboutOpen;
  if (filtersOpen) renderFilterOptions();

  if (hasOpenPanel && !wasOpen) {
    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const fallbackFocus = name === "filters" ? filterToggle : name === "places" ? placesToggle : aboutToggle;
    const activeElementIsUsable = activeElement
      && activeElement !== document.body
      && !filterPanel.contains(activeElement)
      && !placesPanel.contains(activeElement)
      && !aboutPanel.contains(activeElement);
    drawerReturnFocus = fromReader ? mobilePlaceSummary : activeElementIsUsable ? activeElement : fallbackFocus;
  }

  document.documentElement.classList.toggle("sheet-open", hasOpenPanel);
  document.body.classList.toggle("sheet-open", hasOpenPanel);
  document.body.classList.toggle("filters-open", filtersOpen);
  document.body.classList.toggle("places-open", placesOpen);
  document.body.classList.toggle("about-open", aboutOpen);
  syncMobileDrawerStyles(filtersOpen, placesOpen, aboutOpen);
  filterPanel.setAttribute("aria-hidden", String(!filtersOpen));
  placesPanel.setAttribute("aria-hidden", String(!placesOpen));
  aboutPanel.setAttribute("aria-hidden", String(!aboutOpen));
  filterPanel.setAttribute("aria-modal", String(filtersOpen));
  placesPanel.setAttribute("aria-modal", String(placesOpen && isMobileLayout()));
  aboutPanel.setAttribute("aria-modal", String(aboutOpen));
  filterToggle.setAttribute("aria-expanded", String(filtersOpen));
  placesToggle.setAttribute("aria-expanded", String(placesOpen));
  aboutToggle.setAttribute("aria-expanded", String(aboutOpen));
  drawerScrim.hidden = !(filtersOpen || aboutOpen);

  syncOverlayInert();

  const openingFocus = filtersOpen ? filterClose : placesOpen ? placesClose : aboutOpen ? aboutClose : null;
  if (openingFocus) {
    focusOpenedDrawer(name, dismissPanelForKind(name), () => placesOpen && activeCoordinateStackKey
      ? placeList.querySelector("[data-place]") || openingFocus : openingFocus);
  }
  if (placesOpen) {
    renderPlacesPanel(visiblePlacesCache);
    requestAnimationFrame(() => {
      revealSelectedPlaceInList({ force: true });
    });
  }
  if (hasOpenPanel) {
    window.scrollTo(scrollLeft, scrollTop);
    requestAnimationFrame(() => window.scrollTo(scrollLeft, scrollTop));
    requestAnimationFrame(() => bindScrollEdgeContainers(document, { revealActive: true }));
  }
  if (!hasOpenPanel && drawerReturnFocus) {
    drawerReturnFocus.focus({ preventScroll: true });
    drawerReturnFocus = null;
  }
  if (mapLoaded && (previousDrawer === "places" || placesOpen)) {
    syncMapPadding();
  }
  syncOverlayHistory();
}

function syncMobileDrawerStyles(filtersOpen, placesOpen, aboutOpen) {
  const syncPanel = (panel, isOpen, { pinToBottom = false } = {}) => {
    const properties = ["bottom", "opacity", "visibility", "pointerEvents", "transform", "transition"];
    if (!isMobileLayout()) {
      properties.forEach((property) => {
        panel.style[property] = "";
      });
      return;
    }

    const suppressTransition = isOpen && document.hidden;
    panel.style.transition = suppressTransition ? "none" : "";
    panel.style.bottom = isOpen && pinToBottom ? "0px" : "";
    panel.style.opacity = isOpen ? "1" : "";
    panel.style.visibility = isOpen ? "visible" : "";
    panel.style.pointerEvents = isOpen ? "auto" : "";
    panel.style.transform = isOpen ? "translate3d(0, 0, 0)" : "";

    if (suppressTransition) {
      panel.getAnimations?.().forEach((animation) => animation.cancel());
      window.setTimeout(() => {
        if (panel.style.transform === "translate3d(0px, 0px, 0px)") panel.style.transition = "";
      }, 0);
    }
  };

  syncPanel(filterPanel, filtersOpen, { pinToBottom: true });
  syncPanel(placesPanel, placesOpen);
  syncPanel(aboutPanel, aboutOpen, { pinToBottom: true });

  const showPlacesBackdrop = isMobileLayout() && placesOpen;
  placesBackdrop.hidden = !showPlacesBackdrop;
  placesBackdrop.style.opacity = showPlacesBackdrop ? "1" : "";
  placesBackdrop.style.pointerEvents = showPlacesBackdrop ? "auto" : "";
}

function closeDrawers() {
  const closingPlaces = openDrawer === "places";
  setDrawer(null, false);
  if (closingPlaces && isMobileLayout()) {
    setPlaceSheetState("peek", { updateMapPadding: false, animate: false });
  }
}

function getRouteOptions() {
  return [
    { id: "", title: t("All places", "Alla platser"), subtitle: `${formatNumber(allPlaces.length)} ${t("mapped OpenBible places", "platser från OpenBible")}` },
    ...storyRoutes.map((route) => ({
      id: route.id,
      title: route.title,
      kind: route.kind,
      subtitle: route.stops.map(stop => stop.name || atlasPlaceName(placeById(stop.id))).join(", "),
      language: route.language || "en"
    })).sort((a, b) => Number(b.language === locale.language) - Number(a.language === locale.language))
  ];
}

function getCurrentRouteOption() {
  return getRouteOptions().find((option) => option.id === (state.route || "")) || getRouteOptions()[0];
}

function closeRouteMenu(restoreFocus = false) {
  blurActiveMobileControlIn(routeMenu);
  clearDismissDragStyles(routeMenu);
  routePicker.classList.remove("is-open");
  document.body.classList.remove("route-menu-open");
  routePickerButton.setAttribute("aria-expanded", "false");
  routeMenu.hidden = true;
  routeMenuScrim.hidden = true;
  syncOverlayInert();
  if (restoreFocus) routePickerButton.focus();
  syncOverlayHistory();
}

function closeTopMobileOverlay({ fromHistory = false } = {}) {
  const wasClosingFromHistory = closingOverlayFromHistory;
  closingOverlayFromHistory = fromHistory;

  try {
    if (openDrawer) {
      closeDrawers();
      return true;
    }

    if (!routeMenu.hidden) {
      closeRouteMenu(true);
      return true;
    }

    if (isMobileLayout() && state.placeSheet !== "peek") {
      setPlaceSheetState("peek");
      requestAnimationFrame(() => mobilePlaceSummary.focus({ preventScroll: true }));
      return true;
    }

    if (mapLegend.open) {
      mapLegend.open = false;
      const legendSummary = mapLegend.querySelector("summary");
      (getComputedStyle(legendSummary).visibility === "hidden" ? mapViewDismiss : legendSummary).focus({ preventScroll: true });
      return true;
    }

    return false;
  } finally {
    closingOverlayFromHistory = wasClosingFromHistory;
  }
}

function handleHistoryPopState(event) {
  if (suppressNextOverlayPop) {
    suppressNextOverlayPop = false;
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
    overlayHistoryReleasePending = false;
    flushPendingUrlSync();
    return;
  }

  if (overlayHistoryActive && event.state?.bibleMapEntryId === overlayHistoryBaseId) {
    overlayHistoryActive = false;
    overlayHistoryBaseId = null;
    overlayHistoryReleasePending = false;
    closeTopMobileOverlay({ fromHistory: true });
    // Closing a reader with Back must retain its Forward entry. Persist any
    // in-overlay selection on the underlying map with replace, never push.
    if (pendingUrlMode) pendingUrlMode = "replace";
    flushPendingUrlSync();
    return;
  }

  overlayHistoryActive = false;
  overlayHistoryBaseId = null;
  overlayHistoryReleasePending = false;
  if (urlStateReady) restoreHistoryView({ frame: true });
}

function handleViewportChange() {
  syncViewportMetrics();
  syncSearchControls();
  const mobile = isMobileLayout();
  const layoutChanged = mobile !== mobileLayoutActive;
  syncMobileOverlayPlacement();
  if (!mobile && state.placeSheet !== "peek") {
    setPlaceSheetState("peek", { updateMapPadding: false, animate: false });
  }
  mobileLayoutActive = mobile;
  if (layoutChanged && state.selectedId) {
    renderDetails(placeById(state.selectedId), visiblePlacesCache);
  }
  syncPlaceSheetSummaryState();
  syncPlaceDetailSurface();
  syncAllScrollEdgeStates();

  if (!routeMenu.hidden) {
    routeMenu.setAttribute("aria-modal", String(mobile));
    routeMenuScrim.hidden = !isMobileLayout();
    document.body.classList.toggle("route-menu-open", isMobileLayout());
    syncOverlayInert();
  }
  placesPanel.setAttribute("aria-modal", String(openDrawer === "places" && mobile));

  if (!map) return;
  map.resize();
  if (mapLoaded) {
    if (layoutChanged) {
      for (const [layer, radius] of [[HIT_LAYER_ID, atlasHitRadius(mobile)], [CLUSTER_HIT_LAYER_ID, atlasClusterHitRadius(mobile)], [COORDINATE_STACK_HIT_LAYER_ID, atlasStackHitRadius(mobile)]]) {
        if (map.getLayer(layer)) map.setPaintProperty(layer, "circle-radius", radius);
      }
    }
    if (mapFrameIntent?.kind === "atlas") fitDefaultView(false);
    else if (mapFrameIntent?.kind === "places") focusOnLocations(mapFrameIntent.ids, false, { frame: mapFrameIntent.frame });
    else map.easeTo({ padding: mapViewPadding(), duration: 0 });
    collapseCompactMapAttribution();
  }
}

function scheduleViewportChange() {
  if (viewportUpdateFrame) return;
  viewportUpdateFrame = window.requestAnimationFrame(() => {
    viewportUpdateFrame = 0;
    handleViewportChange();
  });
}

function revealRouteOption(option, { force = false } = {}) {
  if (!option || routeMenu.hidden) return;

  const menuRect = (routeMenu.querySelector(".route-menu-options") || routeMenu).getBoundingClientRect();
  const optionRect = option.getBoundingClientRect();
  const isVisible = optionRect.top >= menuRect.top + 8 && optionRect.bottom <= menuRect.bottom - 8;
  if (!force && isVisible) return;

  option.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: scrollBehavior()
  });
  requestAnimationFrame(() => syncScrollEdgeState(routeMenu));
}

function focusRouteOption(option) {
  if (!option) return;
  routeMenu.querySelectorAll("[data-route-option]").forEach((item) => {
    item.tabIndex = item === option ? 0 : -1;
  });
  option.focus();
  revealRouteOption(option);
}

function openRouteMenu(focusSelected = false) {
  runWithOverlayHistoryPaused(() => {
    if (openDrawer) closeDrawers();
    if (isMobileLayout()) setPlaceSheetState("peek");
    routePicker.classList.add("is-open");
    document.body.classList.add("route-menu-open");
    routePickerButton.setAttribute("aria-expanded", "true");
    routeMenu.hidden = false;
    routeMenu.setAttribute("aria-modal", String(isMobileLayout()));
    routeMenuScrim.hidden = !isMobileLayout();
    syncOverlayInert();
  });
  syncOverlayHistory();
  requestAnimationFrame(() => {
    bindScrollEdgeContainers(routeMenu, { revealActive: true });
    revealRouteOption(routeMenu.querySelector("[aria-selected='true']"), { force: true });
  });

  if (focusSelected) {
    const focusSelectedOption = () => {
      const selected = routeMenu.querySelector("[aria-selected='true']");
      focusRouteOption(selected || routeMenu.querySelector("[data-route-option]"));
    };
    focusSelectedOption();
    requestAnimationFrame(focusSelectedOption);
  }
}

function toggleRouteMenu() {
  if (routeMenu.hidden) {
    openRouteMenu(isMobileLayout());
    return;
  }
  closeRouteMenu();
}

function handleRouteSelection(routeId) {
  const previousRoute = state.route;
  const previousSelectedId = state.selectedId;
  state.route = routeId || null;
  if (previousRoute !== state.route) {
    state.journeyGuideOpen = false;
    state.comparison = null;
    if (state.route) state.detailTab = "overview";
  }
  activeCoordinateStackKey = null;
  const route = getActiveRoute();

  if (route) {
    selectedPlaceUrlActive = false;
    const visible = getVisiblePlaces();
    const firstVisibleRoutePlace = route.locations.find((id) => visible.some((place) => place.id === id));
    if (firstVisibleRoutePlace) state.selectedId = firstVisibleRoutePlace;
  } else if (previousRoute && state.selectedId) {
    selectedPlaceUrlActive = true;
  }

  const changedView = previousRoute !== state.route || previousSelectedId !== state.selectedId;
  renderAll({ urlMode: changedView ? "push" : "replace" });

  fitCurrentPlaces(true);
}

function selectRouteOption(routeId) {
  closeRouteMenu(true);
  closeDrawers();
  handleRouteSelection(routeId);
}

function handleRouteMenuKeydown(event) {
  if (event.target instanceof Element && event.target.closest("#routeMenuClose") && event.key !== "Escape") return;
  const options = [...routeMenu.querySelectorAll("[data-route-option]")];
  const activeOption = document.activeElement.closest?.("[data-route-option]")
    || routeMenu.querySelector("[data-route-option][tabindex='0']")
    || options[0];
  const currentIndex = Math.max(0, options.indexOf(activeOption));

  if (event.key === "Escape") {
    event.preventDefault();
    closeRouteMenu(true);
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (activeOption) selectRouteOption(activeOption.dataset.routeOption);
    return;
  }

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const offset = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (currentIndex + offset + options.length) % options.length;
    focusRouteOption(options[nextIndex]);
    return;
  }

  if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    focusRouteOption(event.key === "Home" ? options[0] : options[options.length - 1]);
  }
}

function bindRoutePicker() {
  if (routePicker.dataset.bound) return;

  routePickerButton.addEventListener("click", toggleRouteMenu);
  routePickerButton.addEventListener("keydown", (event) => {
    if (!routeMenu.hidden) {
      handleRouteMenuKeydown(event);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openRouteMenu(true);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      openRouteMenu(false);
      focusRouteOption(routeMenu.querySelector("[data-route-option]:last-child"));
    }
  });

  routeMenu.addEventListener("click", (event) => {
    const option = event.target.closest("[data-route-option]");
    if (!option) return;
    selectRouteOption(option.dataset.routeOption);
  });

  routeMenu.addEventListener("keydown", handleRouteMenuKeydown);

  document.addEventListener("click", (event) => {
    if (routeMenu.hidden || routePicker.contains(event.target) || routeMenu.contains(event.target)) return;
    closeRouteMenu();
  });

  routePicker.dataset.bound = "true";
}

function renderRoutePicker() {
  const focusedRoute = routeMenu.contains(document.activeElement)
    ? document.activeElement.closest("[data-route-option]")?.dataset.routeOption
    : undefined;
  const closeHadFocus = document.activeElement.id === "routeMenuClose";
  const previousScroll = routeMenu.querySelector(".route-menu-options")?.scrollTop || 0;
  const selected = getCurrentRouteOption();
  routePickerButton.setAttribute("aria-label", selected.id ? t(`Guides, ${selected.title} selected. Choose a guide`, `Guider, ${selected.title} vald. Välj en guide`) : t("Guides, explore journeys and themes", "Guider, utforska resor och teman"));
  routePickerButton.title = selected.id ? selected.title : t("Explore journeys and themes", "Utforska resor och teman");
  updateJourneyMenu({ options: getRouteOptions(), selected: selected.id, close: () => closeRouteMenu(true) });
  if (!routeMenu.hidden) {
    routeMenu.querySelector(".route-menu-options").scrollTop = previousScroll;
    if (closeHadFocus) document.getElementById("routeMenuClose").focus({ preventScroll: true });
    else if (focusedRoute !== undefined) {
      const focusedOption = [...routeMenu.querySelectorAll("[data-route-option]")]
        .find((option) => option.dataset.routeOption === focusedRoute);
      focusRouteOption(focusedOption);
    }
  }
  bindRoutePicker();
}

function renderFilterOptions() {
  const noun = getActiveRoute() ? "stop" : "place";
  const facets = placeFilterFacets(placesInJourney(allPlaces, getActiveRoute()), state, matchesSearch);
  const books = [...facets.books].sort(([a], [b]) => bookSort(a, b));
  const types = [...facets.types].sort(([a, countA], [b, countB]) => countB - countA || collator.compare(a, b));

  updateFilters({
    selected: { testament: state.testament, confidence: state.confidence, book: state.book, type: state.type },
    options: {
      testament: [{ value: "all", label: t("All", "Alla") }, ...Object.keys(testamentMeta).map(value => ({ value, label: testamentLabel(value) }))],
      confidence: [{ value: "all", label: t("Any", "Alla") }, ...confidenceOrder.map(value => ({ value, ...confidenceMeta[value], label: confidenceLabel(value) }))],
      book: [{ value: "all", label: t("All Bible books", "Alla bibelböcker") }, ...books.map(([value, n]) => ({
        value, label: `${bookLabelsById.get(value) || value} (${pluralize(n, noun)})`
      }))],
      type: [{ value: "all", label: t("All types", "Alla typer"), hint: pluralize(facets.allTypeCount, noun) },
        ...types.map(([value, n]) => ({ value, label: typeLabel(value), hint: pluralize(n, noun) }))]
    },
    onChange(field, value) {
      state[field] = value;
      renderAll();
      bindScrollEdgeContainers(filterPanel, { revealActive: true });
    }
  });
}

function renderActiveFilters(visiblePlaces) {
  const route = getActiveRoute();
  const tokens = getActiveFilterTokens();
  const filterCount = [state.testament, state.book, state.confidence, state.type].filter((value) => value !== "all").length;
  activeFilterCount.textContent = String(filterCount);
  activeFilterCount.hidden = filterCount === 0;
  syncFilterDrawerActions(visiblePlaces);
  syncSearchControls();

  const noun = route ? "stop" : "place";
  const label = tokens.length ? noun : route?.kind === "collection" ? "guide stop" : route ? "journey stop" : "mapped place";
  updateActiveFilters({
    tokens,
    summary: pluralize(visiblePlaces.length, label),
    reset: () => resetSearchAndFilters({ fitMap: true })
  });
}

function syncFilterDrawerActions(visiblePlaces) {
  const resultLabel = `${t("Show", "Visa")} ${pluralize(visiblePlaces.length, getActiveRoute() ? "stop" : "place")}`;
  filterDone.textContent = resultLabel;
  filterDone.setAttribute("aria-label", `${resultLabel} ${t("and close filters", "och stäng filter")}`);
  clearFilters.disabled = !hasActivePlaceFilters();
  clearFilters.setAttribute(
    "aria-label",
    hasActivePlaceFilters() ? t("Reset filters", "Återställ filter") : t("Reset filters: no filters to reset", "Återställ filter – inga aktiva filter")
  );
  const query = activeSearchLabel();
  const route = getActiveRoute();
  document.getElementById("filterContext").hidden = !(route || query);
  document.getElementById("filterContextText").textContent = [route ? route.title : "", query ? `${t("Search", "Sök")}: “${query}”` : ""].filter(Boolean).join(" · ");
  document.getElementById("filterClearSearch").hidden = !query;
}

function formatNumber(value) {
  return locale.number(value || 0);
}

function pluralize(count, singular) {
  return locale.count(count, singular);
}

function ensureDetailState(place) {
  const nextId = place?.id || null;
  if (detailPlaceId === nextId) return false;
  detailPlaceId = nextId;
  state.comparison = null;
  state.detailTab = "overview";
  state.referenceBook = "all";
  state.referenceSearch = "";
  state.referenceLimit = REFERENCE_PAGE_SIZE;
  return true;
}

function referenceDetailsForPlace(place) {
  if (Array.isArray(place?.referenceDetails) && place.referenceDetails.length) {
    return place.referenceDetails;
  }

  return (place?.references || []).map((readable, index) => {
    const bookId = place.books.find((book) => readable.startsWith(book)) || place.books[0] || "Unknown";
    return {
      bookId,
      bookLabel: bookId,
      testament: place.testaments[0] || "OT",
      chapter: null,
      verse: null,
      readable,
      osis: "",
      sort: index
    };
  });
}

function referenceBookCounts(place) {
  const counts = new Map();
  referenceDetailsForPlace(place).forEach((reference) => {
    const key = reference.bookId || "Unknown";
    const existing = counts.get(key) || {
      bookId: key,
      bookLabel: bookLabel(reference),
      testament: reference.testament || null,
      count: 0
    };
    existing.count += 1;
    counts.set(key, existing);
  });

  return [...counts.values()].sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return bookSort(a.bookId, b.bookId);
  });
}

function referenceSummaryForPlace(place) {
  const details = referenceDetailsForPlace(place);
  if (place?.referenceSummary && place.referenceSummary.total === details.length) {
    return place.referenceSummary;
  }

  const bookCounts = referenceBookCounts(place);
  return {
    total: details.length,
    bookCount: bookCounts.length,
    oldTestamentCount: details.filter((reference) => reference.testament === "OT").length,
    newTestamentCount: details.filter((reference) => reference.testament === "NT").length,
    topBooks: bookCounts.slice(0, 5)
  };
}

function normalizeReferenceBook(place) {
  if (state.referenceBook === "all") return;
  if (referenceBookCounts(place).some((book) => book.bookId === state.referenceBook)) return;
  state.referenceBook = "all";
}

function openBibleScoreLine(place) {
  const confidence = confidenceLabel(place.confidence);
  if (!Number.isFinite(place.confidenceScore)) return `${confidence} ${t("confidence", "säkerhet")}`;
  return `${formatNumber(place.confidenceScore)} (${confidence} ${t("confidence", "säkerhet")})`;
}

function openBibleSourceCatalogueLine(place) {
  if (!Number.isInteger(place.identificationSourceCount)) return null;
  if (locale.sv) return `OpenBible anger ${pluralize(place.identificationSourceCount, "source reference")} för den här platsen.`;
  return `OpenBible catalogues ${pluralize(place.identificationSourceCount, "source reference")} for this biblical place.`;
}

function openBibleScoringVotesLine(place) {
  if (!Number.isFinite(place.voteCount)) return t("The selected identification has no scored-vote count in this snapshot.", "Uppgift om antal röster saknas för den här identifieringen.");
  const voteText = pluralize(place.voteCount, "scored source vote");
  if (locale.sv) return `Förslaget har ${voteText}${Number.isFinite(place.voteTotal) ? ` med den viktade summan ${formatNumber(place.voteTotal)}` : ""}.`;
  return Number.isFinite(place.voteTotal)
    ? `The selected identification has ${voteText}, with weighted total ${formatNumber(place.voteTotal)}.`
    : `The selected identification has ${voteText}.`;
}

function overviewLocationNote(place) {
  const role = place.bestIdentification?.resolution?.lonlatType;
  const notes = [];
  if (place.confidence === "unknown") notes.push(t("The location is uncertain.", "Platsens läge är osäkert."));
  if (role === "representative point") {
    if (place.bestIdentification.resolution.type === "river" && place.bestIdentification.modern.precision?.description === "mouth of river") {
      return t("The marker shows a river mouth.", "Markören visar en flodmynning.");
    }
    const type = place.bestIdentification.resolution.type;
    notes.push(type === "river" || type === "road"
      ? t(`The marker shows one point along the ${type}.`, `Markören visar en punkt längs ${type === "river" ? "floden" : "vägen"}.`)
      : t("The marker represents a wider area.", "Markören representerar ett större område."));
  }
  if (role === "center") notes.push(t("The marker shows the approximate center of the area.", "Markören visar områdets ungefärliga mittpunkt."));
  if (role === "settlement") notes.push(t("The exact site within the settlement is uncertain.", "Det exakta läget inom orten är osäkert."));
  return notes.join(" ");
}

function groupReferenceResults(references) {
  const groups = new Map();
  references.forEach((reference) => {
    const testament = reference.testament || "unknown";
    const testamentGroup = groups.get(testament) || {
      testament,
      books: new Map()
    };

    const bookKey = reference.bookId || "Unknown";
    const bookGroup = testamentGroup.books.get(bookKey) || {
      bookId: bookKey,
      bookLabel: bookLabel(reference),
      count: 0,
      chapters: new Map()
    };
    bookGroup.count += 1;

    const { chapter } = displayAddress(reference, locale.language);
    const chapterKey = Number.isInteger(chapter) ? String(chapter) : "other";
    if (!bookGroup.chapters.has(chapterKey)) bookGroup.chapters.set(chapterKey, []);
    bookGroup.chapters.get(chapterKey).push(reference);
    testamentGroup.books.set(bookKey, bookGroup);
    groups.set(testament, testamentGroup);
  });

  return ["OT", "NT", "unknown"]
    .filter((key) => groups.has(key))
    .map((key) => {
      const group = groups.get(key);
      return {
        ...group,
        books: [...group.books.values()].sort((a, b) => bookSort(a.bookId, b.bookId))
      };
    });
}

function referenceResults(references) {
  const search = state.referenceSearch.trim().toLowerCase();
  const matches = references
    .filter(ref => (state.referenceBook === "all" || ref.bookId === state.referenceBook) && referenceMatchesSearch(ref, search, locale.language))
    .sort((a, b) => a.sort - b.sort);
  const visible = matches.slice(0, state.referenceLimit);
  return {
    filtered: matches.length,
    shown: visible.length,
    next: Math.min(REFERENCE_PAGE_SIZE, matches.length - visible.length),
    multiple: new Set(matches.map(ref => ref.testament)).size > 1,
    groups: groupReferenceResults(visible).map(group => ({
      ...group, label: testamentLabel(group.testament) || t("Other verse references", "Övriga bibelställen")
    }))
  };
}

function proposalName(item) {
  const name = item.description || item.name;
  return (locale.sv ? locationSv(name) : name) || t("Other possible location", "Annan möjlig plats");
}

function pointDistance(place, alternative) {
  const km = separationKm(place, alternative);
  if (!km) return t("Same map point", "Samma kartpunkt");
  if (km < 1) return formatNumber(Math.max(1, Math.round(km * 1000))) + " m";
  return formatNumber(km < 10 ? Math.round(km * 10) / 10 : Math.round(km)) + " km";
}

function geographyEvidence(place) {
  if (!mapLoaded || !geography || geography.placeId !== place.id) return;
  if (geography.failed) return {
    failed: true,
    note: t("Additional map data could not load. The marker is still available.", "Extra kartdata kunde inte hämtas. Markören finns kvar."),
    retry: () => loadGeography(place.id, true)
  };
  const path = geography.type === "LineString";
  let note;
  if (geography.kind === "region") {
    note = t("Darker shading shows where more sources agree on the region’s extent. Its borders are uncertain.",
      "Mörkare partier visar var fler källor är överens om områdets utbredning. Gränserna är osäkra.");
  } else if (geography.kind === "approximate") {
    note = path ? t("The line shows an approximate course.", "Linjen visar en ungefärlig sträckning.")
      : t("The shaded area shows an estimated extent.", "Det skuggade området visar den ungefärliga utbredningen.");
  } else {
    note = path ? t("The line follows a modern course, which may have changed since biblical times.",
      "Linjen visar en nutida sträckning som kan ha ändrats sedan biblisk tid.")
      : t("The outline follows modern geography. The landscape may have changed since biblical times.",
        "Konturen visar dagens geografi. Landskapet kan ha förändrats sedan biblisk tid.");
  }
  if (place.id === "a012705") note = t("The modern course from Khartoum to the Rosetta mouth ends about 800 m from the marker on this map. The delta channels have changed since antiquity.",
    "Linjen visar dagens lopp från Khartoum till Rosettagrenens mynning. Den slutar cirka 800 m från markören. Deltats flodarmar har ändrats sedan antiken.");
  return {
    note,
    frame: target => centerPlaceFromDetails(place.id, target),
    label: path ? t("Show mapped course", "Visa sträckningen") : t("Show area", "Visa området")
  };
}

function locationEvidence(place) {
  const best = place.bestIdentification;
  const modern = best?.modern;
  const source = modern?.coordinateSource;
  const modernName = modern?.name || best?.name || t("No named modern identification", "Nutida namn saknas");
  const description = proposalName(best);
  const review = identificationNotes[place.id];
  return {
    description,
    confidence: confidenceLabel(place.confidence), level: place.confidence,
    note: review?.[locale.language] || overviewLocationNote(place),
    review: review && { url: review.url, source: review.source },
    geography: geographyEvidence(place),
    compare: mapLoaded && !mapFallback.classList.contains("is-visible") ? compareLocation : undefined,
    comparing: state.comparison?.modernId,
    coordinateSource: source,
    precision: (locale.sv && precisionSv[modern?.precision?.description]) || modern?.precision?.description || t("No precision description is listed.", "Uppgift om precision saknas."),
    modernName: locale.sv ? locationSv(modernName) : modernName,
    notes: [
      { title: t("General-location notes", "Anmärkningar om läget"), items: modern?.accuracyNotes || [] },
      { title: t("Point-selection notes", "Anmärkningar om kartpunkten"), items: modern?.precisionNotes || [] }
    ],
    alternatives: place.alternatives.map(item => ({
      id: item.modernId, name: proposalName(item), url: item.modern.url,
      distance: pointDistance(place, item), samePoint: !separationKm(place, item),
      approximate: item.resolution.lonlatType !== "point",
      confidence: confidenceLabel(item.confidence), score: item.locationScore
    })),
    candidates: place.candidateCount, sourceScore: openBibleScoreLine(place),
    votes: openBibleScoringVotesLine(place), catalogue: openBibleSourceCatalogueLine(place),
    license: sourceMeta.license, source: place.links.openBible, modern: modern?.url, wikidata: place.links.wikidata
  };
}

function readerReferences(place, visiblePlaces, references) {
  const summary = referenceSummaryForPlace(place);
  const books = referenceBookCounts(place);
  function refresh() {
    renderDetails(place, visiblePlaces);
    requestUrlSync("replace");
  }
  return {
    total: summary.total, ordered: [...books].sort((a, b) => bookSort(a.bookId, b.bookId)),
    book: state.referenceBook, search: state.referenceSearch,
    results: state.detailTab === "references" ? referenceResults(references) : undefined,
    setFilter(field, value) {
      state[field] = value;
      state.referenceLimit = REFERENCE_PAGE_SIZE;
      refresh();
    },
    showMore() {
      state.referenceLimit += REFERENCE_PAGE_SIZE;
      refresh();
    }
  };
}

function readerPlace(place) {
  return place && { id: place.id, name: displayPlaceName(place) };
}

function renderDetails(place, visiblePlaces) {
  const shouldResetScroll = ensureDetailState(place);
  const route = getActiveRoute();
  if (!place) {
    const featured = [DEFAULT_SELECTED_PLACE_ID, "a112427", "a5feb15", "ae41ab4"]
      .map(id => visiblePlaces.find(item => item.id === id)).filter(Boolean);
    const starters = (route || !featured.length ? visiblePlaces : featured).slice(0, 4);
    updatePanel({ empty: {
      title: starters.length ? route ? t("Choose a stop", "Välj ett stopp") : t("Explore a place", "Utforska en plats") : route ? t("No matching stops", "Inga matchande stopp") : t("No matching places", "Inga matchande platser"),
      body: starters.length ? route ? t("Select a numbered stop or choose one below.", "Välj ett numrerat stopp på kartan eller i listan nedan.") : t("Search by name or Bible reference, or start with one of these places.", "Sök efter ett namn eller bibelställe eller börja med en av de här platserna.")
        : t("Try another search or reset the filters.", "Prova en annan sökning eller återställ filtren."),
      items: starters.map(item => ({ ...readerPlace(item), count: item.verseCount })),
      select: id => selectPlace(id, { focusMap: true, revealSheet: true }),
      reset: () => resetSearchAndFilters({ fitMap: true })
    } });
    if (shouldResetScroll) resetDetailScroll();
    return;
  }

  normalizeReferenceBook(place);
  const context = placeContext[place.id];
  const references = referenceDetailsForPlace(place);
  const swedish = locale.sv ? placesSv[place.id] : null;
  const introduction = locale.sv && (swedish?.summary || nameNotesSv[place.id]?.note);
  const stop = route?.stops.find(item => item.id === place.id);
  const featured = (swedish?.references || context?.references || [])
    .map(label => references.find(ref => ref.readable === label)).filter(Boolean);
  // Short lists read in full on the overview. Longer ones lead with a few passages.
  const preview = stop ? stopPassages(stop, references) : references.length <= 12 ? references : featured.length ? featured : references.slice(0, 3);
  const visibleIds = new Set(visiblePlaces.map(item => item.id));
  const order = route ? route.locations.map(placeById).filter(item => item && visibleIds.has(item.id)) : visiblePlaces;
  const index = order.findIndex(item => item.id === place.id);
  const journey = route && {
    ...route, language: route.language || "en", position: route.locations.indexOf(place.id) + 1, open: state.journeyGuideOpen,
    stops: route.locations.map(id => ({ ...readerPlace(placeById(id)), visible: visibleIds.has(id) })),
    toggle() {
      state.journeyGuideOpen = !state.journeyGuideOpen;
      renderDetails(place, visiblePlaces);
      requestUrlSync("replace");
    },
    leave() {
      if (isMobileLayout()) setPlaceSheetState("peek", { updateMapPadding: false, animate: false });
      handleRouteSelection(null);
      mapStage.focus({ preventScroll: true });
    }
  };
  const fallback = !mapLoaded || mapFallback.classList.contains("is-visible");
  updatePanel({ reader: {
    place: {
      ...readerPlace(place), accessible: accessiblePlaceName(place),
      type: placeTypeLabel(place), variant: route ? "" : placeVariantLabel(place),
      testaments: place.testaments.length === 2 ? t("Old & New Testament", "Gamla och Nya testamentet")
        : place.testaments.map(key => testamentLabel(key) || key).join(", ") || t("Related historical place", "Relaterad historisk plats")
    },
    illustration: illustrationFor(place.id, route?.id, locale.language),
    tab: state.detailTab, onTab: tab => setDetailTab(tab, place, visiblePlaces),
    context: stop?.text || introduction || context?.summary,
    contextLanguage: stop ? locale.language : introduction ? "sv" : "en",
    passages: preview,
    references: readerReferences(place, visiblePlaces, references), evidence: locationEvidence(place),
    journey, related: storyRoutes.filter(item => item.locations.includes(place.id)), onRoute: handleRouteSelection,
    previous: readerPlace(order[index - 1]), next: index >= 0 ? readerPlace(order[index + 1]) : undefined,
    position: index >= 0 ? `${formatNumber(index + 1)} ${t("of", "av")} ${formatNumber(order.length)}` : `${formatNumber(order.length)} ${t("visible", "synliga")}`,
    onPlace: selectPlaceFromDetailNav,
    fallback,
    onMap: fallback ? revealSearchResults : () => centerPlaceFromDetails(place.id)
  } });
  if (shouldResetScroll) resetDetailScroll();
  requestAnimationFrame(syncDetailScrollState);
}

function placeListKeyFor(visiblePlaces) {
  return visiblePlaces.map((place) => place.id).join("|");
}

function searchReasonsForPlace(place) {
  const match = searchMatchesById.get(place.id);
  const bookReason = match?.reasonsByBook?.get(state.book);
  if (bookReason) return [bookReason];
  return (match?.reasons || [])
    .filter((reason) => reason.kind !== "name");
}

function placeEntry(place) {
  const route = getActiveRoute();
  return {
    id: place.id, name: displayPlaceName(place), type: placeTypeLabel(place),
    variant: route ? "" : placeVariantLabel(place), verses: place.verseCount,
    confidence: confidenceLabel(place.confidence), step: (route?.locations.indexOf(place.id) ?? -1) + 1,
    reasons: searchReasonsForPlace(place)
  };
}

function placesForActiveCoordinateStack(visiblePlaces = visiblePlacesCache) {
  if (!activeCoordinateStackKey) return null;
  return groupPlacesByCoordinate(visiblePlaces).get(activeCoordinateStackKey) || [];
}

function syncPlacesPanelContext(stackPlaces) {
  const inStackMode = Array.isArray(stackPlaces);
  const inSearchMode = !inStackMode && Boolean(activeSearchLabel());
  const route = getActiveRoute();
  const filters = getActiveFilterTokens({ includeSearch: false });
  const filterText = filters.length ? `${t("Filters", "Filter")}: ${filters.join(" · ")}` : "";
  placesPanel.classList.toggle("is-search-mode", inSearchMode);
  placesKicker.textContent = inStackMode ? t("Same map point", "Samma kartpunkt") : inSearchMode ? route ? t("Search this guide", "Sök i guiden") : t("Search", "Sök") : route?.kind === "collection" ? t("Themed guide", "Temaguide") : route ? t("Journey guide", "Reseguide") : t("Current places", "Aktuella platser");
  placesTitle.textContent = inStackMode ? t("Choose a place", "Välj en plats") : inSearchMode ? t("Search results", "Sökresultat") : route ? t("Guide stops", "Guidens stopp") : t("Place list", "Platslista");
  placesSearchForm.hidden = inStackMode;
  placesContextNote.textContent = inStackMode
    ? `${t(`These ${formatNumber(stackPlaces.length)} visible places share this mapped coordinate.`, `${formatNumber(stackPlaces.length)} platser delar den här kartpunkten.`)}${filterText ? ` ${filterText}.` : ""}`
    : [route?.title, filterText].filter(Boolean).join(" · ");
  placesContextNote.hidden = !placesContextNote.textContent;
  placesClearFilters.hidden = inStackMode || !filters.length;
  placesContextRow.hidden = placesContextNote.hidden && placesClearFilters.hidden;
  if (placesContextNote.hidden) placesPanel.removeAttribute("aria-describedby");
  else placesPanel.setAttribute("aria-describedby", "placesContextNote");
}

function renderPlacesPanel(visiblePlaces = visiblePlacesCache) {
  const search = Boolean(activeSearchLabel());
  const choices = [
    ...(search ? [{ value: "auto", label: t("Best match", "Bästa träff") }] : []),
    { value: "references", label: t("Most references", "Flest bibelställen") }, { value: "name", label: t("Name, A–Z", "Namn, A–Ö") }
  ];
  const optionMarkup = choices.map(({ value, label }) => `<option value="${value}">${label}</option>`).join("");
  if (placeOrderSelect.innerHTML !== optionMarkup) placeOrderSelect.innerHTML = optionMarkup;
  placeOrderSelect.value = !search && state.placeOrder === "auto" ? "references" : state.placeOrder;
  placesListTools.hidden = Boolean(getActiveRoute() || activeCoordinateStackKey || visiblePlaces.length < 2);
  const stackPlaces = placesForActiveCoordinateStack(visiblePlaces);
  syncPlacesPanelContext(stackPlaces);
  renderPlaceList(stackPlaces || visiblePlaces);
}

function openCoordinateStack(key) {
  const stackPlaces = groupPlacesByCoordinate(visiblePlacesCache).get(key) || [];
  if (stackPlaces.length < 2) {
    if (stackPlaces.length === 1) selectPlace(stackPlaces[0].id, { revealSheet: true });
    return;
  }

  activeCoordinateStackKey = key;
  placeListRenderKey = "";
  mapStage.focus({ preventScroll: true });
  if (isMobileLayout()) setPlaceSheetState("peek", { animate: false });
  setDrawer("places", true);
}

function extendPlaceList({ restoreFocusToLoadMore = false } = {}) {
  const allVisiblePlaces = visiblePlacesCache.length ? visiblePlacesCache : getVisiblePlaces();
  const visiblePlaces = placesForActiveCoordinateStack(allVisiblePlaces) || allVisiblePlaces;
  if (state.placeListLimit >= visiblePlaces.length) return;
  const scrollTopBeforeLoad = placeList.scrollTop;
  const firstNewIndex = state.placeListLimit;
  state.placeListLimit = Math.min(visiblePlaces.length, state.placeListLimit + PLACE_LIST_PAGE_SIZE);
  renderPlacesPanel(allVisiblePlaces);
  placeList.scrollTop = scrollTopBeforeLoad;
  if (restoreFocusToLoadMore) {
    requestAnimationFrame(() => {
      const firstNewRow = [...placeList.querySelectorAll("[data-place]")].find((row) => row.dataset.place === visiblePlaces[firstNewIndex]?.id);
      firstNewRow?.focus({ preventScroll: true });
      firstNewRow?.scrollIntoView({ block: "nearest", behavior: "auto" });
    });
  }
}

function observePlaceListMore(button) {
  if (placeListObserver) {
    placeListObserver.disconnect();
    placeListObserver = null;
  }

  if (!button || !("IntersectionObserver" in window)) return;

  placeListObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) extendPlaceList();
  }, {
    root: placeList,
    rootMargin: "220px 0px",
    threshold: 0.01
  });
  placeListObserver.observe(button);
}

function selectedPlaceListRow() {
  return [...placeList.querySelectorAll("[data-place]")]
    .find((button) => button.dataset.place === state.selectedId) || null;
}

function revealSelectedPlaceInList({ force = false } = {}) {
  if (openDrawer !== "places") return;
  const selectedRow = selectedPlaceListRow();
  if (!selectedRow) return;

  const listRect = placeList.getBoundingClientRect();
  const rowRect = selectedRow.getBoundingClientRect();
  const isVisible = rowRect.top >= listRect.top + 8 && rowRect.bottom <= listRect.bottom - 8;
  if (!force && isVisible) return;

  selectedRow.scrollIntoView({
    block: "nearest",
    inline: "nearest",
    behavior: scrollBehavior()
  });
  requestAnimationFrame(() => syncScrollEdgeState(placeList));
}

function renderPlaceList(visiblePlaces) {
  const route = getActiveRoute();
  const noun = route ? "stop" : "place";
  if (!visiblePlaces.length) {
    observePlaceListMore(null);
    placeListRenderKey = "";
    state.placeListLimit = PLACE_LIST_PAGE_SIZE;
    listCounter.textContent = pluralize(0, noun);
    const query = activeSearchLabel();
    const focusResults = () => (placeList.querySelector("[data-place]") || placesClose).focus({ preventScroll: true });
    updateList({
      query, journey: Boolean(route),
      suggestions: query ? suggestPlaceNames(placesInJourney(allPlaces.filter(matchesPlaceFilters), route), query) : [],
      reset() {
        resetSearchAndFilters({ fitMap: true });
        focusResults();
      },
      leave() {
        handleRouteSelection(null);
        requestAnimationFrame(focusResults);
      },
      suggest(name) {
        placesSearchInput.value = name;
        submitSearch(placesSearchInput);
      }
    });
    return;
  }

  const nextKey = placeListKeyFor(visiblePlaces);
  if (nextKey !== placeListRenderKey) {
    placeListRenderKey = nextKey;
    state.placeListLimit = PLACE_LIST_PAGE_SIZE;
    placeList.scrollTop = 0;
  }

  const renderedCount = Math.min(state.placeListLimit, visiblePlaces.length);
  const visibleSlice = visiblePlaces.slice(0, renderedCount);
  const hidden = visiblePlaces.length - renderedCount;
  const selectedIndex = visiblePlaces.findIndex((place) => place.id === state.selectedId);
  listCounter.textContent = pluralize(visiblePlaces.length, noun);
  updateList({
    label: activeCoordinateStackKey ? t("Places at this map point", "Platser vid samma kartpunkt")
      : activeSearchLabel() ? t("Search results", "Sökresultat") : route ? t("Guide stops", "Guidens stopp") : t("Current places", "Aktuella platser"),
    pinned: selectedIndex >= renderedCount ? { item: placeEntry(visiblePlaces[selectedIndex]), index: selectedIndex } : undefined,
    rows: visibleSlice.map(placeEntry), total: visiblePlaces.length, selected: state.selectedId,
    select: selectPlaceFromList,
    next: Math.min(PLACE_LIST_PAGE_SIZE, hidden),
    load: () => extendPlaceList({ restoreFocusToLoadMore: true }),
    end: activeCoordinateStackKey ? `${listCounter.textContent} ${t("at this map point.", "vid den här kartpunkten.")}`
      : route ? `${listCounter.textContent} ${t("in this guide.", "i guiden.")}` : `${t("Showing all", "Visar alla")} ${listCounter.textContent}.`
  });
  observePlaceListMore(document.getElementById("placeListMore"));
}

function handlePlaceListScroll() {
  if (openDrawer !== "places") return;
  if (placeList.scrollTop + placeList.clientHeight < placeList.scrollHeight - 260) return;
  extendPlaceList();
}

function summaryAnnouncementFor(visiblePlaces) {
  const route = getActiveRoute();
  const noun = route ? "stop" : "place";
  const query = activeSearchLabel();
  if (locale.sv) {
    const total = pluralize(visiblePlaces.length, noun);
    if (query) return visiblePlaces.length ? `${total} matchar ”${query}”. Öppna listan för mer information.`
      : `Inga träffar för ”${query}”. Prova ett annat namn eller bibelställe, eller återställ filtren.`;
    if (hasActivePlaceFilters()) return `${total} matchar filtren.`;
  }
  if (query) {
    if (!visiblePlaces.length) {
      const filterContext = hasActivePlaceFilters() ? " with the current filters" : "";
      const filterSuggestion = hasActivePlaceFilters() ? " You can also reset the current filters." : "";
      return `No ${noun}s match “${query}”${filterContext}. Try another name, location, Bible reference, type, or guide.${filterSuggestion}`;
    }
    return `${pluralize(visiblePlaces.length, noun)} ${visiblePlaces.length === 1 ? "matches" : "match"} “${query}”. Open the ${route ? "stop" : "place"} list to see why.`;
  }

  if (hasActivePlaceFilters()) {
    return `${pluralize(visiblePlaces.length, noun)} ${visiblePlaces.length === 1 ? "matches" : "match"} the current filters.`;
  }
  return route ? route.description : t("All mapped OpenBible places are visible.", "Alla kartlagda platser från OpenBible visas.");
}

function updateSummaryAnnouncement(visiblePlaces, { immediate = false } = {}) {
  const message = summaryAnnouncementFor(visiblePlaces);
  window.clearTimeout(summaryAnnouncementTimer);
  if (summaryText.textContent === message) return;

  const announce = () => {
    summaryText.textContent = message;
  };

  if (immediate) {
    announce();
  } else {
    summaryAnnouncementTimer = window.setTimeout(announce, 300);
  }
}

function renderSummary(visiblePlaces, { immediate = true } = {}) {
  const query = activeSearchLabel();
  const route = getActiveRoute();
  document.body.classList.toggle("has-journey", Boolean(route));
  leaveJourney.hidden = !route;
  renderMapLegend(route);
  const routeWithoutStops = route && !visibleRoutePlaces(route, visiblePlaces).length;
  const contextNote = document.getElementById("mapContextNote");
  contextNote.hidden = visiblePlaces.length > 0 && !routeWithoutStops;
  const canSearchAtlas = Boolean(route && query && !visiblePlaces.length);
  document.getElementById("mapSearchWholeAtlas").hidden = !canSearchAtlas;
  document.getElementById("resetMapFilters").hidden = canSearchAtlas;
  document.getElementById("mapContextText").textContent = routeWithoutStops
    ? t(`No stops in “${route.title}” match the current search or filters.`, `Inga stopp i ”${route.title}” matchar sökningen eller filtren.`)
    : t("No places match the current search or filters.", "Inga platser matchar sökningen eller filtren.");
  document.getElementById("mapTitle").textContent = route?.title || (query ? t("Places matching your search", "Platser som matchar sökningen") : t("Explore the biblical world", "Utforska Bibelns värld"));
  document.getElementById("mapTitle").lang = route ? route.language || "en" : locale.language;
  zoomHome.disabled = !mapLoaded || !visiblePlaces.length;
  const fitLabel = state.comparison ? t("Fit both locations", "Visa båda platserna") : route && !routeWithoutStops ? t("Fit all stops", "Visa alla stopp") : query || hasActivePlaceFilters() ? t("Fit matching places", "Visa matchande platser") : t("Fit all places", "Visa alla platser");
  zoomHome.setAttribute("aria-label", fitLabel);
  zoomHome.title = fitLabel;
  visibleCount.textContent = formatNumber(visiblePlaces.length);
  document.getElementById("placesToggleLabel").textContent = route ? t("Stops", "Stopp") : t("Places", "Platser");
  placesToggle.setAttribute(
    "aria-label",
    `${route ? t("Stops", "Stopp") : t("Places", "Platser")} ${formatNumber(visiblePlaces.length)}: ${query ? t("open search results", "öppna sökresultat") : route ? t("open guide stops", "öppna guidens stopp") : t("open place list", "öppna platslistan")}`
  );
  listCounter.textContent = pluralize(visiblePlaces.length, route ? "stop" : "place");

  updateSummaryAnnouncement(visiblePlaces, { immediate });
}

function syncDocumentTitle() {
  const selected = selectedPlaceUrlActive ? placeById(state.selectedId) : null;
  const route = getActiveRoute();
  const query = activeSearchLabel();
  const shortQuery = Array.from(query).length > 60 ? `${Array.from(query).slice(0, 57).join("")}…` : query;
  const context = route?.title || (query ? `${t("Search", "Sök")}: ${shortQuery}` : "");
  const title = [selected ? displayPlaceName(selected) : "", context].filter(Boolean).join(" · ");
  document.title = title ? `${title} | ${t("Bible Map", "Bibelkartan")}` : t("Bible Map | Atlas of the biblical world", "Bibelkartan | Atlas över Bibelns värld");
}

function renderMapLegend(route) {
  const comparing = Boolean(state.comparison);
  comparisonExit.hidden = !comparing;
  mapLegend.style.visibility = comparing ? "hidden" : "";
  const nextKey = `${locale.language}:${route?.id || "atlas"}`;
  if (mapLegendBody.dataset.context === nextKey) return;
  mapLegendBody.dataset.context = nextKey;
  document.querySelector(".legend-summary-dots").hidden = Boolean(route);
  if (!route) {
    mapLegendBody.replaceChildren(...atlasLegendNodes);
    return;
  }
  mapLegendBody.innerHTML = `
    <div class="journey-key-row"><span class="legend-step-marker" aria-hidden="true">1</span><p>${t("Numbers follow the guide’s stop list. Select a stop to explore it.", "Siffrorna följer ordningen i guiden. Välj ett stopp för att läsa mer.")}</p></div>
    <div class="journey-key-row"><span class="legend-stop-group" aria-hidden="true">3<small>${t("stops", "stopp")}</small></span><p>${t("Nearby stops share a group. Select it to zoom in; stops at the same point open a list.", "Närliggande stopp visas i en grupp. Välj gruppen för att zooma in. Stopp på samma punkt visas i en lista.")}</p></div>
    ${route.kind === "collection" ? `<p>${t("These places share a theme. The numbers give a reading order.", "Platserna har ett gemensamt tema. Siffrorna visar i vilken ordning du kan läsa om dem.")}</p>` : `
    <div class="journey-key-row"><span class="legend-route-line" aria-hidden="true"></span><p>${t("Dashed lines connect selected places schematically. They do not trace an exact historical path.", "Streckade linjer visar ordningen mellan stoppen. Den historiska färdvägen kan ha sett annorlunda ut.")}</p></div>`}
    <p class="legend-caveat">${t("Clay highlights your selected stop. Open the place for its location confidence.", "Det valda stoppet markeras i terrakotta. Öppna platsen för att se hur säkert den har identifierats.")}</p>
    ${keyboardHint.outerHTML}
  `;
}

function renderMobilePlaceSummary(place) {
  if (!place) {
    mobilePlaceSummary.disabled = true;
    mobilePlaceSummaryTitle.textContent = t("No selected place", "Ingen plats vald");
    mobilePlaceSummaryMeta.textContent = t("Adjust filters or select a visible map point.", "Ändra filtren eller välj en punkt på kartan.");
    mobilePlaceSummaryAction.textContent = t("Unavailable", "Ej tillgänglig");
    mobilePlaceSummary.removeAttribute("aria-label");
    return;
  }

  const summary = referenceSummaryForPlace(place);
  const route = getActiveRoute();
  const routePosition = route?.locations.indexOf(place.id) ?? -1;
  mobilePlaceSummary.disabled = false;
  mobilePlaceSummaryTitle.textContent = displayPlaceName(place);
  const types = place.types.filter(type => type !== "special");
  const kind = types.length > 2 ? t("Multiple types", "Flera typer") : types.map(typeLabel).join(" / ") || placeTypeLabel(place);
  mobilePlaceSummaryMeta.textContent = state.comparison
    ? t("Comparing proposed locations", "Jämför föreslagna platser") : routePosition >= 0
    ? `${t("Stop", "Stopp")} ${routePosition + 1} ${t("of", "av")} ${route.locations.length} · ${route.title}`
    : `${kind} · ${confidenceLabel(place.confidence)} ${t("confidence", "säkerhet")} · ${summary.total ? pluralize(summary.total, "verse") : t("No verses", "Inga verser")}`;
}

function renderAbout() {
  updateAbout({ source: sourceMeta });
}

function syncCompass() {
  if (!mapLoaded || !map) {
    compassReset.style.setProperty("--compass-rotation", "0deg");
    return;
  }
  compassReset.style.setProperty("--compass-rotation", `${-map.getBearing()}deg`);
}

function textFieldMentionsName(value) {
  if (typeof value === "string") return value.includes("name");
  if (Array.isArray(value)) return value.some(textFieldMentionsName);
  return false;
}

function localizeBaseMap() {
  if (!map) return;
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return;

  const labelExpression = [
    "coalesce",
    ...(locale.sv ? [["get", "name:sv"]] : []),
    ["get", "name:en"],
    ["get", "name:latin"],
    ["get", "name_int"],
    ["get", "name"],
    ["get", "name:nonlatin"]
  ];

  style.layers.forEach((layer) => {
    if (layer.type !== "symbol" || layer.id.startsWith("openbible-") || layer.id.startsWith("story-")) return;
    const textField = layer.layout && layer.layout["text-field"];
    if (!textFieldMentionsName(textField)) return;
    try {
      map.setLayoutProperty(layer.id, "text-field", labelExpression);
    } catch (error) {
      // Some vendor style layers do not accept late text-field changes.
    }
  });
}

function firstBaseSymbolLayerId() {
  if (!map) return undefined;
  const style = map.getStyle();
  if (!style || !Array.isArray(style.layers)) return undefined;
  return style.layers.find((layer) => layer.type === "symbol" && !layer.id.startsWith("openbible-"))?.id;
}

function ensureMapViewLayer(overlay) {
  if (!mapLoaded || !map || !overlay) return;
  const beforeLayerId = firstBaseSymbolLayerId() || map.getLayer("openbible-geography-fill")?.id;

  if (failedMapViewSourceIds.has(overlay.sourceId)) {
    if (map.getLayer(overlay.layer.id)) map.removeLayer(overlay.layer.id);
    if (map.getSource(overlay.sourceId)) map.removeSource(overlay.sourceId);
    failedMapViewSourceIds.delete(overlay.sourceId);
  }

  if (!map.getSource(overlay.sourceId)) {
    map.addSource(overlay.sourceId, overlay.source);
  }
  if (!map.getLayer(overlay.layer.id)) {
    map.addLayer(overlay.layer, beforeLayerId);
  }
}

function activeMapViewOverlay() {
  const activeLayerId = mapViewById(state.mapView).overlay?.layerId;
  return mapViewOverlays.find(({ layer }) => layer.id === activeLayerId) || null;
}

function syncMapViewControl() {
  mapViewSwitcher.disabled = !mapLoaded;
  mapViewSwitcher.dataset.activeView = state.mapView;
  mapViewInputs.forEach((input) => {
    input.checked = input.value === state.mapView;
  });
}

function announceMapView(message, { visible = false, compactMessage = message } = {}) {
  if (!visible && document.activeElement === mapViewDismiss) focusMapViewControl();
  mapViewSwitcher.classList.toggle("has-source-error", visible);
  mapViewStatus.classList.toggle("is-visible", visible);
  mapViewStatus.classList.toggle("sr-only", !visible);
  mapViewDismiss.hidden = !visible;
  mapViewFullMessage.textContent = "";
  mapViewCompactMessage.textContent = "";
  window.requestAnimationFrame(() => {
    mapViewFullMessage.textContent = message;
    mapViewCompactMessage.textContent = compactMessage;
    if (visible && mapStage.contains(document.activeElement) && getComputedStyle(document.activeElement).visibility === "hidden") {
      mapViewDismiss.focus({ preventScroll: true });
    }
  });
}

function focusMapViewControl() {
  const target = mapLegend.open ? mapLegend.querySelector("summary") : mapViewInputs.find((input) => input.checked);
  target?.focus({ preventScroll: true });
}

function mapViewLabel(view) {
  return view.id === "satellite" ? t(view.label, "Satellit") : view.label;
}

function beginMapViewLoadAnnouncement() {
  const view = mapViewById(state.mapView);
  const overlay = activeMapViewOverlay();

  if (!overlay) {
    pendingMapViewSourceId = null;
    announceMapView(`${mapViewLabel(view)} ${t("view selected.", "har valts.")}`);
    return;
  }

  pendingMapViewSourceId = overlay.sourceId;
  if (map?.isSourceLoaded(overlay.sourceId)) {
    pendingMapViewSourceId = null;
    announceMapView(`${mapViewLabel(view)} ${t("view ready.", "är klar.")}`);
    return;
  }
  announceMapView(t(`Loading ${view.label.toLowerCase()} view.`, `Laddar ${mapViewLabel(view).toLowerCase()}.`));
}

function syncMapLabelPalette() {
  if (!mapLoaded || !map || !map.getLayer(LABEL_LAYER_ID)) return;
  const satellite = state.mapView === "satellite";
  const selectedPlace = placeById(state.selectedId);
  applyAtlasLabelTheme(map, satellite, Boolean(getActiveRoute()), selectedPlace ? displayPlaceName(selectedPlace) : "", locale.language);
  applyBiblicalLabelTheme(map, satellite);
}

function applyMapView() {
  state.mapView = normalizeMapViewId(state.mapView);
  document.body.dataset.mapView = state.mapView;
  syncMapViewControl();
  if (!mapLoaded || !map) return;

  const activeOverlay = activeMapViewOverlay();
  ensureMapViewLayer(activeOverlay);
  const activeOverlayLayerId = mapViewById(state.mapView).overlay?.layerId;
  mapViewOverlays.forEach((overlay) => {
    if (!map.getLayer(overlay.layer.id)) return;
    const visibility = overlay.layer.id === activeOverlayLayerId ? "visible" : "none";
    map.setLayoutProperty(overlay.layer.id, "visibility", visibility);
  });
  syncMapLabelPalette();
}

function selectMapView(value) {
  const nextMapView = normalizeMapViewId(value);
  if (nextMapView === state.mapView) {
    syncMapViewControl();
    return;
  }

  state.mapView = nextMapView;
  applyMapView();
  beginMapViewLoadAnnouncement();
  requestUrlSync("replace");
}

function nearestMapFeature(features = [], point) {
  if (!map || !point) return null;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const feature of features || []) {
    if (feature.geometry?.type !== "Point") continue;
    const projected = map.project(feature.geometry.coordinates);
    const distance = Math.hypot(projected.x - point.x, projected.y - point.y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = feature;
    }
  }
  return nearest;
}

function ensurePlaceLayers() {
  if (!mapLoaded || !map || map.getSource(SOURCE_ID)) return;
  addGeographyLayers(map);
  const instance = map;
  loadGeography = geographyLoader(instance, (placeId, entry) => {
    if (instance !== map || placeId !== state.selectedId || state.comparison) return;
    geography = { ...entry, placeId };
    renderDetails(placeById(placeId), visiblePlacesCache);
    // Respect a shared camera, a journey overview or any manual pan while loading.
    if (entry.bbox && mapFrameIntent?.kind === "places" && mapFrameIntent.ids.length === 1 && mapFrameIntent.ids[0] === placeId && mapFrameIntent.frame === "auto") {
      focusOnLocations([placeId], false);
    }
  });
  map.addSource(SOURCE_ID, atlasSource());
  map.addSource(COORDINATE_STACK_SOURCE_ID, { type: "geojson", data: featureCollection() });
  atlasLayers({
    language: locale.language, placeCount: allPlaces.length, mobile: isMobileLayout(),
    confidenceColors: Object.fromEntries(confidenceOrder.map((key) => [key, confidenceMeta[key].color]))
  }).forEach((layer) => map.addLayer(layer));

  map.on("click", CLUSTER_HIT_LAYER_ID, async (event) => {
    const feature = nearestMapFeature(event.features, event.point);
    if (feature?.properties?.sharedKey) {
      openCoordinateStack(feature.properties.sharedKey);
      return;
    }
    const clusterId = feature?.properties?.cluster_id;
    if (!Number.isInteger(clusterId)) return;
    const revision = mapDataRevision;
    try {
      const zoom = await map.getSource(SOURCE_ID).getClusterExpansionZoom(clusterId);
      if (revision !== mapDataRevision) return;
      mapFrameIntent = null;
      map.easeTo({ center: feature.geometry.coordinates, zoom: Math.min(zoom, CLUSTER_MAX_ZOOM + 1), padding: mapViewPadding(), duration: motionDuration(500) });
    } catch {
      // A filter or selection update can replace the cluster while its zoom is resolved.
    }
  });

  map.on("click", COORDINATE_STACK_HIT_LAYER_ID, (event) => {
    const key = nearestMapFeature(event.features, event.point)?.properties?.key;
    if (key) openCoordinateStack(key);
  });

  map.on("click", HIT_LAYER_ID, (event) => {
    if (map.queryRenderedFeatures(event.point, { layers: [COORDINATE_STACK_HIT_LAYER_ID] }).length) return;
    const feature = nearestMapFeature(event.features, event.point);
    if (!feature?.properties?.id) return;
    selectPlace(feature.properties.id, { revealSheet: true });
  });

  map.on("click", (event) => {
    const originalTarget = event.originalEvent?.target;
    const interactiveSelector = "a, button, input, select, summary, textarea, [role='button'], .maplibregl-control-container";
    const interactiveTarget = originalTarget instanceof Element && originalTarget.closest(interactiveSelector);
    const clientX = event.originalEvent?.clientX;
    const clientY = event.originalEvent?.clientY;
    const interactiveAtPoint = Number.isFinite(clientX) && Number.isFinite(clientY)
      && document.elementsFromPoint(clientX, clientY).some((element) => element.closest(interactiveSelector));
    if (interactiveTarget || interactiveAtPoint) return;
    if (state.comparison) return compareLocation(null);
    const hitFeatures = map.queryRenderedFeatures(event.point, { layers: [HIT_LAYER_ID, COORDINATE_STACK_HIT_LAYER_ID, CLUSTER_HIT_LAYER_ID, ROUTE_STOP_HIT_LAYER_ID] });
    if (hitFeatures.length) return;
    if (openDrawer === "places") closeDrawers();
    clearPlaceSelection();
  });

  [HIT_LAYER_ID, COORDINATE_STACK_HIT_LAYER_ID, CLUSTER_HIT_LAYER_ID].forEach((layerId) => {
    map.on("mouseenter", layerId, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", layerId, () => {
      map.getCanvas().style.cursor = "";
    });
  });
}

function ensureRouteLayers() {
  if (!mapLoaded || !map || map.getSource(ROUTE_STOP_SOURCE_ID)) return;
  map.addSource(ROUTE_LINE_SOURCE_ID, { type: "geojson", data: featureCollection() });
  map.addSource(ROUTE_STOP_SOURCE_ID, {
    type: "geojson", data: featureCollection()
  });
  journeyLayers(locale.language).forEach((layer) => map.addLayer(layer));
  map.on("click", ROUTE_STOP_HIT_LAYER_ID, (event) => {
    const feature = nearestMapFeature(event.features, event.point);
    if (!feature) return;
    if (feature.properties.groupKind === "nearby") {
      try { focusOnLocations(JSON.parse(feature.properties.placeIds), true, { minimumZoom: map.getZoom() + 1.25 }); } catch { /* Ignore an invalid feature payload. */ }
    } else if (feature.properties.count > 1) {
      openCoordinateStack(feature.properties.key);
    } else if (feature.properties.id) {
      selectPlace(feature.properties.id, { revealSheet: true });
    }
  });
  map.on("mouseenter", ROUTE_STOP_HIT_LAYER_ID, () => { map.getCanvas().style.cursor = "pointer"; });
  map.on("mouseleave", ROUTE_STOP_HIT_LAYER_ID, () => { map.getCanvas().style.cursor = ""; });
}

function visibleRoutePlaces(route, visiblePlaces) {
  const visibleIds = new Set(visiblePlaces.map((place) => place.id));
  return route.locations
    .filter((id) => visibleIds.has(id))
    .map((id) => placeById(id))
    .filter(Boolean);
}

function updateRouteData(visiblePlaces) {
  if (!mapLoaded || !map) return;
  ensureRouteLayers();
  const data = createJourneyMapData(getActiveRoute(), visiblePlaces, state.selectedId, displayPlaceName);
  map.getSource(ROUTE_LINE_SOURCE_ID)?.setData(data.line);
  journeyStopFeatures = data.stops.features;
  refreshJourneyMarkers(true);
}

function refreshJourneyMarkers(force = false) {
  if (!mapLoaded || !map || !map.getSource(ROUTE_STOP_SOURCE_ID)) return;
  const zoom = map.getZoom();
  if (!force && zoom === journeyMarkerZoom) return;
  // Keep room for the GeoJSON worker to catch up during a zoom-out animation.
  const minimumGap = !force && zoom < journeyMarkerZoom ? 32 : 12;
  journeyMarkerZoom = zoom;
  const markers = clusterJourneyStops(journeyStopFeatures, (point) => map.project(point), (point) => map.unproject(point), minimumGap);
  map.getSource(ROUTE_STOP_SOURCE_ID)?.setData(featureCollection(markers));
}

function renderMap(visiblePlaces) {
  applyMapView();
  if (!mapLoaded || !map) return;
  ensurePlaceLayers();
  const other = state.comparison;
  updateRouteData(other ? [] : visiblePlaces);
  const selected = placeById(state.selectedId);
  loadGeography(!other && selected?.bestIdentification.resolution.lonlatType === "representative point" ? selected.id : null);
  proposalMarkers.forEach(marker => marker.remove());
  proposalMarkers = [];
  if (other) {
    const best = placeById(state.selectedId).bestIdentification;
    proposalMarkers = comparisonMarkers(map, maplibregl.Marker, [best, other].map(item => ({
      lat: item.lat, lng: item.lng, label: proposalName(item)
    })));
  }

  const source = map.getSource(SOURCE_ID);
  const stackSource = map.getSource(COORDINATE_STACK_SOURCE_ID);
  if (!source || !stackSource) return;
  mapDataRevision += 1;
  // Reading order must not change how the map groups the same result set.
  const visibleIds = new Set(visiblePlaces.map((place) => place.id));
  const atlasPlaces = other || getActiveRoute() ? [] : allPlaces.filter((place) => visibleIds.has(place.id));
  const coordinateGroups = groupPlacesByCoordinate(atlasPlaces);
  source.setData(featureCollection(atlasPlaces.map((place) => featureForPlace(place, coordinateGroups))));
  stackSource.setData(featureCollection(coordinateStacks(atlasPlaces).map(featureForCoordinateStack)));

}

function setMapControlsAvailable(available) {
  [zoomIn, zoomOut, compassReset].forEach((button) => { button.disabled = !available; });
  zoomHome.disabled = !available || !visiblePlacesCache.length;
  mapViewSwitcher.disabled = !available;
}

function retryMap() {
  if (!allPlaces.length || !maplibregl) {
    window.location.reload();
    return;
  }
  const focusWasInFallback = mapFallback.contains(document.activeElement);
  window.clearTimeout(fallbackTimer);
  mapDataRevision += 1;
  if (mapLoaded) loadGeography?.(null);
  geography = null;
  mapLoaded = false;
  pendingMapViewSourceId = null;
  failedMapViewSourceIds.clear();
  try { map?.remove(); } catch { /* A partially initialized renderer can already be disposed. */ }
  map = null;
  mapFallback.classList.remove("is-visible");
  updateIndex(null);
  mapLoadStatus.hidden = false;
  setMapControlsAvailable(false);
  urlFramePending = true;
  if (focusWasInFallback) mapStage.focus({ preventScroll: true });
  try {
    initializeMap();
  } catch {
    setMapFallback("The browser could not initialize the map renderer.");
  }
}

function setMapFallback(message = "MapLibre or the vector basemap could not load.", { stillLoading = false } = {}) {
  if (!stillLoading) window.clearTimeout(fallbackTimer);
  mapLoadStatus.hidden = true;
  const entering = !mapFallback.classList.contains("is-visible");
  mapFallback.classList.add("is-visible");
  if (entering) syncOverlayInert();
  if (entering && allPlaces.length) renderDetails(placeById(state.selectedId), visiblePlacesCache);
  mapFallback.dataset.reason = message;
  mapFallback.dataset.pending = String(stillLoading);
  renderPlaceIndex();
  setMapControlsAvailable(false);
}

function renderPlaceIndex() {
  if (!mapFallback.classList.contains("is-visible")) return;
  const route = getActiveRoute();
  // Keep the selected row in the index when opening a deep link or stepping
  // beyond the initial results. The drawer handles the full paginated list.
  const selection = visiblePlacesCache.findIndex(place => place.id === state.selectedId);
  const pageSize = route ? route.locations.length : 24;
  const offset = Math.floor(Math.max(selection, 0) / pageSize) * pageSize;
  updateIndex({
    hasData: Boolean(allPlaces.length), pending: mapFallback.dataset.pending === "true",
    journey: route?.title, selected: state.selectedId, total: visiblePlacesCache.length,
    offset, entries: visiblePlacesCache.slice(offset, offset + pageSize).map(placeEntry),
    browse: revealSearchResults, retry: retryMap,
    reset: () => resetSearchAndFilters({ fitMap: true }),
    select(id) {
      selectPlace(id);
      if (isMobileLayout()) {
        setPlaceSheetState("full");
        mobilePlaceSummary.focus({ preventScroll: true });
      }
    }
  });
}

function clearMapFallback() {
  mapLoadStatus.hidden = true;
  mapFallback.classList.remove("is-visible");
  syncOverlayInert();
  updateIndex(null);
  renderDetails(placeById(state.selectedId), visiblePlacesCache);
  setMapControlsAvailable(true);
}

function collapseCompactMapAttribution() {
  if (!map) return;
  const attribution = map.getContainer().querySelector(".maplibregl-ctrl-attrib");
  if (!attribution?.classList.contains("maplibregl-compact")) return;
  attribution.removeAttribute("open");
  attribution.classList.remove("maplibregl-compact-show");
}

function localizeAttribution() {
  const control = map?.getContainer().querySelector(".maplibregl-ctrl-attrib");
  const button = control?.querySelector("summary");
  if (button) {
    button.title = t("Toggle attribution", "Visa eller dölj kartkällor");
    button.setAttribute("aria-label", button.title);
  }
  const note = control?.querySelector(".map-attribution-link .sr-only");
  if (note) note.textContent = t("opens in a new tab", "öppnas i en ny flik");
}

function configureMapAccessibility() {
  if (!map) return;
  const canvas = map.getCanvas();
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("tabindex", "-1");
  if (!configuredMapCanvases.has(canvas)) {
    configuredMapCanvases.add(canvas);
    // Pointer interaction focuses MapLibre's canvas. Keep subsequent keyboard
    // input on the named map region with its documented, accessible controls.
    canvas.addEventListener("focus", () => {
      const overlay = openDrawer ? dismissPanelForKind(openDrawer)
        : isMobileLayout() && state.placeSheet === "full" ? inspectorPanel : null;
      const target = overlay?.querySelector("button:not(:disabled), [tabindex='-1']") || mapStage;
      target.focus({ preventScroll: true });
    });
  }
}

function initializeMap() {
  fallbackTimer = window.setTimeout(() => {
    if (!mapLoaded) setMapFallback("The MapLibre style did not respond in time.", { stillLoading: true });
  }, 12000);

  map = new maplibregl.Map({
    container: "maplibreMap",
    style: ATLAS_STYLE_URL,
    bounds: datasetBounds(),
    fitBoundsOptions: { padding: mapViewPadding(), absolutePadding: true, duration: 0 },
    // Some proposed sites and river courses extend beyond the primary pins.
    maxBounds: [[-35, -20], [110, 65]],
    fadeDuration: 0,
    dragRotate: true,
    pitchWithRotate: false,
    keyboard: false,
    cooperativeGestures: false,
    attributionControl: {
      customAttribution: `${externalLinkMarkup("OpenBible.info Bible Geocoding Data", sourceMeta.sourceUrl, "map-attribution-link")} ${sourceMeta.license} · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>`
    }
  });
  const mapInstance = map;
  configureMapAccessibility();
  localizeAttribution();
  // MapLibre replaces the attribution contents when visible sources change.
  map.on("data", event => {
    if (event.dataType === "style" || ["metadata", "visibility"].includes(event.sourceDataType)) localizeAttribution();
  });
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 110, unit: "metric" }), "bottom-left");
  map.on("movestart", (event) => {
    if (map === mapInstance && event.originalEvent) mapFrameIntent = null;
  });
  map.on("zoom", () => {
    if (map === mapInstance && mapLoaded && getActiveRoute()) refreshJourneyMarkers();
  });
  map.on("zoomend", () => {
    if (map === mapInstance && mapLoaded && getActiveRoute()) refreshJourneyMarkers(true);
  });
  map.on("moveend", () => {
    if (map !== mapInstance || !mapLoaded || restoringHistoryView) return;
    if (!mapFrameIntent) {
      cameraState = currentMapCamera();
      cameraUrlActive = true;
    }
    if (cameraUrlActive) requestUrlSync("replace");
  });

  map.on("style.load", () => {
    if (map !== mapInstance) return;
    applyAtlasMapTheme(map);
    localizeBaseMap();
  });

  map.on("load", () => {
    if (map !== mapInstance) return;
    mapLoaded = true;
    // The language can change after style.load while sources are pending.
    localizeBaseMap();
    window.clearTimeout(fallbackTimer);
    clearMapFallback();
    ensurePlaceLayers();
    ensureRouteLayers();
    configureMapAccessibility();
    collapseCompactMapAttribution();
    syncCompass();
    // The field guide may already be in use while tiles are loading. Only
    // initialize map data here, preserving reading focus and open disclosures.
    const visiblePlaces = getVisiblePlaces();
    renderMap(visiblePlaces);
    if (state.mapView !== DEFAULT_MAP_VIEW_ID) beginMapViewLoadAnnouncement();
    else announceMapView(t("Atlas view ready.", "Atlasen är klar."));
    if (urlFramePending) frameCurrentUrlState(false);
  });

  map.on("rotate", () => {
    if (map !== mapInstance) return;
    if (mapLoaded) syncCompass();
  });

  map.on("sourcedata", (event) => {
    if (map !== mapInstance) return;
    if (!pendingMapViewSourceId || event.sourceId !== pendingMapViewSourceId || !event.isSourceLoaded) return;
    failedMapViewSourceIds.delete(event.sourceId);
    pendingMapViewSourceId = null;
    announceMapView(`${mapViewLabel(mapViewById(state.mapView))} ${t("view ready.", "är klar.")}`);
  });

  map.on("error", (event) => {
    if (map !== mapInstance) return;
    if (!mapLoaded && event && event.error) {
      setMapFallback("The MapLibre style or vector resources could not load.");
      return;
    }

    const failedOverlay = mapViewOverlays.find((overlay) => overlay.sourceId === event?.sourceId);
    if (mapLoaded && failedOverlay) {
      const alreadyFailed = failedMapViewSourceIds.has(failedOverlay.sourceId);
      failedMapViewSourceIds.add(failedOverlay.sourceId);
      // A request can finish after the user changes views. Remember its failure
      // so returning to that source retries instead of reusing an empty cache.
      if (alreadyFailed || activeMapViewOverlay()?.sourceId !== failedOverlay.sourceId) return;
      const failedView = mapViewById(state.mapView);
      pendingMapViewSourceId = null;
      state.mapView = DEFAULT_MAP_VIEW_ID;
      applyMapView();
      requestUrlSync("replace");
      announceMapView(t(`${failedView.label} tiles are unavailable. Atlas has been restored; select ${failedView.label} to retry.`, `${mapViewLabel(failedView)} kunde inte laddas. Atlas visas igen. Välj ${mapViewLabel(failedView)} för att försöka igen.`), {
        visible: true,
        compactMessage: t(`${failedView.label} unavailable. Atlas restored. Select ${failedView.label} to retry.`, `Atlas visas. Välj ${mapViewLabel(failedView)} för att försöka igen.`)
      });
    }
  });

}

function renderAll({ urlMode = "replace", summaryImmediate = true } = {}) {
  const visiblePlaces = getVisiblePlaces();
  normalizeSelection(visiblePlaces);
  const selectedPlace = placeById(state.selectedId);
  if (detailPlaceId !== state.selectedId || state.detailTab !== "evidence") state.comparison = null;
  if (geography?.placeId !== state.selectedId || state.comparison) geography = null;
  renderRoutePicker();
  if (openDrawer === "filters") renderFilterOptions();
  renderActiveFilters(visiblePlaces);
  renderSummary(visiblePlaces, { immediate: summaryImmediate });
  syncDocumentTitle();
  renderMobilePlaceSummary(selectedPlace);
  if (openDrawer === "places") renderPlacesPanel(visiblePlaces);
  renderPlaceIndex();
  renderDetails(selectedPlace, visiblePlaces);
  // requestUrlSync below owns this render's history write. Replacing the
  // outgoing entry here would store the next place's filters on the old URL.
  setPlaceSheetState(state.placeSheet, { updateMapPadding: false, animate: false, persistView: false });
  renderMap(visiblePlaces);
  requestAnimationFrame(() => bindScrollEdgeContainers(document, { revealActive: true }));
  if (urlMode) requestUrlSync(urlMode);
}

function trapOverlayFocus(event) {
  if (event.key !== "Tab") return false;
  const panel = openDrawer && (openDrawer !== "places" || isMobileLayout()) ? dismissPanelForKind(openDrawer)
    : !routeMenu.hidden && isMobileLayout() ? routeMenu
    : isMobileLayout() && state.placeSheet === "full" ? inspectorPanel
    : null;
  if (!panel) return false;
  const focusable = [...panel.querySelectorAll(
    "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex='-1'])"
  )].filter((element) => {
    if (element.tabIndex < 0 || element.closest("[hidden], [inert]") || !element.getClientRects().length) return false;
    if (getComputedStyle(element).visibility === "hidden") return false;
    for (let parent = element.parentElement; parent && parent !== panel; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement && !parent.open && !parent.querySelector(":scope > summary")?.contains(element)) return false;
    }
    return true;
  });
  if (!focusable.length) {
    event.preventDefault();
    panel.focus({ preventScroll: true });
    return true;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!panel.contains(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus({ preventScroll: true });
    return true;
  }
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
    return true;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
    return true;
  }
  return false;
}

function beginSearchComposition(event) {
  composingSearchInputs.add(event.currentTarget);
}

function endSearchComposition(event) {
  const input = event.currentTarget;
  window.setTimeout(() => composingSearchInputs.delete(input), 0);
}

function bindGlobalEvents() {
  comparisonExit.addEventListener("click", () => {
    compareLocation(null);
    mapStage.focus({ preventScroll: true });
  });
  mapViewDismiss.addEventListener("click", () => {
    announceMapView(`${mapViewLabel(mapViewById(state.mapView))} ${t("view selected.", "har valts.")}`);
    focusMapViewControl();
  });
  document.addEventListener("pointerdown", (event) => {
    if (mapLegend.open && !mapLegend.contains(event.target)) mapLegend.open = false;
  }, { capture: true });
  placesClearFilters.addEventListener("click", () => {
    resetPlaceFilters({ fitMap: true });
    requestAnimationFrame(() => {
      (placeList.querySelector("[data-place], [data-search-suggestion], #emptyListReset") || placesClose).focus({ preventScroll: true });
    });
  });
  placeOrderSelect.addEventListener("change", () => {
    state.placeOrder = normalizePlaceOrder(placeOrderSelect.value);
    const visiblePlaces = getVisiblePlaces();
    renderPlacesPanel(visiblePlaces);
    renderPlaceIndex();
    renderDetails(placeById(state.selectedId), visiblePlaces);
    requestUrlSync("replace");
  });
  syncViewportMetrics();
  syncMobileOverlayPlacement();
  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      if (syncPlaceSummaryHeight()) scheduleViewportChange();
    }).observe(mobilePlaceSummary);
  }
  window.addEventListener("resize", scheduleViewportChange);
  window.addEventListener("popstate", handleHistoryPopState);
  shareButton.addEventListener("click", copyCurrentViewLink);
  document.getElementById("resetMapFilters").addEventListener("click", resetCurrentContext);
  document.getElementById("mapSearchWholeAtlas").addEventListener("click", () => {
    handleRouteSelection(null);
    revealSearchResults();
  });
  leaveJourney.addEventListener("click", () => {
    closeDrawers();
    handleRouteSelection(null);
    routePickerButton.focus({ preventScroll: true });
  });

  mobilePlaceSummary.addEventListener("click", () => {
    if (!isMobileLayout() || mobilePlaceSummary.disabled) return;
    cyclePlaceSheetState();
  });
  detailCard.addEventListener("focusin", handleDetailFocusIn);
  detailCard.addEventListener("scroll", syncDetailScrollState, { passive: true });
  document.addEventListener("pointermove", moveDismissDrag);
  document.addEventListener("pointerup", endDismissDrag);
  document.addEventListener("pointercancel", endDismissDrag);

  filterToggle.addEventListener("click", () => {
    setDrawer("filters", openDrawer !== "filters");
  });
  filterClose.addEventListener("click", closeDrawers);
  filterPanel.addEventListener("pointerdown", (event) => beginDismissDrag(event, "filters"));

  placesToggle.addEventListener("click", () => {
    activeCoordinateStackKey = null;
    if (isMobileLayout()) setPlaceSheetState("peek", { animate: false });
    setDrawer("places", openDrawer !== "places");
  });
  placesClose.addEventListener("click", closeDrawers);
  placesPanel.addEventListener("pointerdown", (event) => beginDismissDrag(event, "places"));
  placeList.addEventListener("scroll", handlePlaceListScroll, { passive: true });

  mapViewSwitcher.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    selectMapView(event.target.value);
  });

  aboutToggle.addEventListener("click", () => {
    setDrawer("about", openDrawer !== "about");
  });
  aboutClose.addEventListener("click", closeDrawers);
  aboutPanel.addEventListener("pointerdown", (event) => beginDismissDrag(event, "about"));

  drawerScrim.addEventListener("click", closeDrawers);
  placeDetailScrim.addEventListener("click", () => {
    setPlaceSheetState("peek");
    requestAnimationFrame(() => mobilePlaceSummary.focus({ preventScroll: true }));
  });
  routeMenuScrim.addEventListener("click", () => closeRouteMenu(true));
  routeMenu.addEventListener("pointerdown", (event) => beginDismissDrag(event, "route"));
  placesBackdrop.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    closeDrawers();
  });
  mapStage.addEventListener("pointerdown", (event) => {
    if (!isMobileLayout() || event.button > 0) return;
    if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [role='button']")) return;
    blurActiveMobileControl();
  }, { passive: true });
  mapStage.addEventListener("keydown", (event) => {
    if (event.target !== mapStage || !mapLoaded || !map || event.ctrlKey || event.metaKey || event.altKey) return;
    const step = event.shiftKey ? 200 : 100;
    const direction = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    const rotation = { q: -15, e: 15 }[event.key.toLowerCase()];
    if (direction || rotation || ["+", "=", "-"].includes(event.key)) mapFrameIntent = null;
    if (direction) map.panBy(direction, { duration: motionDuration(180) });
    else if (["+", "="].includes(event.key)) map.zoomIn();
    else if (event.key === "-") map.zoomOut();
    else if (rotation) map.easeTo({ bearing: map.getBearing() + rotation, duration: motionDuration(180) });
    else if (event.key === "0") fitCurrentPlaces(true);
    else if (event.key === "Enter") {
      revealSearchResults();
    } else return;
    event.preventDefault();
  });
  document.addEventListener("click", (event) => {
    if (openDrawer !== "places" || !isMobileLayout()) return;
    if (event.target instanceof Node && placesPanel.contains(event.target)) return;
    if (event.target instanceof Node && placesToggle.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    closeDrawers();
  }, true);

  document.addEventListener("keydown", (event) => {
    if (trapOverlayFocus(event)) return;
    if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.isComposing
      && !openDrawer && routeMenu.hidden && !searchInput.closest("[inert]")
      && !event.target.closest("input, textarea, select, [contenteditable]")) {
      event.preventDefault();
      searchInput.focus();
      return;
    }
    if (event.key !== "Escape") return;
    if (closeTopMobileOverlay()) event.preventDefault();
    else if (state.comparison) compareLocation(null);
  });

  zoomIn.addEventListener("click", () => {
    if (!mapLoaded || !map) return;
    mapFrameIntent = null;
    map.zoomIn();
  });

  zoomOut.addEventListener("click", () => {
    if (!mapLoaded || !map) return;
    mapFrameIntent = null;
    map.zoomOut();
  });

  compassReset.addEventListener("click", () => {
    if (!mapLoaded || !map) return;
    mapFrameIntent = null;
    map.easeTo({ bearing: 0, pitch: 0, duration: motionDuration(500) });
  });

  zoomHome.addEventListener("click", () => fitCurrentPlaces(true));

  filterDone.addEventListener("click", () => {
    closeDrawers();
    fitCurrentPlaces(true);
  });
  document.getElementById("filterClearSearch").addEventListener("click", () => {
    updatePlaceSearch("");
    document.getElementById("globalBookFilter")?.focus({ preventScroll: true });
  });

  clearFilters.addEventListener("click", () => {
    resetPlaceFilters({ fitMap: true });
    filterDone.focus({ preventScroll: true });
  });

  searchClear.addEventListener("click", () => {
    updatePlaceSearch("");
    fitCurrentPlaces(true);
    searchInput.focus();
  });
  searchForm.addEventListener("focusout", (event) => {
    if (!(event.relatedTarget instanceof Node) || !searchForm.contains(event.relatedTarget)) searchForm.classList.remove("is-expanded");
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (composingSearchInputs.has(searchInput)) return;
    submitSearch();
  });

  searchInput.addEventListener("input", () => {
    updatePlaceSearch(searchInput.value);
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || event.keyCode === 229 || composingSearchInputs.has(searchInput)) return;
    event.preventDefault();
    submitSearch();
  });

  searchInput.addEventListener("focus", handleSearchFocus);
  searchInput.addEventListener("compositionstart", beginSearchComposition);
  searchInput.addEventListener("compositionend", endSearchComposition);

  searchInput.addEventListener("search", () => {
    updatePlaceSearch(searchInput.value);
  });

  placesSearchClear.addEventListener("click", () => {
    updatePlaceSearch("");
    fitCurrentPlaces(true);
    placesSearchInput.focus();
  });

  placesSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (composingSearchInputs.has(placesSearchInput)) return;
    submitSearch(placesSearchInput);
  });

  placesSearchInput.addEventListener("input", () => {
    updatePlaceSearch(placesSearchInput.value);
  });

  placesSearchInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || event.keyCode === 229 || composingSearchInputs.has(placesSearchInput)) return;
    event.preventDefault();
    submitSearch(placesSearchInput);
  });

  placesSearchInput.addEventListener("search", () => {
    updatePlaceSearch(placesSearchInput.value);
  });
  placesSearchInput.addEventListener("compositionstart", beginSearchComposition);
  placesSearchInput.addEventListener("compositionend", endSearchComposition);
}

function setPlaceControlsAvailable(available) {
  for (const control of [searchInput, searchClear, filterToggle, routePickerButton, placesToggle, aboutToggle, shareButton, document.querySelector(".language-picker select")]) {
    control.disabled = !available;
  }
}

function renderLoading() {
  syncDocumentTitle();
  summaryText.textContent = t("Loading places", "Laddar platser");
  setPlaceControlsAvailable(false);
  setMapControlsAvailable(false);
  mobilePlaceSummary.disabled = true;
  mobilePlaceSummaryTitle.textContent = t("Loading places", "Laddar platser");
  mobilePlaceSummaryMeta.textContent = t("Preparing the OpenBible data snapshot.", "Förbereder data från OpenBible.");
  mobilePlaceSummaryAction.textContent = t("Loading", "Laddar");
  updatePanel({ loading: true, status: t("Loading places", "Laddar platser"), message: t("Preparing the atlas…", "Förbereder atlasen…") });
  syncPlaceSheetSummaryState();
  syncPlaceDetailSurface();
}

async function loadOpenBibleData() {
  const response = await fetch("/data/openbible-places.json");
  if (!response.ok) {
    throw new Error(`Could not load /data/openbible-places.json (${response.status})`);
  }
  const data = await response.json();
  sourceMeta = data.source;
  preparePlaces(data.places || []);
  renderAbout();
}

async function boot() {
  // Load the renderer alongside the place data, keeping the field guide and
  // search available without waiting for the large mapping bundle to execute.
  const renderer = import("./ui/map-renderer.js").then(
    (module) => ({ library: module }),
    (error) => ({ error })
  );
  bindGlobalEvents();
  renderLoading();

  try {
    await loadOpenBibleData();
  } catch (error) {
    mobilePlaceSummary.disabled = true;
    summaryText.textContent = t("Data unavailable", "Data saknas");
    mobilePlaceSummaryTitle.textContent = t("Data unavailable", "Data saknas");
    mobilePlaceSummaryMeta.textContent = t("The OpenBible data snapshot could not load.", "Det gick inte att läsa in data från OpenBible.");
    mobilePlaceSummaryAction.textContent = t("Unavailable", "Ej tillgänglig");
    updatePanel({ status: t("Data unavailable", "Data saknas"), message: t("The place data could not load. Check your connection and try again.", "Det gick inte att läsa in platserna. Kontrollera anslutningen och försök igen.") });
    setMapFallback(t("The OpenBible data snapshot could not load.", "Det gick inte att läsa in data från OpenBible."));
    syncPlaceSheetSummaryState();
    syncPlaceDetailSurface();
    return;
  }

  setPlaceControlsAvailable(true);
  urlStateReady = true;
  restoreHistoryView({ frame: true });
  try {
    const result = await renderer;
    if (result.error) throw result.error;
    maplibregl = result.library;
    initializeMap();
  } catch {
    window.clearTimeout(fallbackTimer);
    setMapFallback("The browser could not initialize the map renderer.");
  }
}

boot();

if (import.meta.env.DEV && new URLSearchParams(location.search).has("audit")) {
  Promise.all([import("./ui/accessibility-audit.js"), import("./ui/map-layout-audit.js")]).then(([{ installAccessibilityAudit }, { inspectMapLayout, startJourneyMotionAudit }]) => {
    installAccessibilityAudit({
      inspectMap: () => ({
        ...inspectMapLayout({
          map, loaded: mapLoaded, frame: mapFrameIntent,
          expectedPlaces: mapFrameIntent?.kind === "places" ? mapFrameIntent.ids.map(placeById).filter(Boolean) : [],
          routePlaces: getActiveRoute() ? visibleRoutePlaces(getActiveRoute(), visiblePlacesCache) : [],
          padding: mapViewPadding()
        }),
        scrollEdges: {
          observed: scrollEdgeObservedElements.size,
          detached: [...scrollEdgeObservedElements].filter((element) => !element.isConnected).length
        }
      }),
      startMotion: () => startJourneyMotionAudit(map)
    });
  });
}
