import { ArrowRight, ChevronRight, Search } from "lucide-react";
import { clsx } from "clsx";
import { Button } from "./ui/button";
import { count } from "./references";

type Reason = { label: string; value: string; detail?: string };
export type Entry = {
  id: string;
  name: string;
  type: string;
  verses: number;
  variant: string;
  step: number;
  confidence: string;
  reasons: Reason[];
};
type Selection = { selected: string | null; select: (id: string) => void };
type Row = Selection & { item: Entry; index: number; directory?: boolean };
export function PlaceRow({ item, index, selected, select, directory }: Row) {
  const active = selected === item.id;
  const extra = item.reasons.length - 2;
  return (
    <button
      type="button"
      className={clsx(
        "place-row",
        active && "is-selected",
        directory && "index-entry",
      )}
      data-place={directory ? undefined : item.id}
      aria-current={active}
      onClick={() => select(item.id)}
    >
      {item.step > 0 ? (
        <span className="place-step" aria-label={"Stop " + item.step}>
          {item.step}
        </span>
      ) : (
        directory && (
          <span className="index-number">
            {String(index + 1).padStart(2, "0")}
          </span>
        )
      )}
      <span className="place-row-copy">
        <strong>{item.name}</strong>
        <small>
          {item.type}
          {!directory && " · " + item.confidence + " confidence"}
          {item.variant && " · " + item.variant}
        </small>
        {item.reasons.slice(0, 2).map((reason, i) => (
          <span className="place-match-reason" key={i}>
            <span className="place-match-kind">{reason.label}</span> ·{" "}
            {reason.value}
            {reason.detail && " · " + reason.detail}
            {i === 1 && extra > 0 && (
              <span className="place-match-more"> · +{extra} more</span>
            )}
          </span>
        ))}
      </span>
      {directory ? (
        <>
          <span className="index-verses">{count(item.verses, "verse")}</span>
          <ChevronRight size={17} />
        </>
      ) : (
        <span className="place-books">
          <strong>{item.verses.toLocaleString("en-US")}</strong>
          <small>{item.verses === 1 ? "reference" : "references"}</small>
        </span>
      )}
    </button>
  );
}

type ListProps = Selection & {
  label: string;
  rows: Entry[];
  total: number;
  next: number;
  end: string;
  load: () => void;
  pinned?: { item: Entry; index: number };
};
type Empty = {
  query: string;
  journey: boolean;
  suggestions: string[];
  reset: () => void;
  leave: () => void;
  suggest: (name: string) => void;
};
function NoMatches({
  query,
  journey,
  suggestions,
  reset,
  leave,
  suggest,
}: Empty) {
  return (
    <div className="empty-state place-list-empty">
      <h3>
        {query
          ? "No matches for “" + query + "”"
          : "No matching " + (journey ? "stops" : "places")}
      </h3>
      <p>
        {query
          ? "Try a shorter name, a modern location, or a reference such as John 4:5."
          : "Try a different combination of filters."}
      </p>
      {suggestions.length > 0 && (
        <div className="search-suggestions">
          <h4>Similar place names</h4>
          {suggestions.map((name) => (
            <button
              type="button"
              key={name}
              data-search-suggestion={name}
              className="suggestion-button"
              onClick={() => suggest(name)}
            >
              <Search size={16} />
              <span>{name}</span>
              <ArrowRight size={16} />
            </button>
          ))}
        </div>
      )}
      <Button variant="outline" id="emptyListReset" onClick={reset}>
        Reset search & filters
      </Button>
      {journey && (
        <Button variant="link" id="emptyJourneyExit" onClick={leave}>
          {query ? "Search" : "Browse"} the whole atlas
          <ArrowRight />
        </Button>
      )}
    </div>
  );
}
export function PlaceList(view: ListProps | Empty) {
  if ("query" in view) return <NoMatches {...view} />;
  const { label, rows, total, next, end, load, pinned, selected, select } =
    view;
  function row(item: Entry, index: number) {
    return (
      <div
        key={item.id}
        className="place-list-item"
        role="listitem"
        aria-posinset={index + 1}
        aria-setsize={total}
      >
        <PlaceRow
          item={item}
          index={index}
          selected={selected}
          select={select}
        />
      </div>
    );
  }
  return (
    <>
      {pinned && (
        <div className="place-list-pinned">
          <p>Selected place</p>
          <div role="list" aria-label="Selected place">
            {row(pinned.item, pinned.index)}
          </div>
        </div>
      )}
      <div className="place-list-results" role="list" aria-label={label}>
        {rows.map(row)}
      </div>
      {next ? (
        <button
          type="button"
          className="place-list-more"
          id="placeListMore"
          onClick={load}
        >
          <span>
            Showing {rows.length} of {total.toLocaleString("en-US")}
          </span>
          <strong>Show next {next}</strong>
        </button>
      ) : (
        <p className="place-list-end">{end}</p>
      )}
    </>
  );
}
