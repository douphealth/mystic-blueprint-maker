import { useEffect, useState } from "react";
import { startCheckout, RESTORE_SENT_NOTICE } from "@/lib/premiumApi";
import { isOnline } from "@/hooks/useOnline";

export const OFFLINE_CHECKOUT_NOTICE =
  "You're offline, so the checkout can't open. Nothing was charged. Connect to the internet and press the button again.";

/** Opens the Stripe checkout. Shared by the offer and the page after a cancelled payment. */
export function useCheckout(email?: string) {
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  // Back from Stripe: the browser shows this page as it was left, with the button still on "Processing".
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setLoading(false); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const start = async () => {
    setNotice("");
    // Without this the visitor would leave for the browser's own "no internet" page.
    if (!isOnline()) {
      setNotice(OFFLINE_CHECKOUT_NOTICE);
      return;
    }
    setLoading(true);
    try {
      // startCheckout tries the backend first and falls back to the static
      // Stripe payment link, so the visitor is never shown a raw network error.
      const result = await startCheckout(email);
      if (result.mode === "restore_sent") {
        setNotice(RESTORE_SENT_NOTICE);
        setLoading(false);
        return;
      }
      if (!isOnline()) {
        setNotice(OFFLINE_CHECKOUT_NOTICE);
        setLoading(false);
        return;
      }
      // Same tab. window.open() after an await is not a direct user gesture,
      // so Safari and iOS block it as a popup and the button looks dead.
      // Stripe returns to /payment-success or /payment-canceled on this site.
      window.location.assign(result.url);
    } catch {
      setNotice("The checkout didn't open, and nothing was charged. Please press the button again.");
      setLoading(false);
    }
  };

  return { loading, notice, start };
}
