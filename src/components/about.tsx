import { Disclosure } from "./ui/disclosure";
import { External } from "./ui/external-link";
import { count } from "./references";

type Source = {
  snapshotAt: string;
  generatedAt: string;
  commit: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  counts: { resolved: number; unresolved: number };
};
const longDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});
function dateLabel(date: string) {
  return date ? longDate.format(new Date(date)) : "Unknown";
}

function MapLayers() {
  return (
    <section className="about-section">
      <h3>Map layers</h3>
      <p>
        The biblical places stay the same when you change the map beneath them.
      </p>
      <ul className="map-source-list">
        <li>
          <i className="map-view-swatch is-atlas" aria-hidden="true" />
          <strong>Atlas</strong>
          <p>
            <External inline href="https://openfreemap.org/">
              OpenFreeMap
            </External>{" "}
            vector tiles and OpenStreetMap labels.
          </p>
        </li>
        <li>
          <i className="map-view-swatch is-relief" aria-hidden="true" />
          <strong>Relief</strong>
          <p>
            <External inline href="https://mapterhorn.com/attribution/">
              Mapterhorn
            </External>{" "}
            elevation shading. Global terrain is primarily based on Copernicus
            GLO-30.
          </p>
        </li>
        <li>
          <i className="map-view-swatch is-satellite" aria-hidden="true" />
          <strong>Satellite</strong>
          <p>
            <External inline href="https://cloudless.eox.at/">
              EOxCloudless
            </External>{" "}
            2025 Sentinel-2 composite under{" "}
            <External
              inline
              href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
            >
              CC BY-NC-SA 4.0
            </External>
            .
          </p>
        </li>
      </ul>
      <p>
        Relief and Satellite load directly from their providers when selected.
        Satellite shows the modern landscape at roughly 10-metre source
        resolution.
      </p>
    </section>
  );
}

export function About({ source }: { source: Source }) {
  const { counts } = source;
  const snapshot = dateLabel(source.snapshotAt);
  return (
    <>
      <section className="about-section">
        <h3>Explore the atlas</h3>
        <ol className="about-guide">
          <li>
            <strong>Find a place</strong>
            <span>
              Press <kbd>/</kbd> or tap search. Try an ancient or modern name,
              or a reference such as John 4:5.
            </span>
          </li>
          <li>
            <strong>Follow a journey</strong>
            <span>
              Choose a guide and move through its numbered stops. The lines show
              the sequence of places. The historical path may have differed.
            </span>
          </li>
          <li>
            <strong>Read the passages</strong>
            <span>
              Open References to browse by book or search for a verse. Verse
              links open the English Standard Version on Bible Gateway.
            </span>
          </li>
        </ol>
      </section>
      <section className="about-section">
        <h3>Reading the map</h3>
        <p>
          Numbered groups gather nearby places. Select a group to zoom in. When
          several places share a coordinate, choose one from the list.
        </p>
        <p>
          Clay highlights your selection. Marker colors show how confident
          OpenBible is in each identification. The Location tab explains the
          evidence and whether a point represents a specific site, a settlement
          or a wider area.
        </p>
        <p>
          The AI-generated illustration of Jerusalem shows the modern skyline.
        </p>
      </section>
      <section className="about-section">
        <h3>Place data</h3>
        <p>
          The atlas uses{" "}
          <External inline href={source.sourceUrl}>
            OpenBible.info Bible Geocoding Data
          </External>{" "}
          from {snapshot}. It includes {count(counts.resolved, "place")} with
          coordinates. Another {count(counts.unresolved, "record")} could not be
          mapped.
        </p>
        <p>
          Biblical context notes and journey guides are editorial introductions.
          Their linked passages offer a starting point for reading the biblical
          accounts.
        </p>
        <Disclosure title="Snapshot details">
          <div className="detail-meta-grid">
            <div className="detail-stat">
              <span>Source snapshot</span>
              <strong>{snapshot}</strong>
            </div>
            <div className="detail-stat">
              <span>Atlas import</span>
              <strong>{dateLabel(source.generatedAt)}</strong>
            </div>
            <div className="detail-stat">
              <span>OpenBible commit</span>
              <strong>{source.commit.slice(0, 12)}</strong>
            </div>
          </div>
          <p>
            The atlas stores its own copy of this dataset. Places stay
            consistent between visits until the next import.
          </p>
        </Disclosure>
      </section>
      <MapLayers />
      <section className="about-section">
        <h3>License and attribution</h3>
        <p>
          Geodata is adapted from OpenBible.info Bible Geocoding Data under{" "}
          <External inline href={source.licenseUrl}>
            {source.license}
          </External>
          . Imported records are reshaped for this application. Embedded markup,
          images, and raw polygon and path geometry are excluded. Some retained
          coordinates derive from OpenStreetMap. See Location for individual
          sources.
        </p>
      </section>
    </>
  );
}
