import { useLocale } from "./mount";
import { ChevronDown } from "lucide-react";
import { Choice, type Option } from "./ui/choice";
type Field = "testament" | "book" | "confidence" | "type";
type Props = {
  selected: Record<Field, string>;
  options: Record<Field, Option[]>;
  onChange: (field: Field, value: string) => void;
};
export function Filters({ selected, options, onChange }: Props) {
  const { t } = useLocale();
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
          <label htmlFor="globalBookFilter">
            {t("Bible book", "Bibelbok")}
          </label>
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
          {t(
            "Counts include the current view, search, and other filters.",
            "Antalen tar hänsyn till aktuell vy, sökning och övriga filter.",
          )}
        </p>
      </section>
      <section className="group-block">
        <h3>{t("Confidence", "Säkerhet")}</h3>
        {choice(
          "confidence",
          t("Location confidence", "Säkerhet i identifieringen"),
        )}
        <p className="filter-hint">
          {t(
            "Confidence describes the identification, not the marker’s exactness.",
            "Bedömningen avser hur säkert platsen har identifierats. Markörens precision anges separat.",
          )}
        </p>
      </section>
      <details className="filter-more">
        <summary>
          {t("Place types", "Platstyper")}
          <ChevronDown className="disclosure-icon" size={18} />
        </summary>
        {choice("type", t("Place types", "Platstyper"))}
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
  const { t } = useLocale();
  if (!tokens.length)
    return <span className="filter-summary-label">{summary}</span>;
  return (
    <>
      <span className="filter-summary-label is-filtered">
        {t("Filtered", "Filtrerat")}
      </span>
      {tokens.slice(0, 3).map((token, i) => (
        <span className="tag" key={i}>
          {token}
        </span>
      ))}
      {tokens.length > 3 && <span className="tag">+{tokens.length - 3}</span>}
      <span className="status-pill">{summary}</span>
      <button className="filter-reset-pill" type="button" onClick={reset}>
        {t("Reset", "Återställ")}
      </button>
    </>
  );
}
