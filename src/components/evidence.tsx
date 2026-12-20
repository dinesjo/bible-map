import { useLocale } from "./mount";
import { Button } from "./ui/button";
import { CircleCheck, CircleHelp, MapPinned } from "lucide-react";
import { External } from "./ui/external-link";
import { Disclosure } from "./ui/disclosure";

export type EvidenceProps = {
  modernName: string;
  confidence: string;
  level: string;
  note: string;
  review?: { source: string; url: string };
  geography?: {
    note: string;
    label?: string;
    failed?: boolean;
    retry?: () => void;
    frame?: (target: "full" | "pin") => void;
  };
  compare?: (id: string | null) => void;
  comparing?: string;
  description: string;
  precision: string;
  coordinateSource?: {
    provider?: string;
    recordUrl?: string;
    providerUrl?: string;
    recordId?: string;
  };
  notes: { title: string; items: string[] }[];
  alternatives: {
    id: string;
    name: string;
    url?: string;
    distance: string;
    samePoint: boolean;
    approximate: boolean;
    confidence: string;
    score?: number;
  }[];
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
  showProposals,
}: {
  data: EvidenceProps;
  placeName: string;
  showProposals?: () => void;
}) {
  const { t } = useLocale();
  const Icon = data.level === "high" ? CircleCheck : CircleHelp;
  return (
    <>
      <div className={"confidence-pill confidence-" + data.level}>
        <Icon size={19} />
        {t(
          `${data.confidence} confidence according to OpenBible`,
          `${data.confidence} säkerhet enligt OpenBible`,
        )}
      </div>
      {data.candidates > 1 ? (
        <p className="detail-note">
          {data.description} · {t("One of", "En av")} {data.candidates}{" "}
          {t("proposed locations", "föreslagna platser")}
          {showProposals && data.alternatives.length > 0 && (
            <Button variant="link" onClick={showProposals}>
              {t("View proposals", "Visa förslag")}
            </Button>
          )}
        </p>
      ) : (
        data.description !== placeName && (
          <p className="detail-note">
            {t("Proposed location", "Föreslagen plats")} · {data.description}
          </p>
        )
      )}
      {data.note && (
        <p className="detail-note">
          {data.note}{" "}
          {data.review && (
            <External inline href={data.review.url}>
              {data.review.source}
            </External>
          )}
        </p>
      )}
      {data.geography && (
        <div className="geography-note">
          <p className="detail-note">{data.geography.note}</p>
          {data.geography.failed ? (
            <Button variant="link" onClick={data.geography.retry}>
              {t("Try again", "Försök igen")}
            </Button>
          ) : (
            <>
              <Button
                variant="link"
                onClick={() => data.geography?.frame?.("full")}
              >
                {data.geography.label}
              </Button>
              <Button
                variant="link"
                onClick={() => data.geography?.frame?.("pin")}
              >
                {t("Zoom to marker", "Zooma in på markören")}
              </Button>
            </>
          )}
        </div>
      )}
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
          <p className="detail-note">
            {t(
              "Distances are measured between reference points. Some represent entire areas.",
              "Avstånden mäts mellan kartpunkterna. Vissa punkter står för hela områden.",
            )}
          </p>
          {d.comparing && (
            <p className="comparison-key" role="status">
              <strong>A</strong> {d.description} <br />
              <strong>B</strong>{" "}
              {d.alternatives.find((a) => a.id === d.comparing)?.name}
            </p>
          )}
          <ul className="alternative-list">
            {d.alternatives.map((a) => (
              <li key={a.id}>
                <strong>
                  {a.url ? (
                    <External inline href={a.url}>
                      {a.name}
                    </External>
                  ) : (
                    a.name
                  )}
                </strong>
                <span>
                  {a.confidence} {t("confidence", "säkerhet")} · {a.distance}
                  {a.approximate &&
                    t(" · Approximate point", " · Ungefärlig kartpunkt")}
                </span>
                {d.compare && !a.samePoint && (
                  <Button
                    size="compact"
                    variant="outline"
                    aria-pressed={a.id === d.comparing}
                    onClick={() =>
                      d.compare?.(a.id === d.comparing ? null : a.id)
                    }
                  >
                    <MapPinned />
                    {a.id === d.comparing
                      ? t("End comparison", "Avsluta jämförelsen")
                      : t("Compare on map", "Jämför på kartan")}
                    <span className="sr-only"> {a.name}</span>
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {d.candidates > d.alternatives.length + 1 && (
            <p className="detail-note">
              <External inline href={d.source}>
                {t(
                  "See all proposals on OpenBible",
                  "Se alla förslag hos OpenBible",
                )}
              </External>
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
