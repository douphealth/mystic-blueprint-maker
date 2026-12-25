import { lazy, Suspense, useEffect, useState } from "react";
import GuidedIntake from "@/components/GuidedIntake";
import LandingDetails from "@/components/LandingDetails";
import LegalFooter from "@/components/LegalFooter";
import PendingPurchaseNotice from "@/components/PendingPurchaseNotice";
import {
  forgetReading, isPremiumUnlocked, loadBuyerEmail, loadProfileAsDate, pendingSession, resolveEntitlement, saveBuyerEmail,
  saveProfile,
} from "@/lib/entitlement";
import { cleanHandoffDob, clearHandoffFromUrl, readHandoff } from "@/lib/handoff";
import type { LifePathLeadResult } from "@/lib/lifePathLead";
import { parseIsoDateLocal } from "@/lib/localDate";
import { RESTORE_SENT_NOTICE } from "@/lib/premiumApi";
import { onReturn } from "@/hooks/useOnline";
import { trackEvent } from "@/lib/analytics";

// The readings are ~100 KB of text and components. The form does not need
// them, so they are fetched when the visitor starts typing.
const loadReading = () => import("@/components/Reading");
const Reading = lazy(loadReading);

interface Person {
  name: string;
  dob: Date;
}

const Index = () => {
  const [person, setPerson] = useState<Person | null>(null);
  const [showReading, setShowReading] = useState(false);
  const [saved, setSaved] = useState<Person | null>(() => loadProfileAsDate());
  // An address given once (or a purchase) opens the full reading from then on.
  const [email, setEmail] = useState(() => loadBuyerEmail() ?? "");
  const [premiumUnlocked, setPremiumUnlocked] = useState(() => isPremiumUnlocked());
  const [unlocked, setUnlocked] = useState(() => loadBuyerEmail() !== null || isPremiumUnlocked());
  const [delivery, setDelivery] = useState<Promise<LifePathLeadResult> | null>(null);
  const [autoDownload, setAutoDownload] = useState(false);
  const [intakeName, setIntakeName] = useState("");
  const [intakeDob, setIntakeDob] = useState("");
  const [intakeNotice, setIntakeNotice] = useState("");
  const [restoreNotice, setRestoreNotice] = useState("");

  const [waiting, setWaiting] = useState(() => pendingSession() !== null);

  // A payment that was not confirmed last time: ask once more on every visit,
  // and when the connection or the visitor comes back to this page.
  useEffect(() => {
    let asking = false;
    const ask = () => {
      const sessionId = pendingSession();
      if (!sessionId || asking) return;
      asking = true;
      resolveEntitlement({ sessionId, quick: true }).then((r) => {
        if (!r.entitled) return;
        setWaiting(false);
        setPremiumUnlocked(true);
        setUnlocked(true);
        if (r.email) setEmail(r.email);
        setRestoreNotice("Your payment is confirmed and your Complete Mystical Blueprint is unlocked. Open your reading to download it.");
      }).catch(() => { /* asked again next time */ }).finally(() => { asking = false; });
    };
    ask();
    return onReturn(ask);
  }, []);

  const open = (next: Person) => {
    saveProfile(next.name, next.dob);
    setSaved(next);
    setPerson(next);
    // checkout may have completed in another tab in the meantime
    if (isPremiumUnlocked()) { setPremiumUnlocked(true); setUnlocked(true); }
    setShowReading(true);
  };

  // The browser's Back button returns from the reading to the form.
  useEffect(() => {
    const onPop = () => setShowReading(Boolean(window.history.state?.mdReading));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openFromPage = (next: Person) => {
    window.history.pushState({ ...window.history.state, mdReading: true }, "");
    open(next);
    trackEvent("blueprint_numbers_shown", { returning: unlocked });
  };

  // Links from the emails, the calculator and checkout carry their details in
  // the URL. Read them once.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nameParam = params.get("name") || params.get("full_name") || params.get("fullname");
    const dobParam = params.get("dob") || params.get("birth_date") || params.get("birthDate");
    const emailParam = params.get("email");

    // Checkout found an earlier purchase for this address and emailed a
    // one-time unlock link instead of charging twice.
    if (params.get("restore") === "sent") setRestoreNotice(RESTORE_SENT_NOTICE);

    // Older backend: the restore URL carried the email. The current backend
    // no longer unlocks on an email alone (anyone could type one), so this
    // only succeeds against the old server.
    if (params.get("restore") === "1" && emailParam?.includes("@")) {
      setEmail(emailParam.trim());
      resolveEntitlement({ email: emailParam }).then((r) => {
        if (r.entitled) { setPremiumUnlocked(true); setUnlocked(true); }
      });
    }

    // Back from checkout: return to the reading itself, not to an empty form.
    if (window.location.hash === "#reading") {
      clearHandoffFromUrl();
      if (saved) { open(saved); return; }
    }

    // The page was loaded again while the reading was open (phones do that by themselves): open it again.
    if (window.history.state?.mdReading && saved && !nameParam && !dobParam) { open(saved); return; }

    const handoff = readHandoff();
    // From the free-Blueprint email: name and date are both there and the
    // email was already given, so open the reading itself.
    if (handoff.from === "email" && handoff.name && handoff.dob) {
      clearHandoffFromUrl();
      const dob = parseIsoDateLocal(handoff.dob);
      if (dob) {
        setUnlocked(true);
        open({ name: handoff.name, dob });
        return;
      }
    }
    // From the Life Path calculator: the date travels in the URL fragment.
    // Fill it in, ask only for the name, and drop it from the URL.
    if (handoff.dob) {
      clearHandoffFromUrl();
      setIntakeDob(handoff.dob);
      setIntakeNotice("Your birth date from the Life Path calculator is already filled in. Add your full birth name to see all six numbers.");
      return;
    }

    if (!nameParam && !dobParam) return;

    const name = (nameParam ?? "").replace(/\+/g, " ").trim();
    const iso = (dobParam ?? "").trim();

    // A link with only a birth date (older calculator links used ?dob=): treat
    // it like the fragment handoff rather than as a broken personalised link.
    if (!name && cleanHandoffDob(iso)) {
      setIntakeDob(iso);
      setIntakeNotice("Your birth date is already filled in. Add your full birth name to see all six numbers.");
      return;
    }

    if (emailParam?.trim()) {
      setEmail(emailParam.trim());
      saveBuyerEmail(emailParam.trim());
    }
    if (params.get("download") === "1") setAutoDownload(true);

    // Read as local midnight, the same way the form does. See @/lib/localDate
    // for why a plain new Date(iso) is wrong here.
    const dob = parseIsoDateLocal(iso);
    if (!name || !dob) {
      // The link did not survive the trip, most often an ESP merge tag that
      // failed to substitute, or a birth date in a locale format. Keep what we
      // could read and ask only for the missing piece.
      setIntakeName(name);
      setIntakeNotice(
        name
          ? "We couldn't read a birth date from your link, so please enter it below."
          : "That link didn't include everything we need, so please enter your details below.",
      );
      return;
    }
    setUnlocked(true);
    open({ name, dob });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEmail = (address: string, sending: Promise<LifePathLeadResult>) => {
    // Kept so checkout is prefilled, an existing buyer is recognised instead of
    // charged twice, and /payment-success has an address to look up.
    setEmail(address);
    saveBuyerEmail(address);
    setDelivery(sending);
    setUnlocked(true);
    window.scrollTo?.(0, 0);
  };

  const handleForget = () => {
    forgetReading();
    setSaved(null);
    setPerson(null);
    if (!premiumUnlocked) { setEmail(""); setUnlocked(false); }
  };

  if (showReading && person) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <Reading
          key={`${person.name}|${person.dob.getTime()}`}
          name={person.name}
          dob={person.dob}
          unlocked={unlocked}
          premiumUnlocked={premiumUnlocked}
          email={email}
          autoDownload={autoDownload}
          delivery={delivery}
          onEmail={handleEmail}
          onPremiumUnlocked={() => { setPremiumUnlocked(true); setUnlocked(true); }}
          onEdit={() => {
            setAutoDownload(false);
            if (window.history.state?.mdReading) window.history.back();
            else setShowReading(false);
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="starfield flex min-h-screen flex-col items-center overflow-x-clip bg-background px-4">
      <main className="relative z-10 w-full max-w-lg pb-12 pt-6 text-center md:pt-14">
        <p className="mb-4 font-ui text-sm tracking-wide">
          <a href="https://mysticaldigits.com/" className="tap inline-block py-2 text-primary hover:underline">MysticalDigits</a>
        </p>
        <h1 className="mb-3 font-display text-3xl leading-[1.1] text-gradient-gold md:text-5xl">
          Free Numerology Blueprint
        </h1>
        <p className="mb-6 font-body text-lg leading-relaxed text-foreground/85 md:text-xl">
          Enter your birth name and date to see your six core numbers and what each one means.
        </p>

        {waiting && !premiumUnlocked && <PendingPurchaseNotice />}

        {restoreNotice && (
          <p role="status" className="mb-5 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-ui text-sm leading-relaxed text-foreground/90">
            {restoreNotice}
          </p>
        )}

        {saved && !intakeNotice && (
          <div className="mb-5 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-left">
            <button
              type="button"
              onClick={() => openFromPage(saved)}
              className="flex min-h-[44px] w-full items-center justify-between gap-3 text-left font-body text-lg text-foreground"
            >
              <span>Welcome back. Open the reading for <strong className="text-primary">{saved.name}</strong></span>
              <span aria-hidden="true" className="text-primary">→</span>
            </button>
            <button type="button" onClick={handleForget} className="tap mt-1 min-h-[32px] font-ui text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
              Remove it from this device
            </button>
          </div>
        )}

        <GuidedIntake
          onStart={loadReading}
          onComplete={(name, dob) => openFromPage({ name, dob })}
          initialName={intakeName}
          initialDob={intakeDob}
          notice={intakeNotice}
        />

        <p className="mt-4 font-ui text-sm text-muted-foreground">
          Free · No account · Your numbers appear right away
        </p>
        {!premiumUnlocked && (
          <p className="mt-2 font-ui text-sm text-muted-foreground">
            Bought the Complete Mystical Blueprint?{" "}
            <a href="/restore" className="tap inline-block py-1 text-primary underline underline-offset-2">Restore it</a>
          </p>
        )}
      </main>

      <LandingDetails />
      <LegalFooter className="relative z-10 mb-16 w-full max-w-3xl" />
    </div>
  );
};

export default Index;
