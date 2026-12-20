// Keep the selection overlay separate from the atlas and journey sources.
// This allows us to replace or drop a shape without rebuilding clusters.
const source = "openbible-geography";
const empty = { type: "FeatureCollection", features: [] };

export function addGeographyLayers(map) {
  map.addSource(source, { type: "geojson", data: empty });
  const color = ["case", ["==", ["get", "kind"], "modern"], "#116887", "#94511c"];
  map.addLayer({
    id: source + "-fill", source, type: "fill",
    filter: ["==", ["geometry-type"], "Polygon"],
    paint: {
      "fill-color": color,
      "fill-antialias": false,
      "fill-opacity": ["case", ["==", ["get", "kind"], "region"], 0.065, 0.24]
    }
  });
  for (const casing of [true, false]) {
    map.addLayer({
      id: source + (casing ? "-halo" : "-line"), source, type: "line",
      filter: ["!=", ["get", "kind"], "region"],
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": casing ? "#fffaf0" : color,
        "line-opacity": casing ? 0.84 : 0.93,
        "line-width": ["interpolate", ["linear"], ["zoom"], 3, casing ? 5 : 2, 10, casing ? 8 : 4]
      }
    });
  }
}

async function json(url, signal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, 15000);
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("Cannot load " + url);
    return await response.json();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", cancel);
  }
}

function validExtent({ id, type, kind, bbox }) {
  if (!/^g[a-f0-9]{6}$/.test(id) || !["LineString", "Polygon"].includes(type)
      || !["modern", "region", "approximate"].includes(kind)
      || !Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)) return false;
  const [west, south, east, north] = bbox;
  return -180 <= west && west <= east && east <= 180 && -85 <= south && south <= north && north <= 85;
}

// A failed shape must leave the reader, source marker and base map usable.
// Neither slow responses nor a replaced renderer can repaint a later selection.
export function geographyLoader(map, changed) {
  let index;
  let request;
  let current;
  return function select(id, retry = false) {
    if (current === id && !retry) return;
    current = id;
    request?.abort();
    map.getSource(source).setData(empty);
    if (!id) return;
    request = new AbortController();
    const { signal } = request;
    index ??= json("/data/shapes/index.json").catch(error => {
      index = null;
      throw error;
    });
    index.then(async entries => {
      const entry = entries[id];
      if (!entry || signal.aborted) return;
      if (!validExtent(entry)) throw new Error("Invalid geometry index");
      const shape = await json("/data/shapes/" + entry.id + ".json", signal);
      if (signal.aborted) return;
      if (shape.type !== "FeatureCollection" || !Array.isArray(shape.features) || !shape.features.length
          || !shape.features.every(f => f.properties?.kind === entry.kind && f.geometry?.type === entry.type
            && f.geometry.coordinates?.length)) throw new Error("Invalid geometry");
      map.getSource(source).setData(shape);
      changed(id, entry);
    }).catch(() => {
      if (!signal.aborted) changed(id, { failed: true });
    });
  };
}

export function shapeBounds(place, entry, full = false) {
  // Start with the Egyptian stretch. The source path continues to Khartoum.
  const [west, south, east, north] = entry.bbox;
  return [
    [Math.min(west, place.lng), place.id === "a012705" && !full ? 22 : Math.min(south, place.lat)],
    [Math.max(east, place.lng), Math.max(north, place.lat)]
  ];
}

// The comparison isolates two reference points. HTML labels stay readable
// even if the basemap's glyph server is unavailable.
export function comparisonMarkers(map, Marker, proposals) {
  return proposals.map(({ lng, lat, label }, index) => {
    const element = document.createElement("div");
    element.className = "proposal-marker";
    const upper = proposals[0].lat >= proposals[1].lat ? 0 : 1;
    element.dataset.position = index === upper ? "above" : "below";
    element.dataset.proposal = index === 0 ? "A" : "B";
    element.textContent = element.dataset.proposal;
    const caption = document.createElement("span");
    caption.textContent = label;
    element.append(caption);
    return new Marker({ element }).setLngLat([lng, lat]).addTo(map);
  });
}
