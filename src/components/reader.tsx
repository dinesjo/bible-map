import { useLocale } from "./mount";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  List,
  MapPin,
} from "lucide-react";
import { Disclosure, DisclosureScope } from "./ui/disclosure";
import { Reveal } from "./ui/reveal";
import { Button } from "./ui/button";
import { Evidence, Confidence, type EvidenceProps } from "./evidence";
import { Passages, References, type ReferencesProps } from "./references";
import { useRef, type ComponentProps } from "react";
import jerusalem from "../assets/jerusalem.webp";

// Keep the original URL values for shared reader links.
export const detailTabs = ["overview", "references", "evidence"] as const;
type ViewName = (typeof detailTabs)[number];
type Place = { id: string; name: string };
type Route = { language?: string; id: string; title: string };
type Journey = Route & {
  kind: "journey" | "collection";
  position: number;
  description: string;
  open: boolean;
  stops: (Place & { visible: boolean })[];
  toggle: () => void;
  leave: () => void;
};
type ReaderProps = {
  place: Place & {
    accessible: string;
    variant: string;
    type: string;
    testaments: string;
  };
  tab: ViewName;
  onTab: (value: ViewName) => void;
  illustration: boolean;
  context?: string;
  contextLanguage?: string;
  passages: ComponentProps<typeof Passages>["items"];
  evidence: EvidenceProps;
  references: ReferencesProps;
  journey?: Journey;
  related: Route[];
  onRoute: (id: string) => void;
  previous?: Place;
  next?: Place;
  position: string;
  onPlace: (id: string) => void;
  onMap: () => void;
  fallback: boolean;
};

export function EmptyReader({
  title,
  body,
  items,
  select,
  reset,
}: {
  title: string;
  body: string;
  items: (Place & { count: number })[];
  select: (id: string) => void;
  reset: () => void;
}) {
  const { t, count } = useLocale();
  return (
    <div className="empty-reader">
      <h2 className="detail-title">{title}</h2>
      <p>{body}</p>
      {items.length ? (
        <div className="start-places">
          {items.map((item) => (
            <button
              key={item.id}
              className="journey-link"
              onClick={() => select(item.id)}
            >
              <span>
                {item.name}
                <small>{count(item.count, "verse reference")}</small>
              </span>
              <ArrowRight size={18} />
            </button>
          ))}
        </div>
      ) : (
        <Button onClick={reset}>
          {t("Reset search & filters", "Återställ sökning och filter")}
        </Button>
      )}
    </div>
  );
}
function Guide({
  journey: j,
  place,
  onPlace,
}: Required<Pick<ReaderProps, "journey" | "place" | "onPlace">>) {
  const { t } = useLocale();
  return (
    <section
      className="journey-reader"
      aria-label={t("Guide navigation", "Navigera mellan stopp")}
    >
      <div className="journey-itinerary">
        <button
          className="journey-guide-toggle"
          id="journeyGuideToggle"
          aria-expanded={j.open}
          aria-controls="journeyGuideContent"
          onClick={j.toggle}
        >
          <span>
            <small>
              {j.kind === "collection"
                ? t("Themed guide", "Temaguide")
                : t("Journey guide", "Reseguide")}
            </small>
            <strong lang={j.language}>{j.title}</strong>
          </span>
          <ChevronDown size={18} className="disclosure-icon" />
        </button>
        <div id="journeyGuideContent" hidden={!j.open}>
          <p lang={j.language} className="journey-description">
            {j.description}
          </p>
          <p className="journey-map-note">
            {j.kind === "collection"
              ? t(
                  "The numbers suggest a reading order. These places come from different episodes.",
                  "Siffrorna visar en föreslagen läsordning. Platserna hör till olika berättelser.",
                )
              : t(
                  "The map connects selected places schematically. The exact historical path may differ.",
                  "Linjerna visar i vilken ordning platserna besöks i guiden. Den historiska färdvägen kan ha sett annorlunda ut.",
                )}
          </p>
          <ol className="journey-stops">
            {j.stops.map((stop, i) => (
              <li key={stop.id}>
                <button
                  className="journey-stop"
                  aria-current={stop.id === place.id}
                  disabled={!stop.visible}
                  onClick={() => onPlace(stop.id)}
                >
                  <span>{i + 1}</span>
                  <span className="journey-stop-name">
                    {stop.name}
                    {!stop.visible && (
                      <small>{t("Hidden by filters", "Dolt av filter")}</small>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <Button variant="link" onClick={j.leave}>
            <ArrowLeft />
            {t("Back to atlas", "Tillbaka till atlasen")}
          </Button>
        </div>
      </div>
    </section>
  );
}
function Related({
  related,
  onRoute,
}: Pick<ReaderProps, "related" | "onRoute">) {
  const { t } = useLocale();
  return related.length ? (
    <Disclosure
      memoryKey="journeys"
      title={t("Guides featuring this place", "Guider där platsen ingår")}
    >
      {related.map((r) => (
        <button
          key={r.id}
          className="journey-link"
          onClick={() => onRoute(r.id)}
        >
          <span lang={r.language || "en"}>{r.title}</span>
          <ArrowRight size={16} />
        </button>
      ))}
    </Disclosure>
  ) : null;
}
function Navigation({
  place,
  journey,
  previous,
  next,
  onPlace,
  onMap,
  fallback,
  position,
}: ReaderProps) {
  const { t } = useLocale();
  const noun =
    journey?.kind === "collection"
      ? "guide stop"
      : journey
        ? "journey stop"
        : "visible place";
  return (
    <footer className="reader-footer">
      {(previous || next) && (
        <nav
          aria-label={t(
            "Browse " + noun + "s",
            journey ? "Bläddra mellan stopp" : "Bläddra mellan platser",
          )}
        >
          <Button
            variant="outline"
            size="icon"
            aria-label={t(
              "Previous " + noun,
              journey ? "Föregående stopp" : "Föregående plats",
            )}
            title={previous?.name}
            disabled={!previous}
            onClick={() => previous && onPlace(previous.id)}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={t(
              "Next " + noun,
              journey ? "Nästa stopp" : "Nästa plats",
            )}
            title={next?.name}
            disabled={!next}
            onClick={() => next && onPlace(next.id)}
          >
            <ChevronRight />
          </Button>
          {journey && <span>{position}</span>}
        </nav>
      )}
      <Button
        id="detailFocusButton"
        aria-label={
          fallback
            ? t("Browse places", "Visa platser")
            : t("Show on map: ", "Visa på kartan: ") + place.accessible
        }
        onClick={onMap}
      >
        {fallback ? <List /> : <LocateFixed />}
        <span>
          {fallback
            ? t("Browse places", "Visa platser")
            : t("Show on map", "Visa på kartan")}
        </span>
      </Button>
    </footer>
  );
}
export function Reader(props: ReaderProps) {
  const { t, count } = useLocale();
  const { tab, place: p, journey, illustration, references: r } = props;
  const title = useRef<HTMLHeadingElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const references = useRef<HTMLButtonElement>(null);
  const location = useRef<HTMLButtonElement>(null);

  // The controller commits synchronously and restores each view's scroll.
  function openView(value: ViewName) {
    props.onTab(value);
    if (value !== "overview") {
      back.current?.focus({ preventScroll: true });
    } else {
      const trigger = tab === "references" ? references : location;
      (trigger.current ?? title.current)?.focus();
    }
  }
  function openPlace(id: string) {
    props.onPlace(id);
    title.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <div className="reader">
        {tab !== "overview" && (
          <div className="reader-back">
            <Button
              ref={back}
              variant="link"
              onClick={() => openView("overview")}
            >
              <ArrowLeft /> {t("Back to overview", "Tillbaka till översikten")}
            </Button>
          </div>
        )}
        {illustration && tab === "overview" && !journey && (
          <img
            className="place-illustration"
            src={jerusalem}
            alt=""
            width="1200"
            height="400"
          />
        )}
        <div className="place-identity">
          <div className="place-eyebrow">
            <MapPin size={17} />
            {journey && (
              <>
                {t("Stop", "Stopp")} {journey.position} ·{" "}
              </>
            )}
            {p.type} · {p.testaments}
          </div>
          <h2
            ref={title}
            className="detail-title"
            id="detailPlaceTitle"
            tabIndex={-1}
          >
            {p.name}
          </h2>
          {p.variant && <span className="detail-variant">{p.variant}</span>}
          {tab !== "references" && (
            <Confidence
              data={props.evidence}
              placeName={p.name}
              showProposals={
                tab === "overview" ? () => openView("evidence") : undefined
              }
            />
          )}
        </div>
        {journey && <Guide journey={journey} place={p} onPlace={openPlace} />}
        <DisclosureScope key={p.id}>
          <Reveal key={tab}>
            {tab === "overview" ? (
              <>
                <section className="place-context">
                  {props.context && (
                    <p lang={props.contextLanguage}>{props.context}</p>
                  )}
                  {r.total ? (
                    <>
                      <h3>
                        {journey
                          ? t("Read this episode", "Läs berättelsen")
                          : t("In Scripture", "I Bibeln")}
                      </h3>
                      <Passages items={props.passages} />
                      {r.total > props.passages.length && (
                        <Button
                          ref={references}
                          variant="link"
                          onClick={() => openView("references")}
                        >
                          {t("All", "Alla")} {count(r.total, "reference")}{" "}
                          <ArrowRight />
                        </Button>
                      )}
                    </>
                  ) : (
                    <p className="detail-note">
                      {t(
                        "No verse references are listed for this place.",
                        "Det finns inga bibelställen för den här platsen.",
                      )}
                    </p>
                  )}
                </section>
                <div className="reader-more">
                  <Button
                    ref={location}
                    variant="link"
                    onClick={() => openView("evidence")}
                  >
                    {t("About this location", "Om platsen")} <ChevronRight />
                  </Button>
                  {!journey && <Related {...props} />}
                </div>
              </>
            ) : tab === "references" ? (
              <References {...r} />
            ) : (
              <Evidence data={props.evidence} />
            )}
          </Reveal>
        </DisclosureScope>
      </div>
      <Navigation {...props} onPlace={openPlace} />
    </>
  );
}
type View =
  | { reader: ReaderProps }
  | { empty: ComponentProps<typeof EmptyReader> }
  | { status: string; message: string; loading?: boolean };
export function PlacePanel(view: View) {
  if ("reader" in view) return <Reader {...view.reader} />;
  if ("empty" in view) return <EmptyReader {...view.empty} />;
  return (
    <div className="empty-reader" role="status" data-loading={view.loading}>
      <h2 className="detail-title">{view.status}</h2>
      <p>{view.message}</p>
    </div>
  );
}
