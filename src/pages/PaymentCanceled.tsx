import { useState } from "react";
import { Loader2, Undo2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import LegalFooter from "@/components/LegalFooter";
import PendingPurchaseNotice from "@/components/PendingPurchaseNotice";
import { useCheckout } from "@/hooks/useCheckout";
import { useNoindex } from "@/hooks/useNoindex";
import { isPremiumUnlocked, loadBuyerEmail, loadProfile, pendingSession } from "@/lib/entitlement";

/**
 * Where Stripe sends a buyer who leaves the checkout without paying.
 *
 * Says what happened to the money first, then the two things a visitor may
 * want: the reading, or another go at the checkout. The checkout is not
 * offered to somebody who already owns the PDF, or whose earlier payment is
 * still being confirmed: that would invite a second payment.
 */
const PaymentCanceled = () => {
  useNoindex();
  const navigate = useNavigate();
  const [owned] = useState(isPremiumUnlocked);
  const [waiting] = useState(() => pendingSession() !== null);
  const [hasReading] = useState(() => loadProfile() !== null);
  const { loading, notice, start } = useCheckout(loadBuyerEmail() ?? undefined);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <main className="w-full max-w-md text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-muted/20 border border-border/30 mb-6">
          <Undo2 aria-hidden="true" className="w-10 h-10 text-muted-foreground" />
        </div>

        <h1 className="font-display text-2xl text-foreground mb-3">You left the checkout</h1>
        <p className="font-body text-lg text-foreground/85 mb-6">
          You left before paying, so this checkout didn't charge you.{" "}
          {owned
            ? "The Complete Mystical Blueprint is already unlocked in this browser. You can download it from your reading."
            : waiting
            ? "Your free reading is still here."
            : "Your free reading is still here, and you can buy the Complete Mystical Blueprint whenever you like."}
        </p>

        {waiting && <PendingPurchaseNotice />}

        <div className="flex flex-col gap-3">
          <Button
            onClick={() => navigate("/#reading")}
            className="h-auto min-h-12 w-full whitespace-normal px-6 font-display tracking-[0.08em] uppercase bg-primary text-primary-foreground hover:bg-gold-light shadow-gold"
          >
            {hasReading ? "Back to my reading" : "Open the free reading"}
          </Button>
          {!owned && !waiting && (
            <Button
              variant="outline"
              onClick={start}
              disabled={loading}
              className="h-auto min-h-12 w-full whitespace-normal border-primary/40 px-6 font-ui text-sm"
            >
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Opening the checkout…</> : "Go back to the checkout"}
            </Button>
          )}
        </div>

        <p role="status" className="mt-4 font-ui text-sm leading-relaxed text-foreground/90 empty:hidden">{notice}</p>

        {!owned && <p className="mt-6 font-ui text-sm leading-relaxed text-muted-foreground">
          Did you get a Stripe receipt, or does your bank show a payment? Then please don't pay again.{" "}
          <a href="/restore" className="tap inline-block py-1 underline underline-offset-4 hover:text-foreground">Restore your purchase</a>{" "}
          or{" "}
          <a href="https://mysticaldigits.com/contact-us/" className="tap inline-block py-1 underline underline-offset-4 hover:text-foreground">contact us</a>.
        </p>}
      </main>
      <LegalFooter className="w-full max-w-3xl mt-12" />
    </div>
  );
};

export default PaymentCanceled;
