import { useLocale } from "./mount";
import { passageLink } from "../locales/locale.js";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useRef } from "react";
import { Details } from "./ui/disclosure";
import { Button } from "./ui/button";

type Verse = {
  bookId: string;
  osis: string;
  readable: string;
  bookLabel: string;
  chapter: number | null;
  verse: number | null;
};
type Book = { bookId: string; bookLabel: string; count: number };
type Group = {
  testament: string;
  label: string;
  books: (Book & {
    chapters: Map<string, Verse[]>;
  })[];
};
export type ReferencesProps = {
  total: number;
  ordered: Book[];
  book: string;
  search: string;
  results?: {
    groups: Group[];
    filtered: number;
    shown: number;
    next: number;
    multiple: boolean;
  };
  setFilter: (
    field: "referenceBook" | "referenceSearch",
    value: string,
  ) => void;
  showMore: () => void;
};
export function Passages({
  items,
  compact = false,
}: {
  items: Verse[];
  compact?: boolean;
}) {
  const { language, sv, t } = useLocale();
  return (
    <div className={compact ? "reference-chip-grid" : "reference-line"}>
      {items.map((v) => {
        const { label, href, version } = passageLink(v, language);
        const key = v.osis || v.readable;
        return (
          <Button asChild size="compact" variant="passage" key={key}>
            <a
              data-reference-key={key}
              href={href}
              target="_blank"
              rel="noreferrer"
              title={t(
                "Read in the ESV on Bible Gateway",
                "Läs i " + version + " på Bible Gateway",
              )}
            >
              {label}
              {sv && version === "ESV" && (
                <small aria-hidden="true"> ESV</small>
              )}
              {!compact && <ArrowUpRight />}
              <span className="sr-only">
                {" "}
                {t(
                  "— ESV on Bible Gateway, opens in a new tab",
                  "— " + version + " på Bible Gateway, öppnas i en ny flik",
                )}
              </span>
            </a>
          </Button>
        );
      })}
    </div>
  );
}
export function References({
  total,
  ordered,
  book,
  search,
  results,
  setFilter,
  showMore,
}: ReferencesProps) {
  const { t, count } = useLocale();
  const list = useRef<HTMLDivElement>(null);
  if (!total)
    return (
      <div className="empty-state">
        {t(
          "No verse references are listed for this place.",
          "Det finns inga bibelställen för den här platsen.",
        )}
      </div>
    );
  if (!results) return null;
  const { filtered, shown, groups, multiple, next } = results;
  function load() {
    const keys = new Set(
      Array.from(
        list.current!.querySelectorAll<HTMLAnchorElement>(
          "[data-reference-key]",
        ),
        (a) => a.dataset.referenceKey,
      ),
    );
    showMore();
    const link = Array.from(
      list.current!.querySelectorAll<HTMLAnchorElement>("[data-reference-key]"),
    ).find((a) => !keys.has(a.dataset.referenceKey));
    const section = link?.closest("details");
    if (section) section.open = true;
    link?.focus({ preventScroll: true });
    link?.scrollIntoView({ block: "nearest" });
  }
  return (
    <>
      <div className="reference-controls">
        {ordered.length > 1 && (
          <label className="reference-book-select">
            <span>{t("Bible book", "Bibelbok")}</span>
            <select
              id="referenceBookSelect"
              value={book}
              onChange={(event) =>
                setFilter("referenceBook", event.target.value)
              }
            >
              <option value="all">{t("All books", "Alla böcker")}</option>
              {ordered.map((b) => (
                <option key={b.bookId} value={b.bookId}>
                  {b.bookLabel} ({b.count})
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="reference-search">
          <span>{t("Find a passage", "Sök bibelställe")}</span>
          <input
            id="referenceSearchInput"
            type="search"
            value={search}
            placeholder={t("John 4:5", "Joh 4:5")}
            autoComplete="off"
            onChange={(event) =>
              setFilter("referenceSearch", event.target.value)
            }
          />
        </label>
      </div>
      <div className="reference-results" id="referenceResults" ref={list}>
        <p role="status" className="reference-result-count">
          {!filtered
            ? t(
                "No references match. Try another book, chapter or verse.",
                "Inga träffar. Prova en annan bok, ett annat kapitel eller en annan vers.",
              )
            : next
              ? t("Showing ", "Visar ") +
                shown +
                t(" of ", " av ") +
                count(filtered, "reference")
              : count(filtered, "reference")}
        </p>
        {groups.map((g) => (
          <section key={g.testament} className="reference-testament-group">
            <h3 className={multiple ? "" : "sr-only"}>{g.label}</h3>
            {g.books.map((b, i) => (
              <Details
                key={b.bookId}
                memoryKey={b.bookId}
                group={JSON.stringify([book, search])}
                className="reference-book"
                data-reference-book-group={b.bookId}
                initiallyOpen={!!search || i < 2}
              >
                <summary>
                  <span>{b.bookLabel}</span>
                  <strong>
                    {count(b.count, "verse")}
                    {next ? t(" shown", " i listan") : ""}
                  </strong>
                  <ChevronDown size={16} className="disclosure-icon" />
                </summary>
                <div className="reference-chapter-stack">
                  {Array.from(b.chapters, ([key, verses]) => (
                    <div key={key} className="reference-chapter">
                      <Passages compact items={verses} />
                    </div>
                  ))}
                </div>
              </Details>
            ))}
          </section>
        ))}
        {next > 0 && (
          <div className="reference-load-row">
            <span>
              {filtered - shown} {t("more references", "fler bibelställen")}
            </span>
            <Button
              variant="outline"
              id="referenceShowMoreButton"
              onClick={load}
            >
              {t("Load next", "Visa nästa")} {next}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
