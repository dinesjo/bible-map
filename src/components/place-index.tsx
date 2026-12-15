import { List, MapPinOff, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { PlaceRow, type Entry } from "./place-list";

type IndexProps = {
  hasData: boolean;
  pending: boolean;
  journey?: string;
  entries: Entry[];
  offset: number;
  total: number;
  selected: string;
  browse: () => void;
  retry: () => void;
  select: (id: string) => void;
  reset: () => void;
};
export function PlaceIndex({
  hasData,
  pending,
  journey,
  entries,
  offset,
  total,
  selected,
  browse,
  retry,
  select,
  reset,
}: IndexProps) {
  return (
    <section className="place-index" aria-label="Place index">
      <div className="index-notice">
        <MapPinOff size={18} />
        <span role="status">
          {pending
            ? "The map is still loading"
            : hasData
              ? "Map unavailable"
              : "Place data unavailable"}
        </span>
        <Button
          variant="link"
          size="compact"
          id="retryMapButton"
          onClick={retry}
        >
          <RefreshCw />
          Retry
        </Button>
      </div>
      {hasData && (
        <>
          <div className="index-heading">
            <h2>{journey ? "Stops" : "Places"}</h2>
            <Button
              variant="outline"
              size="compact"
              onClick={browse}
              id="fallbackPlacesButton"
            >
              <List />
              Browse all ({total.toLocaleString("en-US")})
            </Button>
          </div>
          {entries.length ? (
            <ol>
              {entries.map((item, i) => (
                <li key={item.id}>
                  <PlaceRow
                    directory
                    item={item}
                    index={offset + i}
                    selected={selected}
                    select={select}
                  />
                </li>
              ))}
            </ol>
          ) : (
            <>
              <p>No places match your search and filters.</p>
              <Button variant="outline" onClick={reset}>
                Reset search & filters
              </Button>
            </>
          )}
          {entries.length < total && (
            <Button className="index-more" variant="outline" onClick={browse}>
              <List /> Browse all {total.toLocaleString("en-US")} places
            </Button>
          )}
        </>
      )}
    </section>
  );
}
