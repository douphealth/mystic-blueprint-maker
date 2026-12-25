import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PremiumPdfButton from "@/components/PremiumPdfButton";
import BirthDateFields from "@/components/BirthDateFields";
import { cleanHandoffDob } from "@/lib/handoff";
import { calculateFullProfile, nameProblem, nameUnreadable, type NumerologyProfile } from "@/lib/numerology";
import { loadProfileAsDate, saveProfile } from "@/lib/entitlement";
import { formatIsoDateLocal, parseIsoDateLocal } from "@/lib/localDate";

/**
 * Hands over the paid artifact.
 *
 * Extracted from PaymentSuccess because there are now two ways to arrive at
 * "this person is entitled": the Stripe redirect, and restoring a purchase by
 * email on a new device. Both need the same thing — a name and a birth date to
 * generate from — so both use this component.
 *
 * The profile normally comes from localStorage, written when the visitor first
 * completed the intake. When it is missing (different browser, cleared storage,
 * private mode) we ask for the two inputs rather than leaving a paying customer
 * with nothing. Those two fields are all the generator needs; nothing about the
 * purchase depends on them.
 */
interface PremiumDeliveryProps {
  /** Start the download on mount instead of waiting for a click. */
  autoDownload?: boolean;
}

const PremiumDelivery = ({ autoDownload = true }: PremiumDeliveryProps) => {
  const [error, setError] = useState("");
  const [manual, setManual] = useState<{ profile: NumerologyProfile; name: string; dob: Date } | null>(null);

  const saved = useMemo(() => loadProfileAsDate(), []);
  // Older visits and email links could save a name in Greek or Cyrillic, or a
  // future date. Those make a PDF full of zeros, so ask again instead.
  const badName = saved !== null && nameUnreadable(saved.name);
  const badDate = saved !== null && saved.dob.getTime() > Date.now();
  const stored = badName || badDate ? null : saved;
  const [name, setName] = useState(() => (saved && !badName ? saved.name : ""));
  const [dob, setDob] = useState(() => (saved && !badDate ? formatIsoDateLocal(saved.dob) : ""));
  // Start on the form when storage has no profile, so the download button never
  // flashes before it is replaced.
  const [needsDetails, setNeedsDetails] = useState(() => stored === null);

  const ready = stored
    ? { profile: calculateFullProfile(stored.name, stored.dob), name: stored.name, dob: stored.dob }
    : manual;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Same checks as the free form. Without them a name in Greek or Cyrillic, or
    // a date in the future, produced a paid PDF with zeros instead of numbers.
    const trimmed = name.trim().replace(/\s+/g, " ");
    const problem = nameProblem(trimmed);
    if (problem) {
      setError(problem);
      return;
    }
    // Local midnight: new Date("YYYY-MM-DD") is UTC and lands on the previous
    // day for anyone west of UTC.
    const parsed = cleanHandoffDob(dob) ? parseIsoDateLocal(dob) : null;
    if (!parsed) {
      setError("Please enter a real birth date: month, day and a four-digit year from 1900 on.");
      return;
    }
    setError("");
    // Replace the unusable details, so the reading page works from now on too.
    if (saved) saveProfile(trimmed, parsed);
    setManual({ profile: calculateFullProfile(trimmed, parsed), name: trimmed, dob: parsed });
    setNeedsDetails(false);
  };

  if (ready) {
    return <PremiumPdfButton profile={ready.profile} name={ready.name} birthDate={ready.dob} autoDownload={autoDownload} />;
  }

  if (!needsDetails) return null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="max-w-md mx-auto text-left rounded-2xl border border-border/50 bg-card/60 p-6 mb-8"
    >
      <div className="flex items-start gap-3 mb-4">
        <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <p className="font-body text-base text-foreground/85">
          {badName
            ? "Your purchase is safe. The name saved here isn't in Latin letters (A-Z), so its numbers can't be calculated. Write it the way your passport spells it and your Complete Mystical Blueprint will be made right away."
            : badDate
            ? "Your purchase is safe. The birth date saved here is in the future. Correct it and your Complete Mystical Blueprint will be made right away."
            : "We need the name and birth date your reading was built from — this browser doesn't have them saved. Enter them exactly as before and your Complete Mystical Blueprint will be made right away."}
        </p>
      </div>

      <label htmlFor="delivery-name" className="font-ui text-xs tracking-wider text-muted-foreground uppercase">Full birth name</label>
      <Input
        id="delivery-name"
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="As it appears on your birth certificate"
        className="bg-card/60 border-border/60 text-foreground font-body mt-1.5 mb-4 h-12"
      />

      <fieldset className="mb-4">
        <legend className="mb-1 font-ui text-xs tracking-wider text-muted-foreground uppercase">Date of birth</legend>
        <BirthDateFields id="delivery" value={dob} onChange={setDob} />
      </fieldset>

      {error && <p role="alert" className="text-red-400 text-sm font-ui mb-3">{error}</p>}

      <Button
        type="submit"
        className="w-full h-auto min-h-12 whitespace-normal px-3 bg-primary text-primary-foreground hover:bg-gold-light shadow-gold font-display tracking-[0.06em] sm:tracking-[0.13em] uppercase"
      >
        Make my Complete Mystical Blueprint <ArrowRight className="w-4 h-4 ml-2" />
      </Button>
    </form>
  );
};

export default PremiumDelivery;
