import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitLifePathLead, type LifePathLeadResult } from "@/lib/lifePathLead";
import { trackEvent } from "@/lib/analytics";
import { formatIsoDateLocal } from "@/lib/localDate";
import { FREE_PAGE_COUNT } from "@/lib/editions";

/** Shown next to the checkbox and stored with the lead, so the consent record says what was agreed to. */
export const CONSENT_TEXT =
  "Email me my free Blueprint guide and a short series of numerology emails, including an offer for the paid Complete Mystical Blueprint. I can unsubscribe at any time.";

interface EmailGateProps {
  userName: string;
  birthDate?: Date | null;
  /**
   * Called at once, with the request still running: the reading is worked out
   * in the browser, so there is nothing to make the visitor wait for.
   */
  onComplete: (email: string, delivery: Promise<LifePathLeadResult>) => void;
}

/** Sits under the six numbers and opens the full reading and the PDF. */
const EmailGate = ({ userName, birthDate, onComplete }: EmailGateProps) => {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!consent) {
      setError("Please tick the box to agree to the emails. They are how we send your guide.");
      return;
    }
    setError("");
    const delivery = submitLifePathLead({
      email: address,
      fullName: userName,
      birthDate: birthDate ? formatIsoDateLocal(birthDate) : undefined,
      consent: { marketing: true, text: CONSENT_TEXT, at: new Date().toISOString() },
    });
    delivery.then((r) => {
      if (r.ok) trackEvent("generate_lead", { lead_source: "blueprint_email_gate" });
    });
    onComplete(address, delivery);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="gate-title"
      className="mx-auto w-full max-w-xl rounded-2xl border border-primary/40 bg-card/80 p-5 shadow-gold md:p-7"
    >
      <h2 id="gate-title" className="mb-2 text-center font-display text-2xl text-gradient-gold">
        Open your full reading
      </h2>
      <p className="mb-5 text-center font-body text-lg leading-relaxed text-foreground/85">
        Free: the complete text for all six numbers, your next 12 months, and a {FREE_PAGE_COUNT}-page PDF workbook made
        from your own chart.
      </p>

      <label htmlFor="gate-email" className="mb-1 block font-ui text-sm font-medium text-foreground">Email address</label>
      <div className="relative">
        <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="gate-email"
          type="email"
          autoComplete="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }}
          className="h-14 border-border bg-background/60 pl-11 font-body text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/40 md:text-lg"
        />
      </div>
      <label className="mt-4 flex cursor-pointer items-start gap-3 text-left font-ui text-sm leading-relaxed text-foreground/80">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => { setConsent(e.target.checked); setError(""); }}
          className="mt-0.5 h-5 w-5 flex-shrink-0 accent-[hsl(var(--gold))]"
          aria-describedby="consent-privacy"
        />
        <span>{CONSENT_TEXT}</span>
      </label>
      <p id="consent-privacy" className="mt-2 font-ui text-xs leading-relaxed text-muted-foreground">
        Your name and birth date are used to calculate your reading and to personalise these emails, which link back to
        it. We don't sell your details. More in our{" "}
        <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2">privacy notice</a>.
      </p>

      {error && <p role="alert" className="mt-3 font-ui text-sm text-red-400">{error}</p>}

      <Button
        type="submit"
        className="mt-4 h-auto min-h-14 w-full whitespace-normal bg-primary py-3 font-display text-base tracking-wide text-primary-foreground shadow-gold hover:bg-gold-light"
      >
        Unlock My Free Blueprint + PDF
        <ArrowRight className="ml-2 h-4 w-4 flex-shrink-0" />
      </Button>
    </form>
  );
};

export default EmailGate;
