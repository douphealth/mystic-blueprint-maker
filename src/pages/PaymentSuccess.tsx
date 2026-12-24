import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Sparkles, ShieldCheck, Loader2, ArrowRight, MailQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import PremiumDelivery from "@/components/PremiumDelivery";
import { resolveEntitlement, loadBuyerEmail, pendingSession, type Entitlement } from "@/lib/entitlement";
import { PREMIUM_PAGE_COUNT } from "@/lib/editions";
import { useNoindex } from "@/hooks/useNoindex";
import OrderReceipt from "@/components/OrderReceipt";
import LegalFooter from "@/components/LegalFooter";

/**
 * Where Stripe's success_url lands:
 *   /payment-success?session_id={CHECKOUT_SESSION_ID}
 *
 * Premium unlocks only when the backend confirms that session id, which it can
 * do only because a signature-verified Stripe webhook recorded the paid
 * session. Opening this URL by hand, or with a made-up id, unlocks nothing.
 *
 * The webhook and the redirect race each other, so verifySession() polls for
 * about 12 seconds. If the session is still unconfirmed after that, the buyer
 * gets a "check again" button and the restore-by-email path, never a dead end.
 */
const PaymentSuccess = () => {
  useNoindex();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Without an id in the address, carry on with a checkout this browser is
  // still waiting for (the buyer closed the tab and came back).
  const [remembered] = useState(pendingSession);
  const sessionId = params.get("session_id")?.trim() || remembered || undefined;

  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [attempt, setAttempt] = useState(0);
  const email = loadBuyerEmail();

  useEffect(() => {
    let active = true;
    setEntitlement(null);

    // A short grace period so the status line does not flicker between states
    // on a fast connection.
    const started = Date.now();
    const MIN_VISIBLE_MS = 600;

    resolveEntitlement({ sessionId, email: sessionId ? undefined : email ?? undefined })
      .then(async (result) => {
        const elapsed = Date.now() - started;
        if (elapsed < MIN_VISIBLE_MS) {
          await new Promise((r) => setTimeout(r, MIN_VISIBLE_MS - elapsed));
        }
        if (active) setEntitlement(result);
      })
      .catch(() => {
        // resolveEntitlement is written not to throw. If it does, offer a retry
        // rather than unlocking on no evidence.
        if (active) setEntitlement({ entitled: false, source: "none", pending: !!sessionId, inconclusive: true });
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, attempt]);

  // Still waiting: keep asking quietly while the page is open, every 15 seconds
  // for five minutes, so a late confirmation unlocks it without a click.
  const waiting = entitlement?.pending === true;
  useEffect(() => {
    if (!waiting || !sessionId) return;
    let active = true;
    let asked = 0;
    const timer = setInterval(() => {
      if (++asked >= 20) clearInterval(timer);
      resolveEntitlement({ sessionId, quick: true })
        .then((r) => { if (active && r.entitled) setEntitlement(r); })
        .catch(() => { /* the button is still there */ });
    }, 15_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [waiting, sessionId]);

  if (!entitlement) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <p className="font-display text-lg text-gradient-gold mb-1">Confirming your purchase…</p>
          <p className="font-ui text-xs text-muted-foreground">This takes a moment.</p>
        </div>
      </div>
    );
  }

  const verified = entitlement.entitled && entitlement.source === "server";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <main
        className="w-full max-w-2xl text-center"
      >
        <div
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/20 mb-6"
        >
          {entitlement.entitled ? (
            <CheckCircle className="w-10 h-10 text-primary" />
          ) : (
            <MailQuestion className="w-10 h-10 text-primary" />
          )}
        </div>

        {entitlement.entitled ? (
          <>
            <h1 className="font-display text-3xl text-gradient-gold mb-3">
              {verified ? "Payment received" : "Your Premium Edition"}
            </h1>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              <p className="font-body text-foreground/85">{verified ? "Thank you. Your Premium Edition is unlocked" : "It is already unlocked in this browser"}</p>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>

            {verified ? (
              <p className="font-ui text-xs text-muted-foreground inline-flex items-center gap-1.5 mb-6">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                Purchase verified
                {entitlement.email ? <span className="text-muted-foreground">· {entitlement.email}</span> : null}
              </p>
            ) : (
              <p className="font-ui text-xs text-muted-foreground mb-6">
                Unlocked earlier in this browser
                {entitlement.email ? <span className="text-muted-foreground"> · {entitlement.email}</span> : null}
              </p>
            )}

            <p className="font-ui text-sm text-muted-foreground mb-8 max-w-lg mx-auto">
              Your {PREMIUM_PAGE_COUNT}-page Premium Edition starts downloading automatically. It stays unlocked in
              this browser, so you can download it again from your reading page at any time.
            </p>

            <OrderReceipt receipt={entitlement.receipt} email={entitlement.email} />

            <PremiumDelivery autoDownload />
          </>
        ) : entitlement.pending ? (
          <>
            <h1 className="font-display text-3xl text-gradient-gold mb-3">Still confirming your payment</h1>
            <p className="font-body text-base text-foreground/85 mb-6 max-w-md mx-auto">
              {entitlement.inconclusive
                ? "We couldn't reach our server just now. Your payment is safe — check again in a moment."
                : "Stripe hasn't sent us the confirmation yet. This usually takes a few seconds."}{" "}
              Please don't pay again. This page keeps checking by itself, and this browser remembers your order, so you
              can also come back later.
            </p>
            <Button
              onClick={() => setAttempt((n) => n + 1)}
              className="h-12 px-8 bg-primary text-primary-foreground hover:bg-gold-light shadow-gold font-display tracking-[0.13em] uppercase"
            >
              <Loader2 className="w-4 h-4 mr-2" />
              Check again
            </Button>
            <p className="mt-4 font-ui text-sm text-muted-foreground max-w-md mx-auto">
              Still locked after a few minutes?{" "}
              <a href="https://mysticaldigits.com/contact-us/" className="underline underline-offset-2">Contact us</a>{" "}
              with the email address on your Stripe receipt and we'll sort it out.
            </p>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl text-gradient-gold mb-3">No purchase to confirm here</h1>
            <p className="font-body text-base text-foreground/85 mb-6 max-w-md mx-auto">
              This page confirms a payment when Stripe sends you here after checkout. If you've already paid, restore
              your Premium Edition with the email address you paid with. If something looks wrong, reply to your Stripe
              receipt and we'll sort it out.
            </p>
            <Button
              onClick={() => navigate("/restore")}
              className="h-12 px-8 bg-primary text-primary-foreground hover:bg-gold-light shadow-gold font-display tracking-[0.13em] uppercase"
            >
              <MailQuestion className="w-4 h-4 mr-2" />
              Restore my purchase
            </Button>
          </>
        )}

        <div className="mt-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/#reading")}
            className="font-ui text-xs text-muted-foreground hover:text-foreground tracking-wider"
          >
            Back to my blueprint <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>
      </main>
      <LegalFooter className="w-full max-w-3xl mt-12" />
    </div>
  );
};

export default PaymentSuccess;
