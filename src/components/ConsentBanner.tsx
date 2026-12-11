import { useEffect, useState } from "react";
import { CONSENT_RESET_EVENT, getConsent, initAnalytics, setConsent } from "@/lib/analytics";

/**
 * One question, asked once: may we use Google Analytics? Until the visitor
 * answers yes, no analytics script loads. "No thanks" is as easy as "Allow".
 */
const ConsentBanner = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    initAnalytics();
    setOpen(getConsent() === null);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_RESET_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_RESET_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Analytics choice"
      className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-2 border-t border-primary/25 bg-card/95 px-3 py-1.5 font-ui text-[11px] text-muted-foreground shadow-lg backdrop-blur sm:justify-center sm:gap-3 sm:text-xs"
    >
      <p className="min-w-0 flex-1 truncate sm:flex-none">
        <span className="sm:hidden">Count visits with analytics?</span>
        <span className="hidden sm:inline">
          May we count visits with Google Analytics? No ads; your name, birth date and email are never sent.
        </span>{" "}
        <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-4">
          Privacy
        </a>
      </p>
      <button
        type="button"
        onClick={() => choose("denied")}
        className="min-h-[32px] shrink-0 rounded-full border border-border px-3 text-foreground hover:bg-muted/40"
      >
        No thanks
      </button>
      <button
        type="button"
        aria-label="Allow analytics"
        onClick={() => choose("granted")}
        className="min-h-[32px] shrink-0 rounded-full border border-border px-3 text-foreground hover:bg-muted/40"
      >
        Allow
      </button>
    </div>
  );
};

export default ConsentBanner;
