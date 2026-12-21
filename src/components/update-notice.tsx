import { useEffect, useState } from "react";
import { useLocale } from "./mount";
import { Button } from "./ui/button";
import "../styles/update-notice.css";

// Only built pages carry a version. The first request can already be for
// a newer deployment, so never use its response as the running version.
const running = document.querySelector<HTMLMetaElement>(
  'meta[name="bible-map-version"]',
)?.content;
const intervalMs = 5 * 60_000;
let pending: Promise<string | null> | undefined;

async function fetchVersion() {
  try {
    const response = await fetch("/version.json", {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const { version } = await response.json();
    return typeof version === "string" && /^[a-f0-9]{64}$/.test(version)
      ? version
      : null;
  } catch {
    return null;
  }
}

function latestVersion() {
  pending ??= fetchVersion().finally(() => {
    pending = undefined;
  });
  return pending;
}

export function UpdateNotice({ onReload }: { onReload: () => void }) {
  const { t } = useLocale();
  const [available, setAvailable] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!running) return;
    async function check() {
      if (document.visibilityState !== "visible" || !navigator.onLine) return;
      const version = await latestVersion();
      if (version) {
        setFailed(false);
        setAvailable(version === running ? null : version);
      }
    }
    function onShow(event: PageTransitionEvent) {
      if (event.persisted) void check();
    }
    const timer = window.setInterval(check, intervalMs);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", onShow);
    window.addEventListener("online", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", onShow);
      window.removeEventListener("online", check);
    };
  }, []);

  if (!available || available === dismissed) return null;

  async function apply() {
    // The prompt may have been open for hours. Don't discard a working
    // atlas if the connection has gone away or the release was rolled back.
    setBusy(true);
    const version = navigator.onLine ? await latestVersion() : null;
    setBusy(false);
    setFailed(!version);
    if (version === running) setAvailable(null);
    else if (version) onReload();
  }

  return (
    <div className="update-notice">
      <strong>
        {failed
          ? t(
              "Check your connection and try again.",
              "Kontrollera anslutningen och försök igen.",
            )
          : t("New version available", "En ny version finns")}
      </strong>
      <Button size="compact" disabled={busy} onClick={apply}>
        {t("Update", "Uppdatera")}
      </Button>
      <Button
        size="compact"
        variant="ghost"
        disabled={busy}
        onClick={() => {
          setDismissed(available);
          setFailed(false);
        }}
      >
        {t("Later", "Senare")}
      </Button>
    </div>
  );
}
