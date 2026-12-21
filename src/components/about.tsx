import { Disclosure } from "./ui/disclosure";
import { External } from "./ui/external-link";
import { useLocale } from "./mount";

type Source = {
  snapshotAt: string;
  generatedAt: string;
  commit: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  counts: { resolved: number; unresolved: number };
};
function dateLabel(date: string, language: string) {
  const longDate = new Intl.DateTimeFormat(language, {
    dateStyle: "long",
    timeZone: "UTC",
  });

  if (!date) return language === "sv" ? "Okänt" : "Unknown";
  return longDate.format(new Date(date));
}

function MapLayers() {
  const { t } = useLocale();
  return (
    <section className="about-section">
      <h3>{t("Map layers", "Kartlager")}</h3>
      <p>
        {t(
          "The biblical places stay the same when you change the map beneath them.",
          "De bibliska platserna är desamma oavsett vilken bakgrundskarta du väljer.",
        )}
      </p>
      <ul className="map-source-list">
        <li>
          <i className="map-view-swatch is-atlas" aria-hidden="true" />
          <strong>Atlas</strong>
          <p>
            <External inline href="https://openfreemap.org/">
              OpenFreeMap
            </External>{" "}
            {t(
              "vector tiles and OpenStreetMap labels.",
              "med vektorkartor och namn från OpenStreetMap.",
            )}
          </p>
        </li>
        <li>
          <i className="map-view-swatch is-relief" aria-hidden="true" />
          <strong>Relief</strong>
          <p>
            <External inline href="https://mapterhorn.com/attribution/">
              Mapterhorn
            </External>{" "}
            {t(
              "elevation shading. Global terrain is primarily based on Copernicus GLO-30.",
              "med höjdskuggning som främst bygger på Copernicus GLO-30.",
            )}
          </p>
        </li>
        <li>
          <i className="map-view-swatch is-satellite" aria-hidden="true" />
          <strong>{t("Satellite", "Satellit")}</strong>
          <p>
            <External inline href="https://cloudless.eox.at/">
              EOxCloudless
            </External>{" "}
            {t(
              "2025 Sentinel-2 composite under",
              "med en sammanställning av Sentinel-2-bilder från 2025 under",
            )}{" "}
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
        {t(
          "Relief and Satellite load directly from their providers when selected. Satellite shows the modern landscape at roughly 10-metre source resolution.",
          "Relief och Satellit hämtas direkt från leverantörerna när du väljer dem. Satellitbilderna visar dagens landskap med en upplösning på cirka tio meter.",
        )}
      </p>
    </section>
  );
}

export function About({ source }: { source: Source }) {
  const { counts } = source;
  const { t, sv, count, language } = useLocale();
  const snapshot = dateLabel(source.snapshotAt, language);
  return (
    <>
      <section className="about-section">
        <h3>{t("Explore the atlas", "Utforska atlasen")}</h3>
        {sv && (
          <p>
            Alla tio guider finns på svenska. Börja gärna med ”Jesus i
            Galileen”. Du kan söka på både svenska och engelska. Vissa platsnamn
            och källuppgifter visas på engelska.
          </p>
        )}
        <ol className="about-guide">
          <li>
            <strong>{t("Find a place", "Hitta en plats")}</strong>
            <span>
              {t("Press", "Tryck på")} <kbd>/</kbd>{" "}
              {t(
                "or tap search. Try an ancient or modern name, or a reference such as John 4:5.",
                "eller välj sökfältet. Prova ett bibliskt eller nutida namn eller ett bibelställe som Joh 4:5.",
              )}
            </span>
          </li>
          <li>
            <strong>{t("Follow a journey", "Följ en resa")}</strong>
            <span>
              {t(
                "Journeys connect selected stops in narrative order. The lines are schematic. Themed guides group related places without tracing a route.",
                "På en resa följer du utvalda stopp i berättelsens ordning. Linjerna visar en förenklad färdväg. I en temaguide hör platserna ihop utan att bilda en resväg.",
              )}
            </span>
          </li>
          <li>
            <strong>{t("Read the passages", "Läs bibelställena")}</strong>
            <span>
              {t(
                "Choose a verse or open the full list for more references. Verse links open the English Standard Version on Bible Gateway.",
                "Välj en vers eller öppna hela listan. Länkarna går till Svenska Folkbibeln 2015 på Bible Gateway. Versnumren kan skilja sig från den engelska översättningen.",
              )}
            </span>
          </li>
        </ol>
      </section>
      <section className="about-section">
        <h3>{t("Reading the map", "Så läser du kartan")}</h3>
        <p>
          {t(
            "Numbered groups gather nearby places. Select a group to zoom in. When several places share a coordinate, choose one from the list.",
            "Platser nära varandra visas i numrerade grupper. Välj en grupp för att zooma in. Om flera platser har samma koordinater kan du välja i en lista.",
          )}
        </p>
        <p>
          {t(
            "Clay highlights your selection. Marker colors show how confident OpenBible is in each identification. Choose “About this location” for sources and other proposed sites.",
            "Ditt val markeras i terrakotta. Markörernas färger visar hur säkert OpenBible har identifierat platserna. Välj ”Om platsen” för källor och alternativa lägen.",
          )}
        </p>
        <p>
          {t(
            "The AI illustrations imagine landscapes from Abraham’s journey and the Exodus. Jerusalem shows a modern skyline. Select an image to learn which details are based on sources and which are imagined.",
            "AI-bilderna visar tänkbara landskap längs Abrahams vandring och israeliternas väg ut ur Egypten. Jerusalem visas med dagens stadssilhuett. Välj en bild för att se vilka detaljer som har stöd i källor och vilka som är fria tolkningar.",
          )}
        </p>
      </section>
      <section className="about-section">
        <h3>{t("Place data", "Platsdata")}</h3>
        <p>
          {t("The atlas uses", "Atlasen använder")}{" "}
          <External inline href={source.sourceUrl}>
            OpenBible.info Bible Geocoding Data
          </External>{" "}
          {sv ? (
            <>
              från {snapshot}. Här visas {count(counts.resolved, "place")} med
              koordinater. Ytterligare {count(counts.unresolved, "record")}{" "}
              saknar kartposition.
            </>
          ) : (
            <>
              from {snapshot}. It includes {count(counts.resolved, "place")}{" "}
              with coordinates. Another {count(counts.unresolved, "record")}{" "}
              could not be mapped.
            </>
          )}
        </p>
        <p>
          {t(
            "Biblical context notes and journey guides are editorial introductions. Their linked passages offer a starting point for reading the biblical accounts.",
            "Platstexterna och reseguiderna är redaktionella introduktioner. De länkade bibelställena ger en utgångspunkt för vidare läsning.",
          )}
        </p>
        {sv && (
          <p>
            Platsnamnen följer i första hand Svenska Folkbibeln 2015 och dess
            fotnoter. Där namnet saknas har vi i vissa fall använt Bibel 2000
            eller svenska historiska namn. En plats kan också framgå av
            sammanhanget utan att nämnas i själva versen.
          </p>
        )}
        <Disclosure
          memoryKey="snapshot"
          title={t("Snapshot details", "Om datakällan")}
        >
          <div className="detail-meta-grid">
            <div className="detail-stat">
              <span>{t("Source snapshot", "Källdata från")}</span>
              <strong>{snapshot}</strong>
            </div>
            <div className="detail-stat">
              <span>{t("Atlas import", "Importerad")}</span>
              <strong>{dateLabel(source.generatedAt, language)}</strong>
            </div>
            <div className="detail-stat">
              <span>{t("OpenBible commit", "Version av OpenBible")}</span>
              <strong>{source.commit.slice(0, 12)}</strong>
            </div>
          </div>
          <p>
            {t(
              "The atlas stores its own copy of this dataset. Places stay consistent between visits until the next import.",
              "Atlasen använder en lokal kopia av materialet. Platserna förblir desamma mellan besöken fram till nästa import.",
            )}
          </p>
        </Disclosure>
      </section>
      <MapLayers />
      <section className="about-section">
        <h3>{t("License and attribution", "Licens och källor")}</h3>
        <p>
          {t(
            "Geodata is adapted from OpenBible.info Bible Geocoding Data under",
            "Geografiska data har bearbetats från OpenBible.info Bible Geocoding Data under",
          )}{" "}
          <External inline href={source.licenseUrl}>
            {source.license}
          </External>
          .{" "}
          {t(
            "The atlas omits embedded images and markup. Selected places can show modern outlines, approximate paths or estimated regions. These are guides to the landscape. Some coordinates and shapes come from",
            "Bilder och formatering från källan har utelämnats. När du väljer en plats kan kartan visa nutida konturer, ungefärliga sträckningar eller uppskattade områden. Vissa koordinater och former kommer från",
          )}{" "}
          <External inline href="https://www.openstreetmap.org/copyright">
            © OpenStreetMap contributors
          </External>{" "}
          (
          <External
            inline
            href="https://opendatacommons.org/licenses/odbl/1-0/"
          >
            ODbL 1.0
          </External>
          ).
        </p>
      </section>
    </>
  );
}
