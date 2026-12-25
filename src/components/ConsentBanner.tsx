import { useEffect, useRef, useState } from "react";
import { CONSENT_RESET_EVENT, getConsent, initAnalytics, setConsent } from "@/lib/analytics";

/**
 * One question, asked once: may we use Google Analytics? Until the visitor
 * answers yes, no analytics script loads. Both answers are one tap, look the
 * same and are named as on the privacy page.
 */
const ConsentBanner = () => {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initAnalytics();
    setOpen(getConsent() === null);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_RESET_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_RESET_EVENT, reopen);
  }, []);

  // Room at the end of the page, so the bar never covers the last links.
  useEffect(() => {
    if (!open) return;
    const makeRoom = () => { document.body.style.paddingBottom = `${bar.current?.offsetHeight ?? 0}px`; };
    makeRoom();
    window.addEventListener("resize", makeRoom);
    return () => {
      window.removeEventListener("resize", makeRoom);
      document.body.style.paddingBottom = "";
    };
  }, [open]);

  if (!open) return null;

  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };

  const answer = "min-h-11 flex-1 rounded-full border border-border px-4 text-sm text-foreground hover:bg-muted/40 sm:flex-none";

  return (
    <div
      ref={bar}
      role="dialog"
      aria-live="polite"
      aria-label="Analytics choice"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-primary/25 bg-card/95 px-4 py-2 font-ui text-foreground/85 shadow-lg backdrop-blur sm:flex sm:items-center sm:justify-center sm:gap-4"
    >
      <p className="text-xs leading-relaxed">
        May Google Analytics count your visit? It sets cookies. We never send it your name, birth date or email.{" "}
        <a href="/privacy" target="_blank" rel="noopener" className="tap inline-block py-1 underline underline-offset-4">
          Privacy
        </a>
      </p>
      <div className="mt-1 flex shrink-0 gap-2 sm:mt-0">
        <button type="button" onClick={() => choose("denied")} className={answer}>
          No thanks
        </button>
        <button type="button" onClick={() => choose("granted")} className={answer}>
          Allow analytics
        </button>
      </div>
    </div>
  );
};

export default ConsentBanner;
