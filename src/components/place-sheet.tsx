import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { useCallback, useRef } from "react";
import { useLocale } from "./mount";
import { Button } from "./ui/button";
import "../styles/place-sheet.css";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAttach: () => void;
  reader: HTMLElement;
  summary: HTMLButtonElement;
};

export function PlaceSheet({
  open,
  onOpenChange,
  onAttach,
  reader,
  summary,
}: Props) {
  const { t } = useLocale();
  const close = useRef<HTMLButtonElement>(null);
  const swiped = useRef(false);

  // Move the existing root for the lifetime of the portal, including its exit.
  // This keeps the reader's disclosures, filters and focus targets intact.
  const attachReader = useCallback(
    (body: HTMLDivElement | null) => {
      if (!body) return;
      const home = reader.parentElement!;
      body.append(reader);
      onAttach();
      return () => {
        home.append(reader);
      };
    },
    [reader, onAttach],
  );

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next, details) => {
        if (details.reason === "swipe") swiped.current = true;
        onOpenChange(next);
      }}
    >
      <Drawer.SwipeArea
        className="place-sheet-grip"
        onPointerDown={() => (swiped.current = false)}
        onTouchEnd={(event) => {
          // A short drag can still synthesize a click at the release point.
          // Don't let it select or clear a map marker just beyond the grip.
          const touch = event.changedTouches[0];
          if (
            event.cancelable &&
            !event.currentTarget.contains(
              document.elementFromPoint(touch.clientX, touch.clientY),
            )
          ) {
            event.preventDefault();
          }
        }}
        onClick={() => {
          if (!swiped.current) onOpenChange(true);
        }}
      />
      <Drawer.VirtualKeyboardProvider>
        <Drawer.Portal className="place-sheet-portal">
          <Drawer.Backdrop
            className="place-sheet-backdrop"
            style={{ pointerEvents: "auto" }}
          />
          <Drawer.Viewport className="place-sheet-viewport">
            <Drawer.Popup
              className="place-sheet"
              aria-labelledby="detailPlaceTitle"
              aria-modal="true"
              initialFocus={close}
              finalFocus={() => {
                // Show on map and Browse places choose their own destination.
                const active = document.activeElement;
                if (
                  active &&
                  active !== document.body &&
                  !active.closest(".place-sheet")
                )
                  return false;
                return summary.closest("[inert]") ? false : summary;
              }}
            >
              <div className="place-sheet-head">
                <Drawer.Close
                  ref={close}
                  render={<Button size="icon" variant="ghost" />}
                  className="place-sheet-close"
                  aria-label={t("Close details", "Stäng detaljer")}
                >
                  <X />
                </Drawer.Close>
              </div>
              <Drawer.Content className="place-sheet-body" ref={attachReader} />
            </Drawer.Popup>
          </Drawer.Viewport>
        </Drawer.Portal>
      </Drawer.VirtualKeyboardProvider>
    </Drawer.Root>
  );
}
