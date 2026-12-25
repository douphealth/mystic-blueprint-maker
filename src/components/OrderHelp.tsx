import { useState } from "react";
import { Copy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatIsoDateLocal } from "@/lib/localDate";

const SUPPORT_EMAIL = "info@mysticaldigits.com";

interface OrderHelpProps {
  sessionId: string;
  /** The address known in this browser. The buyer may have paid with another one. */
  email?: string;
  /** When this browser came back from the checkout. */
  since?: Date;
  /** The buyer has waited longer than a confirmation normally takes. */
  late?: boolean;
}

/** Everything a person needs to find the payment in Stripe and unlock it by hand. */
const supportMessage = ({ sessionId, email, since = new Date() }: OrderHelpProps) =>
  [
    "Hello,",
    "",
    "I paid for the Complete Mystical Blueprint and it is still locked.",
    "",
    `Order reference: ${sessionId}`,
    `Date of the checkout: ${formatIsoDateLocal(since)}`,
    `Email I paid with: ${email ?? ""}`,
  ].join("\n");

/**
 * Shown while a payment is unconfirmed. If Stripe's message never arrives, no
 * amount of checking can unlock the order, so the buyer needs something a
 * person can act on: the order reference, which finds the payment in Stripe.
 * The message is on the page as text too, for buyers without a mail program.
 */
const OrderHelp = (props: OrderHelpProps) => {
  const { sessionId, late = false } = props;
  const [copied, setCopied] = useState<"" | "message" | "link" | "no-message" | "no-link">("");
  const link = `${window.location.origin}/payment-success?session_id=${sessionId}`;
  const message = supportMessage(props);
  const mail = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("My Complete Mystical Blueprint is still locked")}&body=${encodeURIComponent(message)}`;

  const copy = async (what: "message" | "link") => {
    try {
      await navigator.clipboard.writeText(what === "link" ? link : `To: ${SUPPORT_EMAIL}\n\n${message}`);
      setCopied(what);
    } catch {
      setCopied(`no-${what}`);
    }
  };

  return (
    <section aria-labelledby="order-help" className="mx-auto mt-8 max-w-md rounded-xl border border-border/60 bg-card/60 p-4 text-left">
      <h2 id="order-help" className="font-display text-lg text-foreground">
        {late ? "This is taking longer than usual" : "Still locked after a few minutes?"}
      </h2>
      <p className="mt-1 font-ui text-sm leading-relaxed text-foreground/85">
        If you paid, write to us. With this message we can find your payment and unlock your report. Please add the email
        address you paid with if it's missing or different.
      </p>
      <p className="mt-3 whitespace-pre-line break-words rounded-lg border border-border/60 bg-background/60 p-3 font-ui text-xs leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
        {`To: ${SUPPORT_EMAIL}\n\n${message}`}
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Button asChild variant="outline" className="h-auto min-h-11 flex-1 whitespace-normal border-primary/40 font-ui text-sm">
          <a href={mail}><Mail className="mr-2 h-4 w-4 flex-shrink-0" />Email us about this order</a>
        </Button>
        <Button type="button" variant="outline" onClick={() => copy("message")} className="h-auto min-h-11 flex-1 whitespace-normal border-primary/40 font-ui text-sm">
          <Copy className="mr-2 h-4 w-4 flex-shrink-0" />Copy the message
        </Button>
      </div>
      <p role="status" className="mt-2 font-ui text-xs leading-relaxed text-foreground/85 empty:hidden">
        {copied === "message" || copied === "link" ? "Copied." : null}
        {copied === "no-message" ? "Copying didn't work here. Please mark the text above and copy it." : null}
        {copied === "no-link" ? <>Your order link: <span className="break-all">{link}</span></> : null}
      </p>
      <p className="mt-2 font-ui text-xs leading-relaxed text-muted-foreground">
        You can also paste it into our{" "}
        <a href="https://mysticaldigits.com/contact-us/" className="inline-block py-1 underline underline-offset-2 hover:text-foreground">contact page</a>.
        To check from another device, use your order link. It opens this order once the payment is confirmed, so keep it to
        yourself.
      </p>
      <button
        type="button"
        onClick={() => copy("link")}
        className="min-h-11 font-ui text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        Copy my order link
      </button>
    </section>
  );
};

export default OrderHelp;
