import { useLocale } from "./mount";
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
  const { t, number } = useLocale();
  return (
    <section
      className="place-index"
      aria-label={t("Place index", "Platsregister")}
    >
      <div className="index-notice">
        <MapPinOff size={18} />
        <span role="status">
          {pending
            ? t("The map is still loading", "Kartan laddas fortfarande")
            : hasData
              ? t("Map unavailable", "Kartan är inte tillgänglig")
              : t("Place data unavailable", "Platsdata är inte tillgängliga")}
        </span>
        <Button
          variant="link"
          size="compact"
          id="retryMapButton"
          onClick={retry}
        >
          <RefreshCw />
          {t("Retry", "Försök igen")}
        </Button>
      </div>
      {hasData && (
        <>
          <div className="index-heading">
            <h2>{journey ? t("Stops", "Stopp") : t("Places", "Platser")}</h2>
            <Button
              variant="outline"
              size="compact"
              onClick={browse}
              id="fallbackPlacesButton"
            >
              <List />
              {t("Browse all", "Visa alla")} ({number(total)})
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
              <p>
                {t(
                  "No places match your search and filters.",
                  "Inga platser matchar sökningen och filtren.",
                )}
              </p>
              <Button variant="outline" onClick={reset}>
                {t("Reset search & filters", "Återställ sökning och filter")}
              </Button>
            </>
          )}
          {entries.length < total && (
            <Button className="index-more" variant="outline" onClick={browse}>
              <List /> {t("Browse all", "Visa alla")} {number(total)}{" "}
              {t("places", "platser")}
            </Button>
          )}
        </>
      )}
    </section>
  );
}
