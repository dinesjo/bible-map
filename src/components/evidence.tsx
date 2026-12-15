import { CircleCheck, CircleHelp } from "lucide-react";
import type { ReactNode } from "react";
import { External } from "./ui/external-link";
import { Disclosure } from "./ui/disclosure";
import { count } from "./references";

export type EvidenceProps = {
  modernName: string;
  confidence: string;
  level: string;
  note: string;
  role: { title: string; detail: string };
  coordinates: string;
  description: string;
  chain: string;
  score?: number;
  precision: string;
  estimate?: string;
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
export function Confidence({ data }: { data: EvidenceProps }) {
  const Icon = data.level === "high" ? CircleCheck : CircleHelp;
  return (
    <>
      <div className={"confidence-pill confidence-" + data.level}>
        <Icon size={19} />
        {data.confidence} location confidence
      </div>
      <p className="detail-note">{data.note}</p>
    </>
  );
}
export function Evidence({
  data: d,
  children,
}: {
  data: EvidenceProps;
  children: ReactNode;
}) {
  const source = d.coordinateSource;
  const href = source?.recordUrl || source?.providerUrl;
  const provider = source?.provider || "Coordinate source";
  return (
    <>
      <section className="location-card" aria-label="Mapped identification">
        <p className="location-card-label">Modern identification</p>
        <h3>{d.modernName}</h3>
        <Confidence data={d} />
        <dl className="location-facts">
          <div>
            <dt>Map point</dt>
            <dd>{d.role.title}</dd>
          </div>
          <div>
            <dt>Coordinates</dt>
            <dd>{d.coordinates}</dd>
          </div>
        </dl>
      </section>
      {d.alternatives.length > 0 && (
        <section className="detail-section">
          <div className="section-heading-row">
            <h3>Other proposals</h3>
            <small>{count(d.candidates, "candidate")} in source</small>
          </div>
          <ul className="alternative-list">
            {d.alternatives.map((a, i) => (
              <li key={i}>
                <strong>{a.name}</strong>
                <span>{a.confidence} location confidence</span>
              </li>
            ))}
          </ul>
          {d.candidates > d.alternatives.length + 1 && (
            <p className="detail-note">
              Showing {d.alternatives.length} of {d.candidates - 1} other
              candidates. The source record has the full list.
            </p>
          )}
        </section>
      )}
      <Disclosure title="How this location was chosen">
        <p className="detail-note">{d.description}</p>
        <dl className="evidence-list">
          <div>
            <dt>Identification chain</dt>
            <dd>
              {d.chain}
              {Number.isFinite(d.score) && (
                <small>Identification score {d.score}</small>
              )}
            </dd>
          </div>
          <div>
            <dt>Map point role</dt>
            <dd>
              {d.role.title}
              <small>{d.role.detail}</small>
            </dd>
          </div>
          <div>
            <dt>Coordinate precision</dt>
            <dd>
              {d.precision}
              <small>
                {d.estimate && "OpenBible estimate: " + d.estimate + ". "}This
                describes the modern reference coordinate, not certainty that
                the biblical place belongs here.
              </small>
            </dd>
          </div>
          <div>
            <dt>Coordinate source</dt>
            <dd>
              {source ? (
                <>
                  {href ? (
                    <External href={href}>{provider}</External>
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
      </Disclosure>
      <Disclosure title="Confidence & source scoring">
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
      {children}
      <section className="detail-section">
        <h3>OpenBible and related links</h3>
        <div className="source-link-row">
          <External href={d.source}>OpenBible ancient place</External>
          {d.modern && (
            <External href={d.modern}>OpenBible modern location</External>
          )}
          {d.wikidata && (
            <External href={d.wikidata.url}>Wikidata {d.wikidata.id}</External>
          )}
        </div>
        <p className="detail-source-note">
          Place data imported from OpenBible.info Bible Geocoding Data,{" "}
          {d.license}. Markup has been stripped and the record has been reshaped
          for this app.
        </p>
      </section>
    </>
  );
}
