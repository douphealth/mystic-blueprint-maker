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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-2xl border border-primary/25 bg-card/95 p-4 shadow-lg backdrop-blur font-ui text-xs text-muted-foreground sm:inset-x-6"
    >
      <p className="leading-relaxed mb-3">
        May we use Google Analytics to count visits and sign-ups, so we can improve the Blueprint? No ads and no
        selling of data. Your name, birth date and email are never sent to it.{" "}
        <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-4">
          Privacy
        </a>
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="min-h-[40px] rounded-full border border-border px-4 text-foreground hover:bg-muted/40"
        >
          No thanks
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="min-h-[40px] rounded-full border border-border px-4 text-foreground hover:bg-muted/40"
        >
          Allow analytics
        </button>
      </div>
    </div>
  );
};

export default ConsentBanner;
