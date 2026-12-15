import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import type { ComponentType } from "react";

// The atlas controller moves entire hosts between desktop and mobile layouts.
// Keep each root attached to its host so focus and event handlers move with it.
// History restoration and camera padding read the committed layout synchronously.
export function mount<Props extends object>(
  selector: string,
  Component: ComponentType<Props>,
) {
  const host = document.querySelector(selector);
  if (!host) throw new Error("Missing UI host " + selector);
  const root = createRoot(host);
  return (props: Props | null) =>
    flushSync(() =>
      root.render(props === null ? null : <Component {...props} />),
    );
}
