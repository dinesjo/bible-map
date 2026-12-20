import { useLocale } from "./mount";
import {
  Search,
  Share2,
  Info,
  SlidersHorizontal,
  ChevronDown,
  X,
  Route,
  Check,
} from "lucide-react";
import openAtlas from "../assets/open-atlas.svg";
import { Button } from "./ui/button";

export function Toolbar({
  onLanguage,
}: {
  onLanguage: (language: string) => void;
}) {
  const { t, language } = useLocale();
  return (
    <>
      <a className="skip-link" href="#mapStage">
        {t("Skip to map", "Hoppa till kartan")}
      </a>
      <a
        className="brand-block"
        href={language === "sv" ? "/?lang=sv" : "/?lang=en"}
      >
        <img className="brand-mark" src={openAtlas} alt="" />
        <h1 className="brand-name">{t("Bible Map", "Bibelkartan")}</h1>
      </a>
      <form
        className="search-shell"
        id="searchForm"
        role="search"
        aria-label={t("Atlas search", "Sök i atlasen")}
      >
        <Search size={22} />
        <label className="sr-only" htmlFor="searchInput">
          {t(
            "Search places or Bible references",
            "Sök plats eller bibelställe",
          )}
        </label>
        <input
          id="searchInput"
          type="search"
          placeholder={t(
            "Search places or Bible references",
            "Sök plats eller bibelställe",
          )}
          enterKeyHint="search"
          maxLength={160}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-keyshortcuts="/"
        />
        <kbd aria-hidden="true">/</kbd>
        <Button
          id="searchClear"
          variant="ghost"
          size="icon"
          aria-label={t("Clear search", "Rensa sökning")}
          hidden
        >
          <X />
        </Button>
      </form>
      <div className="route-picker" id="routePicker">
        <Button
          variant="ghost"
          id="routePickerButton"
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls="routeMenu"
        >
          <Route />
          <span>{t("Guides", "Guider")}</span>
          <ChevronDown className="route-picker-icon" />
        </Button>
        <div
          className="route-menu"
          id="routeMenu"
          role="dialog"
          aria-modal="false"
          aria-labelledby="routeMenuTitle"
          hidden
        />
      </div>
      <nav className="atlas-actions" aria-label={t("Map tools", "Kartverktyg")}>
        <Button
          variant="ghost"
          id="filterToggle"
          aria-expanded="false"
          aria-controls="filterPanel"
          aria-label={t("Filters", "Filter")}
        >
          <SlidersHorizontal />
          <span>{t("Filters", "Filter")}</span>
          <strong id="activeFilterCount" hidden>
            0
          </strong>
        </Button>
        <span className="toolbar-divider" />
        <Button
          variant="ghost"
          id="shareButton"
          aria-label={t(
            "Share this map: copy link",
            "Dela kartan genom att kopiera länken",
          )}
          title={t("Copy link to this map", "Kopiera länken till kartan")}
        >
          <Share2 />
          <Check />
          <span id="shareButtonText">{t("Share", "Dela")}</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          id="aboutToggle"
          aria-label={t("About this atlas", "Om atlasen")}
          title={t("About this atlas", "Om atlasen")}
          aria-expanded="false"
          aria-controls="aboutPanel"
        >
          <Info />
        </Button>
        <label className="language-picker">
          <span aria-hidden="true">{language.toUpperCase()}</span>
          <ChevronDown aria-hidden="true" size={14} />
          <select
            aria-label={t("Language", "Språk")}
            value={language}
            onChange={(event) => onLanguage(event.target.value)}
          >
            <option lang="sv" value="sv">
              Svenska
            </option>
            <option lang="en" value="en">
              English
            </option>
          </select>
        </label>
        <span id="shareStatus" role="status" aria-live="polite" />
      </nav>
    </>
  );
}

type JourneyOption = {
  kind?: "journey" | "collection";
  language?: string;
  id: string;
  title: string;
  subtitle: string;
};
export function JourneyMenu({
  options,
  selected,
  close,
}: {
  options: JourneyOption[];
  selected: string;
  close: () => void;
}) {
  const { t } = useLocale();
  return (
    <>
      <div className="route-menu-head drawer-head">
        <h2 id="routeMenuTitle">
          {t("Journeys and themes", "Resor och teman")}
        </h2>
        <Button
          size="icon"
          variant="ghost"
          aria-label={t("Close guides", "Stäng guider")}
          id="routeMenuClose"
          onClick={close}
        >
          <X />
        </Button>
      </div>
      <div
        className="route-menu-options"
        role="listbox"
        aria-label={t("Guides", "Guider")}
      >
        {options.map((option) => (
          <button
            key={option.id}
            lang={option.language}
            className="route-option"
            type="button"
            role="option"
            aria-selected={option.id === selected}
            data-route-option={option.id}
            tabIndex={option.id === selected ? 0 : -1}
          >
            <span className="route-option-title">
              {option.title}
              {option.id === selected && <Check size={18} />}
            </span>
            <span className="route-option-subtitle">
              {option.kind === "collection" && (
                <strong>{t("Theme", "Tema")} · </strong>
              )}
              {option.subtitle}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}
