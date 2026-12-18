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
  const Icon = data.level === "high" ? CircleCheck : CircleHelp;
  return (
    <>
      <div className={"confidence-pill confidence-" + data.level}>
        <Icon size={19} />
        {data.confidence} location confidence
      </div>
      {data.candidates > 1 ? (
        <p className="detail-note">
          {data.description} · One of {data.candidates} proposed locations
        </p>
      ) : (
        data.description !== placeName && (
          <p className="detail-note">Proposed location · {data.description}</p>
        )
      )}
      {data.note && <p className="detail-note">{data.note}</p>}
    </>
  );
}
export function Evidence({ data: d }: { data: EvidenceProps }) {
  const source = d.coordinateSource;
  const href = source?.recordUrl || source?.providerUrl;
  const provider = source?.provider || "Coordinate source";
  return (
    <>
      <p className="detail-note">
        <External inline href={d.source}>
          OpenBible
        </External>{" "}
        {d.candidates > 1
          ? "ranks this location highest among the proposed sites."
          : "is the source for this location."}
      </p>
      {d.alternatives.length > 0 && (
        <section className="detail-section">
          <h3>Other proposed locations</h3>
          <ul className="alternative-list">
            {d.alternatives.map((a, i) => (
              <li key={i}>
                <strong>{a.name}</strong>
                <span>{a.confidence} confidence</span>
              </li>
            ))}
          </ul>
          {d.candidates > d.alternatives.length + 1 && (
            <p className="detail-note">See OpenBible for the full list.</p>
          )}
        </section>
      )}
      <section className="detail-section">
        <h3>Map sources</h3>
        <dl className="evidence-list">
          <div>
            <dt>Modern reference point</dt>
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
            <dt>Coordinate precision</dt>
            <dd>
              {d.precision}
              <small>
                This describes the modern reference point. The biblical
                identification has its own confidence rating.
              </small>
            </dd>
          </div>
          <div>
            <dt>Coordinate source</dt>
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
                "No separate coordinate source is listed in the pinned record."
              )}
            </dd>
          </div>
        </dl>
        {d.notes.map(
          (n) =>
            n.items.length > 0 && (
              <section key={n.title} className="detail-section evidence-notes">
                <h3>{n.title}</h3>
                <ul>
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
          Adapted from OpenBible.info Bible Geocoding Data, {d.license}.
        </p>
      </section>
      <Disclosure title="How confidence is calculated">
        <p className="source-score">
          <strong>{d.sourceScore}</strong>
          <span>Mapped-location score in OpenBible</span>
        </p>
        <p className="detail-note">
          The mapped-location score combines OpenBible’s identification
          confidence with any resolution-path adjustment. {d.votes} Votes can
          support or oppose a location. {d.catalogue} These scores come from
          OpenBible and are separate from Bible verse counts.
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
