import { useEffect, useRef, useState } from "react";
import { CheckCircle, Loader2, Pencil } from "lucide-react";
import CoreInsights from "@/components/CoreInsights";
import EmailGate from "@/components/EmailGate";
import EnergyProfile from "@/components/EnergyProfile";
import FreePdfButton from "@/components/FreePdfButton";
import LegalFooter from "@/components/LegalFooter";
import MonthlyForecast from "@/components/MonthlyForecast";
import NumerologySection from "@/components/NumerologySection";
import PremiumDelivery from "@/components/PremiumDelivery";
import PremiumPaywall from "@/components/PremiumPaywall";
import PremiumPdfButton from "@/components/PremiumPdfButton";
import { getInterpretationSafe, birthdayInterpretations } from "@/lib/interpretations";
import type { LifePathLeadResult } from "@/lib/lifePathLead";
import { calculateFullProfile, getCategoryColor, getNumberCategory, nameUnreadable } from "@/lib/numerology";
import { PREMIUM_PAGE_LABEL } from "@/lib/editions";

interface ReadingProps {
  name: string;
  dob: Date;
  /** The visitor has given an email (or came from one): show everything. */
  unlocked: boolean;
  premiumUnlocked: boolean;
  email: string;
  autoDownload: boolean;
  /** Set right after the email step, while the guide is being sent. */
  delivery: Promise<LifePathLeadResult> | null;
  onEmail: (email: string, delivery: Promise<LifePathLeadResult>) => void;
  onPremiumUnlocked: () => void;
  onEdit: () => void;
}

const Reading = ({
  name, dob, unlocked, premiumUnlocked, email, autoDownload, delivery, onEmail, onPremiumUnlocked, onEdit,
}: ReadingProps) => {
  const profile = calculateFullProfile(name, dob);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // The paid edition can be looked at and bought without the email step.
  const [offerOpen, setOfferOpen] = useState(false);
  const toOffer = () => document.getElementById("offer")?.scrollIntoView({ block: "start" });
  useEffect(() => { if (offerOpen) toOffer(); }, [offerOpen]);

  // A new screen in the same page: start at the top and tell screen readers.
  useEffect(() => {
    window.scrollTo?.(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const birthday = birthdayInterpretations[profile.birthDay];
  const numbers = [
    { id: "life-path", label: "Life Path", number: profile.lifePath, text: getInterpretationSafe("lifePath", profile.lifePath) },
    { id: "destiny", label: "Destiny", number: profile.expression, text: getInterpretationSafe("expression", profile.expression) },
    { id: "soul-urge", label: "Soul Urge", number: profile.soulUrge, text: getInterpretationSafe("soulUrge", profile.soulUrge) },
    { id: "personality", label: "Personality", number: profile.personality, text: getInterpretationSafe("personality", profile.personality) },
    {
      id: "birthday", label: "Birthday", number: profile.birthday,
      text: {
        title: `Birthday Number ${profile.birthday}`,
        keywords: ["Natural gift", "Special talent"],
        shortDesc: birthday.split(".")[0] + ".",
        fullText: birthday.split(".").slice(1).join(".").trim() || birthday,
      },
    },
    { id: "personal-year", label: `Personal Year ${profile.year}`, number: profile.personalYear, text: getInterpretationSafe("personalYear", profile.personalYear) },
  ];

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el instanceof HTMLDetailsElement) el.open = true;
    el?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="min-h-screen bg-background starfield">
      <main className="fade-in relative z-10 mx-auto max-w-3xl px-4 py-8 md:py-12">
        <header className="mb-6 text-center">
          <p className="font-ui text-sm text-muted-foreground">Numerology Blueprint for</p>
          <h1 ref={headingRef} tabIndex={-1} className="break-words font-display text-3xl leading-tight text-gradient-gold outline-none md:text-5xl">
            {name}
          </h1>
          <button
            type="button"
            onClick={onEdit}
            className="mt-2 inline-flex min-h-[44px] items-center gap-2 font-ui text-sm text-foreground/80 underline-offset-4 hover:underline"
          >
            Born {dob.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
            <span className="inline-flex items-center gap-1 text-primary"><Pencil className="h-3.5 w-3.5" /> Change</span>
          </button>
        </header>

        <nav aria-label="Your six numbers" className="mb-6 grid grid-cols-3 gap-2 md:grid-cols-6">
          {numbers.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => jumpTo(n.id)}
              className="rounded-xl border border-border bg-card-gradient px-1 py-3 text-center hover:border-primary/60"
            >
              <span className="block font-display text-3xl font-bold" style={{ color: getCategoryColor(getNumberCategory(n.number)) }}>
                {n.number || "–"}
              </span>
              <span className="mt-1 block font-ui text-xs leading-tight text-foreground/80">{n.label}</span>
            </button>
          ))}
        </nav>

        {unlocked && delivery && <DeliveryNotice email={email} delivery={delivery} />}

        {unlocked && <FreePdfButton profile={profile} name={name} autoDownload={autoDownload} />}
        {unlocked && !premiumUnlocked && (
          <p className="-mt-3 mb-6 text-center font-ui text-sm leading-relaxed text-foreground/80">
            The paid Complete Mystical Blueprint is a {PREMIUM_PAGE_LABEL} PDF with ten more sections, $7.99 once.{" "}
            <button type="button" onClick={toOffer} className="tap text-primary underline underline-offset-2">See what it adds</button>
          </p>
        )}

        <div className="space-y-3">
          {numbers.map((n, i) => (
            <NumerologySection
              key={n.id}
              id={n.id}
              label={n.label}
              number={n.number}
              interpretation={n.text}
              summaryOnly={!unlocked}
              defaultOpen={i === 0}
            />
          ))}
        </div>

        {unlocked ? (
          <>
            <div className="mt-8 space-y-8">
              <MonthlyForecast profile={profile} />
              <EnergyProfile profile={profile} name={name} />
              <CoreInsights profile={profile} name={name} />
            </div>
            {/* Returning buyers get the download itself, not the paywall again. */}
            <div className="mt-12">
              {premiumUnlocked && (nameUnreadable(name) || dob.getTime() > Date.now()) ? (
                // This name or date would fill the paid PDF with zeros: ask for it again first.
                <PremiumDelivery autoDownload />
              ) : premiumUnlocked ? (
                <PremiumPdfButton profile={profile} name={name} birthDate={dob} />
              ) : (
                <div id="offer"><PremiumPaywall email={email} onUnlocked={onPremiumUnlocked} /></div>
              )}
            </div>
          </>
        ) : (
          <div className="mt-8">
            <EmailGate userName={name} birthDate={dob} onComplete={onEmail} />
            {offerOpen ? (
              <div id="offer" className="mt-12"><PremiumPaywall onUnlocked={onPremiumUnlocked} /></div>
            ) : (
              <p className="mt-6 text-center font-ui text-sm leading-relaxed text-foreground/80">
                The paid Complete Mystical Blueprint, $7.99 once, does not need this step.{" "}
                <button type="button" onClick={() => setOfferOpen(true)} className="tap text-primary underline underline-offset-2">See what is in it</button>
              </p>
            )}
          </div>
        )}

        <LegalFooter className="mt-14" />
      </main>
    </div>
  );
};

/** Says what happened to the guide email, without holding up the reading. */
const DeliveryNotice = ({ email, delivery }: { email: string; delivery: Promise<LifePathLeadResult> }) => {
  const [result, setResult] = useState<LifePathLeadResult | null>(null);
  useEffect(() => {
    let live = true;
    delivery.then((r) => { if (live) setResult(r); });
    return () => { live = false; };
  }, [delivery]);

  return (
    <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-primary/30 bg-primary/10 p-4 font-ui text-sm leading-relaxed text-foreground/90">
      {!result ? (
        <><Loader2 className="mt-0.5 h-4 w-4 flex-shrink-0 animate-spin text-primary" /><p>Your blueprint is unlocked. Sending your guide to {email}…</p></>
      ) : result.ok ? (
        <>
          <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
          <p>
            Your blueprint is unlocked, and your guide is on its way to {email}. Not in your inbox in a few minutes?
            Check spam or promotions and mark it "not spam".
          </p>
        </>
      ) : (
        <p>
          Your blueprint is unlocked, but we couldn't send the guide to {email}. Everything is on this page, and you can
          download the PDF below.
        </p>
      )}
    </div>
  );
};

export default Reading;
