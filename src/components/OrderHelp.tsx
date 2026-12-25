import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

const SUPPORT_EMAIL = "info@mysticaldigits.com";

/**
 * Shown while a payment is unconfirmed. If Stripe's message never arrives, no
 * amount of checking can unlock the order, so the buyer needs something a
 * person can act on: the order reference, which finds the payment in Stripe.
 */
const OrderHelp = ({ sessionId }: { sessionId: string }) => {
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const link = `${window.location.origin}/payment-success?session_id=${sessionId}`;
  const mail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("My Premium Edition is still locked")}&body=${encodeURIComponent(
    `Hello,\n\nI paid for the Premium Edition and it is still locked.\n\nOrder reference: ${sessionId}\n\nThe email I paid with: `,
  )}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };

  return (
    <section aria-labelledby="order-help" className="mx-auto mt-8 max-w-md rounded-xl border border-border/60 bg-card/60 p-4 text-left">
      <h2 id="order-help" className="font-display text-lg text-foreground">Still locked after a few minutes?</h2>
      <p className="mt-1 font-ui text-sm leading-relaxed text-foreground/85">
        If you paid, your order is not lost. Write to us with your order reference and we can find it and unlock your report.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button asChild variant="outline" className="h-auto min-h-11 flex-1 whitespace-normal border-primary/40 font-ui text-sm">
          <a href={mail}><Mail className="mr-2 h-4 w-4 flex-shrink-0" />Email us about this order</a>
        </Button>
        <Button type="button" variant="outline" onClick={copy} className="h-auto min-h-11 flex-1 whitespace-normal border-primary/40 font-ui text-sm">
          <Copy className="mr-2 h-4 w-4 flex-shrink-0" />Copy my order link
        </Button>
      </div>
      <p role="status" className="mt-2 font-ui text-xs leading-relaxed text-muted-foreground">
        {copied === "yes" ? "Copied. " : ""}
        {copied === "no" ? <>Your order link: <span className="break-all text-foreground/85">{link}</span> </> : null}
        Once the payment is confirmed, the link opens this order on any device, so keep it to yourself. You can also use our{" "}
        <a href="https://mysticaldigits.com/contact-us/" className="underline underline-offset-2">contact page</a>.
      </p>
    </section>
  );
};

export default OrderHelp;
