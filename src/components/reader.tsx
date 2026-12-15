import * as Tabs from "@radix-ui/react-tabs";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  LocateFixed,
  List,
  MapPin,
} from "lucide-react";
import { DisclosureScope } from "./ui/disclosure";
import { Reveal } from "./ui/reveal";
import { Button } from "./ui/button";
import { External } from "./ui/external-link";
import { Evidence, Confidence, type EvidenceProps } from "./evidence";
import {
  BookBars,
  Passages,
  References,
  count,
  type ReferencesProps,
} from "./references";
import { useRef, type ComponentProps } from "react";
import jerusalem from "../assets/jerusalem.webp";

const tabs = {
  overview: "Overview",
  references: "References",
  evidence: "Location",
};
export const detailTabs = Object.keys(tabs);
type Place = { id: string; name: string };
type Route = { id: string; title: string };
type Journey = Route & {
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
  tab: keyof typeof tabs;
  onTab: (value: string) => void;
  illustration: boolean;
  context?: string;
  passages: ComponentProps<typeof Passages>["items"];
  preview: ComponentProps<typeof Passages>["items"];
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
        <Button onClick={reset}>Reset search & filters</Button>
      )}
    </div>
  );
}
function Guide({
  journey: j,
  place,
  onPlace,
}: Required<Pick<ReaderProps, "journey" | "place" | "onPlace">>) {
  return (
    <section className="journey-reader" aria-label="Journey navigation">
      <div className="journey-itinerary">
        <button
          className="journey-guide-toggle"
          id="journeyGuideToggle"
          aria-expanded={j.open}
          aria-controls="journeyGuideContent"
          onClick={j.toggle}
        >
          <span>
            <small>Journey guide</small>
            <strong>{j.title}</strong>
          </span>
          <ChevronDown size={18} className="disclosure-icon" />
        </button>
        <div id="journeyGuideContent" hidden={!j.open}>
          <p className="journey-description">{j.description}</p>
          <p className="journey-map-note">
            The map connects selected places schematically. The exact historical
            path may differ.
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
                    {!stop.visible && <small>Hidden by filters</small>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <Button variant="link" onClick={j.leave}>
            <ArrowLeft />
            Back to atlas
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
  return related.length ? (
    <section className="detail-section">
      <h3>Journeys through here</h3>
      {related.map((r) => (
        <button
          key={r.id}
          className="journey-link"
          onClick={() => onRoute(r.id)}
        >
          {r.title}
          <ArrowRight size={16} />
        </button>
      ))}
    </section>
  ) : null;
}
function Overview({ data: d }: { data: ReaderProps }) {
  const { references: r, evidence } = d;
  return (
    <>
      {d.context && (
        <section className="place-context" aria-labelledby="placeContextTitle">
          <h3 id="placeContextTitle">Biblical context</h3>
          <p>{d.context}</p>
          <Passages items={d.passages} />
        </section>
      )}
      <section className="detail-section overview-location">
        <h3>Location</h3>
        <Confidence data={evidence} />
        <Button variant="link" onClick={() => d.onTab("evidence")}>
          {evidence.modernName === d.place.name
            ? "Explore the identification"
            : evidence.modernName}
          <ArrowRight />
        </Button>
      </section>
      {r.total > 0 && (
        <section className="detail-section">
          <div className="section-heading-row">
            <h3>In Scripture</h3>
            <small>Most references</small>
          </div>
          <BookBars books={r.books.slice(0, 5)} selectBook={r.selectBook} />
          <Button variant="link" onClick={() => d.onTab("references")}>
            Browse all references
            <ArrowRight />
          </Button>
        </section>
      )}
      {d.preview.length > 0 && (
        <section className="detail-section">
          <h3>Bible verse references</h3>
          <Passages compact items={d.preview} />
        </section>
      )}
      {!d.journey && <Related {...d} />}
      <section className="detail-section">
        <External href={evidence.source}>Source record</External>
      </section>
    </>
  );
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
  const noun = journey ? "journey stop" : "visible place";
  return (
    <footer className="reader-footer">
      <nav aria-label={"Browse " + noun + "s"}>
        <Button
          variant="outline"
          size="icon"
          aria-label={"Previous " + noun}
          title={previous?.name}
          disabled={!previous}
          onClick={() => previous && onPlace(previous.id)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={"Next " + noun}
          title={next?.name}
          disabled={!next}
          onClick={() => next && onPlace(next.id)}
        >
          <ChevronRight />
        </Button>
        <span>{position}</span>
      </nav>
      <Button
        id="detailFocusButton"
        aria-label={
          fallback ? "Browse places" : "Show on map: " + place.accessible
        }
        onClick={onMap}
      >
        {fallback ? <List /> : <LocateFixed />}
        <span>{fallback ? "Browse places" : "Show on map"}</span>
      </Button>
    </footer>
  );
}
export function Reader(props: ReaderProps) {
  const { tab, place: p, journey, illustration, references: r } = props;
  const title = useRef<HTMLHeadingElement>(null);
  const selectedTab = useRef<HTMLButtonElement>(null);
  const bookSelect = useRef<HTMLSelectElement>(null);

  // The controller commits synchronously. Keep focus decisions here alongside
  // the controls so the controller doesn't need selectors for React internals.
  function openTab(value: string) {
    props.onTab(value);
    selectedTab.current?.focus({ preventScroll: true });
  }
  function openPlace(id: string) {
    props.onPlace(id);
    title.current?.focus({ preventScroll: true });
  }
  function selectBook(id: string) {
    r.selectBook(id);
    bookSelect.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <Tabs.Root value={tab} onValueChange={props.onTab} className="reader">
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
            {journey && <>Stop {journey.position} · </>}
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
          {r.total ? (
            <div
              className="place-numbers"
              role="group"
              aria-label="Scripture at a glance"
            >
              <Button
                variant="ghost"
                size="compact"
                onClick={() => openTab("references")}
              >
                <BookOpen />
                {count(r.total, "verse")}
              </Button>
              <Button
                variant="ghost"
                size="compact"
                onClick={() => openTab("references")}
              >
                <Layers />
                {count(r.books.length, "book")}
              </Button>
            </div>
          ) : (
            <p className="detail-summary">
              A related historical place with no verse references in this
              record.
            </p>
          )}
        </div>
        <Tabs.List loop className="detail-tabs" aria-label="Place details">
          {Object.entries(tabs).map(([id, label]) => (
            <Tabs.Trigger
              className="detail-tab"
              key={id}
              ref={id === tab ? selectedTab : undefined}
              value={id}
            >
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {journey && <Guide journey={journey} place={p} onPlace={openPlace} />}
        <DisclosureScope key={p.id}>
          {detailTabs.map((id) => (
            <Tabs.Content key={id} className="detail-tab-panel" value={id}>
              <Reveal>
                {id === "overview" ? (
                  <Overview
                    data={{
                      ...props,
                      onTab: openTab,
                      references: { ...r, selectBook },
                    }}
                  />
                ) : id === "references" ? (
                  <References
                    {...r}
                    selectBook={selectBook}
                    bookSelect={bookSelect}
                  />
                ) : (
                  <Evidence data={props.evidence}>
                    <Related {...props} />
                  </Evidence>
                )}
              </Reveal>
            </Tabs.Content>
          ))}
        </DisclosureScope>
      </Tabs.Root>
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
