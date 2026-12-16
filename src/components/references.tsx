import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useRef } from "react";
import { Details } from "./ui/disclosure";
import { Button } from "./ui/button";

type Verse = {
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
    visible: Verse[];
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
export function count(n: number, unit: string) {
  return n.toLocaleString("en-US") + " " + unit + (n === 1 ? "" : "s");
}
export function Passages({
  items,
  compact = false,
}: {
  items: Verse[];
  compact?: boolean;
}) {
  return (
    <div className={compact ? "reference-chip-grid" : "reference-line"}>
      {items.map((v) => {
        const passage =
          v.bookLabel && v.chapter && v.verse
            ? v.bookLabel + " " + v.chapter + ":" + v.verse
            : v.readable;
        const key = v.osis || v.readable;
        return (
          <Button asChild size="compact" variant="passage" key={key}>
            <a
              data-reference-key={key}
              href={
                "https://www.biblegateway.com/passage/?search=" +
                encodeURIComponent(passage) +
                "&version=ESV"
              }
              target="_blank"
              rel="noreferrer"
              title="Read in the ESV on Bible Gateway"
            >
              {v.readable}
              {!compact && <ArrowUpRight />}
              <span className="sr-only">
                {" "}
                — ESV on Bible Gateway, opens in a new tab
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
  const list = useRef<HTMLDivElement>(null);
  if (!total)
    return (
      <div className="empty-state">
        No verse references are listed for this place.
      </div>
    );
  if (!results) return null;
  const { filtered, shown, groups, multiple, next } = results;
  if (total <= 12 && book === "all" && !search) {
    return (
      <section className="place-context">
        <h3>{count(total, "reference")}</h3>
        <Passages items={results.visible} />
      </section>
    );
  }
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
            <span>Bible book</span>
            <select
              id="referenceBookSelect"
              value={book}
              onChange={(event) =>
                setFilter("referenceBook", event.target.value)
              }
            >
              <option value="all">All books</option>
              {ordered.map((b) => (
                <option key={b.bookId} value={b.bookId}>
                  {b.bookLabel} ({b.count})
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="reference-search">
          <span>Find a passage</span>
          <input
            id="referenceSearchInput"
            type="search"
            value={search}
            placeholder="John 4:5"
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
            ? "No references match. Try another book, chapter or verse."
            : next
              ? "Showing " + shown + " of " + count(filtered, "reference")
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
                    {next ? " shown" : ""}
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
            <span>{filtered - shown} more references</span>
            <Button
              variant="outline"
              id="referenceShowMoreButton"
              onClick={load}
            >
              Load next {next}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
