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

export function Toolbar() {
  return (
    <>
      <a className="skip-link" href="#mapStage">
        Skip to map
      </a>
      <a className="brand-block" href="/">
        <img className="brand-mark" src={openAtlas} alt="" />
        <h1 className="brand-name">Bible Map</h1>
      </a>
      <form
        className="search-shell"
        id="searchForm"
        role="search"
        aria-label="Atlas search"
      >
        <Search size={22} />
        <label className="sr-only" htmlFor="searchInput">
          Search places or Bible references
        </label>
        <input
          id="searchInput"
          type="search"
          placeholder="Search places or Bible references"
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
          aria-label="Clear search"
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
          <span>Journeys</span>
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
      <nav className="atlas-actions" aria-label="Map tools">
        <Button
          variant="ghost"
          id="filterToggle"
          aria-expanded="false"
          aria-controls="filterPanel"
          aria-label="Filters"
        >
          <SlidersHorizontal />
          <span>Filters</span>
          <strong id="activeFilterCount" hidden>
            0
          </strong>
        </Button>
        <span className="toolbar-divider" />
        <Button
          variant="ghost"
          id="shareButton"
          aria-label="Share this map: copy link"
          title="Copy link to this map"
        >
          <Share2 />
          <Check />
          <span id="shareButtonText">Share</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          id="aboutToggle"
          aria-label="About this atlas"
          title="About this atlas"
          aria-expanded="false"
          aria-controls="aboutPanel"
        >
          <Info />
        </Button>
        <span id="shareStatus" role="status" aria-live="polite" />
      </nav>
    </>
  );
}

type JourneyOption = { id: string; title: string; subtitle: string };
export function JourneyMenu({
  options,
  selected,
  close,
}: {
  options: JourneyOption[];
  selected: string;
  close: () => void;
}) {
  return (
    <>
      <div className="route-menu-head drawer-head">
        <h2 id="routeMenuTitle">Choose a journey</h2>
        <Button
          size="icon"
          variant="ghost"
          aria-label="Close journey guides"
          id="routeMenuClose"
          onClick={close}
        >
          <X />
        </Button>
      </div>
      <div
        className="route-menu-options"
        role="listbox"
        aria-label="Journey guides"
      >
        {options.map((option) => (
          <button
            key={option.id}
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
            <span className="route-option-subtitle">{option.subtitle}</span>
          </button>
        ))}
      </div>
    </>
  );
}
