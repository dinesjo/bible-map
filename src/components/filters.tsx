import { ChevronDown } from "lucide-react";
import { Choice, type Option } from "./ui/choice";
type Field = "testament" | "book" | "confidence" | "type";
type Props = {
  selected: Record<Field, string>;
  options: Record<Field, Option[]>;
  onChange: (field: Field, value: string) => void;
};
export function Filters({ selected, options, onChange }: Props) {
  const choice = (field: Field, label: string) => (
    <Choice
      label={label}
      grid={field === "type"}
      value={selected[field]}
      options={options[field]}
      onChange={(value) => onChange(field, value)}
    />
  );
  return (
    <>
      <section className="group-block">
        <h3>Testament</h3>
        {choice("testament", "Testament")}
      </section>
      <section className="group-block book-filter-block">
        <h3>
          <label htmlFor="globalBookFilter">Bible book</label>
        </h3>
        <div className="book-row">
          <select
            className="book-filter-select"
            id="globalBookFilter"
            value={selected.book}
            onChange={(event) => onChange("book", event.target.value)}
          >
            {options.book.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <p className="filter-hint">
          Counts include the current view, search, and other filters.
        </p>
      </section>
      <section className="group-block">
        <h3>Confidence</h3>
        {choice("confidence", "Location confidence")}
        <p className="filter-hint">
          Confidence describes the identification, not the marker’s exactness.
        </p>
      </section>
      <details className="filter-more">
        <summary>
          Place types
          <ChevronDown className="disclosure-icon" size={18} />
        </summary>
        {choice("type", "Place types")}
      </details>
    </>
  );
}

export function ActiveFilters({
  tokens,
  summary,
  reset,
}: {
  tokens: string[];
  summary: string;
  reset: () => void;
}) {
  if (!tokens.length)
    return <span className="filter-summary-label">{summary}</span>;
  return (
    <>
      <span className="filter-summary-label is-filtered">Filtered</span>
      {tokens.slice(0, 3).map((token, i) => (
        <span className="tag" key={i}>
          {token}
        </span>
      ))}
      {tokens.length > 3 && <span className="tag">+{tokens.length - 3}</span>}
      <span className="status-pill">{summary}</span>
      <button className="filter-reset-pill" type="button" onClick={reset}>
        Reset
      </button>
    </>
  );
}
