import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { createContext, useContext, type ComponentType } from "react";
import { localeFor } from "../locales/locale.js";

const Locale = createContext(localeFor("en"));
export function useLocale() {
  return useContext(Locale);
}

// The atlas controller moves entire hosts between desktop and mobile layouts.
// Keep each root attached to its host so focus and event handlers move with it.
// History restoration and camera padding read the committed layout synchronously.
export function mount<Props extends object>(
  selector: string,
  Component: ComponentType<Props>,
  getLocale: () => ReturnType<typeof localeFor>,
) {
  const host = document.querySelector(selector);
  if (!host) throw new Error("Missing UI host " + selector);
  const root = createRoot(host);
  return (props: Props | null) =>
    flushSync(() =>
      root.render(
        props === null ? null : (
          <Locale.Provider value={getLocale()}>
            <Component {...props} />
          </Locale.Provider>
        ),
      ),
    );
}
