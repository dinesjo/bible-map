import { useLocale } from "./mount";
import { CircleCheck, CircleHelp } from "lucide-react";
import { External } from "./ui/external-link";
import { Disclosure } from "./ui/disclosure";

export type EvidenceProps = {
  modernName: string;
  confidence: string;
  level: string;
  note: string;
  description: string;
  precision: string;
  coordinateSource?: {
    provider?: string;
    recordUrl?: string;
    providerUrl?: string;
    recordId?: string;
  };
  notes: { title: string; items: string[] }[];
  alternatives: { name: string; confidence: string; score?: number }[];
  candidates: number;
  sourceScore: string;
  votes: string;
  catalogue?: string;
  license: string;
  source: string;
  modern?: string;
  wikidata?: { id: string; url: string };
};
export function Confidence({
  data,
  placeName,
}: {
  data: EvidenceProps;
  placeName: string;
}) {
  const { t } = useLocale();
  const Icon = data.level === "high" ? CircleCheck : CircleHelp;
  return (
    <>
      <div className={"confidence-pill confidence-" + data.level}>
        <Icon size={19} />
        {data.confidence}{" "}
        {t("location confidence", "säkerhet i identifieringen")}
      </div>
      {data.candidates > 1 ? (
        <p className="detail-note">
          {data.description} · {t("One of", "En av")} {data.candidates}{" "}
          {t("proposed locations", "föreslagna platser")}
        </p>
      ) : (
        data.description !== placeName && (
          <p className="detail-note">
            {t("Proposed location", "Föreslagen plats")} · {data.description}
          </p>
        )
      )}
      {data.note && <p className="detail-note">{data.note}</p>}
    </>
  );
}
export function Evidence({ data: d }: { data: EvidenceProps }) {
  const { t, sv } = useLocale();
  const source = d.coordinateSource;
  const href = source?.recordUrl || source?.providerUrl;
  const providerLabel = t("Coordinate source", "Källa för koordinater");
  const provider = source?.provider || providerLabel;
  return (
    <>
      <p className="detail-note">
        <External inline href={d.source}>
          OpenBible
        </External>{" "}
        {d.candidates > 1
          ? t(
              "ranks this location highest among the proposed sites.",
              "bedömer den här platsen som den mest sannolika.",
            )
          : t(
              "is the source for this location.",
              "är källan till platsangivelsen.",
            )}
      </p>
      {d.alternatives.length > 0 && (
        <section className="detail-section">
          <h3>{t("Other proposed locations", "Andra föreslagna platser")}</h3>
          <ul className="alternative-list">
            {d.alternatives.map((a, i) => (
              <li key={i}>
                <strong>{a.name}</strong>
                <span>
                  {a.confidence} {t("confidence", "säkerhet")}
                </span>
              </li>
            ))}
          </ul>
          {d.candidates > d.alternatives.length + 1 && (
            <p className="detail-note">
              {t(
                "See OpenBible for the full list.",
                "Se hela listan hos OpenBible.",
              )}
            </p>
          )}
        </section>
      )}
      <section className="detail-section">
        <h3>{t("Map sources", "Kartkällor")}</h3>
        <dl className="evidence-list">
          <div>
            <dt>{t("Modern reference point", "Nutida referenspunkt")}</dt>
            <dd>
              {d.modern ? (
                <External inline href={d.modern}>
                  {d.modernName}
                </External>
              ) : (
                d.modernName
              )}
            </dd>
          </div>
          <div>
            <dt>{t("Coordinate precision", "Koordinaternas precision")}</dt>
            <dd>
              {d.precision}
              <small>
                {t(
                  "This describes the modern reference point. The biblical identification has its own confidence rating.",
                  "Detta gäller den nutida referenspunkten. Hur säkert den bibliska platsen har identifierats bedöms separat.",
                )}
              </small>
            </dd>
          </div>
          <div>
            <dt>{providerLabel}</dt>
            <dd>
              {source ? (
                <>
                  {href ? (
                    <External inline href={href}>
                      {provider}
                    </External>
                  ) : (
                    provider
                  )}
                  {source.recordId && " (" + source.recordId + ")"}
                </>
              ) : (
                t(
                  "No separate coordinate source is listed in the pinned record.",
                  "Källmaterialet anger ingen separat källa för koordinaterna.",
                )
              )}
            </dd>
          </div>
        </dl>
        {d.notes.map(
          (n) =>
            n.items.length > 0 && (
              <section key={n.title} className="detail-section evidence-notes">
                <h3>
                  {n.title}
                  {sv && " (på engelska)"}
                </h3>
                <ul lang="en">
                  {n.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </section>
            ),
        )}
        {d.wikidata && (
          <External inline href={d.wikidata.url}>
            Wikidata
          </External>
        )}
        <p className="detail-source-note">
          {t(
            "Adapted from OpenBible.info Bible Geocoding Data,",
            "Bearbetning av OpenBible.info Bible Geocoding Data,",
          )}{" "}
          {d.license}.
        </p>
      </section>
      <Disclosure
        memoryKey="confidence"
        title={t("How confidence is calculated", "Så bedöms säkerheten")}
      >
        <p className="source-score">
          <strong>{d.sourceScore}</strong>
          <span>
            {t(
              "Mapped-location score in OpenBible",
              "Platsens poäng hos OpenBible",
            )}
          </span>
        </p>
        <p className="detail-note">
          {sv ? (
            <>
              Poängen bygger på OpenBibles bedömning av identifieringen och
              eventuella justeringar för hur platsen knutits till en punkt på
              kartan. {d.votes} Röster kan tala för eller emot en plats.{" "}
              {d.catalogue} Poängen kommer från OpenBible och är oberoende av
              antalet bibelställen.
            </>
          ) : (
            <>
              The mapped-location score combines OpenBible’s identification
              confidence with any resolution-path adjustment. {d.votes} Votes
              can support or oppose a location. {d.catalogue} These scores come
              from OpenBible and are separate from Bible verse counts.
            </>
          )}
        </p>
        {d.alternatives.some((a) => Number.isFinite(a.score)) && (
          <ul className="score-list">
            {d.alternatives.map((a, i) => (
              <li key={i}>
                <span>{a.name}</span>
                <strong>{a.score ?? "—"}</strong>
              </li>
            ))}
          </ul>
        )}
      </Disclosure>
    </>
  );
}
