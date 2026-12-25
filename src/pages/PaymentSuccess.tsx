import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle, Sparkles, ShieldCheck, Loader2, ArrowRight, MailQuestion, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import PremiumDelivery from "@/components/PremiumDelivery";
import { loadBuyerEmail, pendingCheckout } from "@/lib/entitlement";
import { PREMIUM_PAGE_COUNT } from "@/lib/editions";
import { useNoindex } from "@/hooks/useNoindex";
import { useOnline } from "@/hooks/useOnline";
import { useOrderCheck } from "@/hooks/useOrderCheck";
import OrderReceipt from "@/components/OrderReceipt";
import OrderHelp from "@/components/OrderHelp";
import LegalFooter from "@/components/LegalFooter";

const clock = (at: Date) => at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

/**
 * Where Stripe's success_url lands:
 *   /payment-success?session_id={CHECKOUT_SESSION_ID}
 *
 * Premium unlocks only when the backend confirms that session id, which it can
 * do only because a signature-verified Stripe webhook recorded the paid
 * session. Opening this URL by hand, or with a made-up id, unlocks nothing.
 *
 * The webhook and the redirect race each other, so the first check asks for
 * about 12 seconds. If the session is still unconfirmed after that, the page
 * says so, keeps asking by itself (see useOrderCheck), and gives the buyer the
 * exact message to send if Stripe's confirmation never arrives.
 */
const PaymentSuccess = () => {
  useNoindex();
  const navigate = useNavigate();
  const online = useOnline();
  const [params] = useSearchParams();
  // Without an id in the address, carry on with a checkout this browser is
  // still waiting for (the buyer closed the tab and came back).
  const [remembered] = useState(pendingCheckout);
  const sessionId = params.get("session_id")?.trim() || remembered?.id || undefined;
  const [since] = useState(() => (remembered && remembered.id === sessionId ? remembered.since : new Date()));

  const email = loadBuyerEmail() ?? undefined;
  const { entitlement, lastChecked, checking, answer, paused, late, checkNow } = useOrderCheck(sessionId, email);

  if (!entitlement) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <main role="status" className="max-w-md text-center">
          <Loader2 aria-hidden="true" className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
          <h1 className="font-display text-lg text-gradient-gold mb-1">Confirming your purchase…</h1>
          <p className="font-ui text-sm text-muted-foreground">This usually takes a few seconds. Please keep this page open.</p>
        </main>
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
              {verified ? "Payment received" : "Your Complete Mystical Blueprint"}
            </h1>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 flex-shrink-0 text-primary" />
              <p className="font-body text-foreground/85">{verified ? "Thank you. Your Complete Mystical Blueprint is unlocked" : "It is already unlocked in this browser"}</p>
              <Sparkles className="w-4 h-4 flex-shrink-0 text-primary" />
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
              Your {PREMIUM_PAGE_COUNT}-page PDF starts downloading automatically. It stays unlocked in this browser, so
              you can download it again from your reading page at any time.
            </p>

            <OrderReceipt receipt={entitlement.receipt} email={entitlement.email} />

            <PremiumDelivery autoDownload />
          </>
        ) : entitlement.pending ? (
          <>
            <h1 className="font-display text-3xl text-gradient-gold mb-3">
              {online ? "Still confirming your payment" : "You're offline"}
            </h1>
            <p className="font-body text-lg text-foreground/90 mb-3 max-w-md mx-auto">
              {!online
                ? "We can't check your payment without a connection. This page checks by itself as soon as you're back online."
                : entitlement.inconclusive
                ? "We couldn't reach our server just now, so your payment isn't confirmed yet."
                : "Stripe hasn't confirmed this payment to us yet. That usually takes a few seconds, but it can take longer."}
            </p>
            <p className="font-body text-lg text-foreground/90 mb-6 max-w-md mx-auto">
              <strong>If you have paid, please don't pay again.</strong> Your report opens here once the payment is
              confirmed. This browser remembers your order for 30 days, so you can close this page and come back.
            </p>
            <Button
              onClick={checkNow}
              disabled={checking}
              className="h-12 px-8 bg-primary text-primary-foreground hover:bg-gold-light shadow-gold font-display tracking-[0.13em] uppercase"
            >
              <RefreshCw aria-hidden="true" className={`w-4 h-4 mr-2 ${checking ? "animate-spin" : ""}`} />
              {checking ? "Checking…" : "Check again"}
            </Button>
            <p role="status" className="mt-3 font-ui text-sm text-foreground/90 empty:hidden">{answer}</p>
            {online && (
              <p className="mt-2 font-ui text-xs text-muted-foreground max-w-md mx-auto">
                {lastChecked ? `Last checked at ${clock(lastChecked)}. ` : ""}
                {paused
                  ? "This page has stopped checking by itself. Press the button, or come back later."
                  : "This page keeps checking by itself while it's open."}
              </p>
            )}
            {sessionId && <OrderHelp sessionId={sessionId} email={email} since={since} late={late} />}
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl text-gradient-gold mb-3">No purchase to confirm here</h1>
            <p className="font-body text-lg text-foreground/90 mb-6 max-w-md mx-auto">
              This page confirms a payment when Stripe sends you here after checkout. If you've already paid, please don't
              pay again: restore your Complete Mystical Blueprint with the email address you paid with. If something looks
              wrong, reply to your Stripe receipt and we'll sort it out.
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
            className="min-h-11 font-ui text-xs text-muted-foreground hover:text-foreground tracking-wider"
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
