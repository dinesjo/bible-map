import { animate } from "motion/mini";
import { useLayoutEffect, useRef, type ReactNode } from "react";

// Remount with a different key to animate a new view. Editing inputs and
// growing lists in the same view should never restart the transition.
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const entry = animate(
      node,
      { opacity: [0.65, 1], transform: ["translateY(4px)", "none"] },
      { duration: 0.16, ease: "easeOut" },
    );
    return () => entry.cancel();
  }, []);
  return <div ref={ref}>{children}</div>;
}
