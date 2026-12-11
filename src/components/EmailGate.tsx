import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Sparkles, CheckCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { submitLifePathLead } from "@/lib/lifePathLead";
import { trackEvent } from "@/lib/analytics";
import { formatIsoDateLocal } from "@/lib/localDate";
import { FREE_PAGE_COUNT } from "@/lib/editions";

/** Shown next to the checkbox and stored with the lead, so the consent record says what was agreed to. */
export const CONSENT_TEXT =
  "Email me my free Blueprint guide and a short series of numerology emails, including an offer for the paid Premium Edition. I can unsubscribe at any time.";

interface EmailGateProps {
  userName: string;
  birthDate?: Date | null;
  onComplete: (email: string) => void;
}

const EmailGate = ({ userName, birthDate, onComplete }: EmailGateProps) => {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailSentSuccessfully, setEmailSentSuccessfully] = useState(true);
  const [emailErrorMessage, setEmailErrorMessage] = useState("");

  const firstName = userName.split(" ")[0];

  const handleSubmit = async () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (!consent) {
      setError("Please tick the box to agree to the emails. They are how we send your guide.");
      return;
    }
    setError("");
    setSending(true);
    setEmailSentSuccessfully(true);
    setEmailErrorMessage("");

    let delivered = true;

    try {
      const res = await submitLifePathLead({
        email: email.trim(),
        fullName: userName,
        birthDate: birthDate ? formatIsoDateLocal(birthDate) : undefined,
        consent: { marketing: true, text: CONSENT_TEXT, at: new Date().toISOString() },
      });
      delivered = res.ok;
      if (!res.ok) {
        setEmailSentSuccessfully(false);
        setEmailErrorMessage(res.message || "Failed to send email");
      }
    } catch (leadError: any) {
      console.error("Life-path lead capture failed", leadError);
      delivered = false;
      setEmailSentSuccessfully(false);
      setEmailErrorMessage(leadError instanceof Error ? leadError.message : String(leadError));
    }

    if (delivered) trackEvent("generate_lead", { lead_source: "blueprint_email_gate" });

    setSent(true);
    setSending(false);

    // Let user proceed immediately while the welcome email lands in their inbox.
    // Give them a bit more time if it failed to let them read the warning status.
    // NOTE: `emailSentSuccessfully` is state, so it is still the pre-update value
    // in this closure — use the local `delivered` flag instead.
    const delay = delivered ? 900 : 2500;
    setTimeout(() => onComplete(email.trim()), delay);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-5">
      <div className="relative z-10 text-center max-w-md w-full">
        <AnimatePresence mode="wait">
          {!sent ? (
            <motion.div
              key="capture"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full border border-primary/30 flex items-center justify-center bg-card/60"
              >
                <Sparkles className="w-8 h-8 text-primary" />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="font-display text-2xl md:text-3xl text-gradient-gold mb-3"
              >
                {firstName}, your blueprint is ready
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="font-body text-lg text-muted-foreground mb-2 leading-relaxed"
              >
                Enter your email to unlock the full reading and your {FREE_PAGE_COUNT}-page PDF workbook — built from your own six numbers, with the decision filter, timing prompts, a 30-day activation plan, and printable reflection pages.
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="font-ui text-[10px] text-muted-foreground/60 tracking-wider mb-8"
              >
                Your reading opens straight after this step, with the Download Free Blueprint PDF button.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
                  <label htmlFor="gate-email" className="sr-only">Email address</label>
                  <Input
                    id="gate-email"
                    type="email"
                    autoComplete="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    autoFocus
                    className="bg-card/60 border-border/60 text-foreground font-body text-lg placeholder:text-muted-foreground/30 focus:border-primary focus:ring-primary/20 h-14 text-center pl-10 tracking-wide"
                  />
                </div>
                <label className="mt-4 flex items-start gap-3 text-left cursor-pointer font-ui text-xs leading-relaxed text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => { setConsent(e.target.checked); setError(""); }}
                    className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[hsl(var(--gold))]"
                    aria-describedby="consent-privacy"
                  />
                  <span>{CONSENT_TEXT}</span>
                </label>
                <p id="consent-privacy" className="mt-2 text-left font-ui text-[11px] leading-relaxed text-muted-foreground/80">
                  Your name and birth date are used to calculate your reading and to personalise these emails, which
                  link back to it. We don't sell your details. More in our <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2">privacy notice</a>.
                </p>

                {error && <p role="alert" className="text-destructive text-xs font-ui text-center mt-2">{error}</p>}

                <Button
                  onClick={handleSubmit}
                  disabled={sending}
                  className="w-full h-auto min-h-[3.25rem] py-3 mt-4 whitespace-normal text-sm font-display tracking-[0.08em] sm:tracking-[0.15em] uppercase bg-primary text-primary-foreground hover:bg-gold-light border-0 shadow-gold transition-all duration-300 group"
                >
                  {sending ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full mr-2"
                      />
                      Sending Your Guide…
                    </>
                  ) : (
                    <>
                      Unlock My Free Blueprint + PDF
                      <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>

                <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] font-ui tracking-wide text-muted-foreground/60">
                  <span className="inline-flex items-center justify-center gap-1 rounded-full border border-border/50 bg-card/40 px-2 py-1"><ShieldCheck className="h-3 w-3 text-primary" />Private</span>
                  <span className="rounded-full border border-border/50 bg-card/40 px-2 py-1">{FREE_PAGE_COUNT}-page PDF</span>
                  <span className="rounded-full border border-border/50 bg-card/40 px-2 py-1">1-click opt out</span>
                </div>

                <p className="font-ui text-[10px] text-muted-foreground/70 mt-3 tracking-wider">
                  No spam · Free · Unsubscribe from any email
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
                className={`w-20 h-20 mx-auto mb-6 rounded-full border flex items-center justify-center ${
                  emailSentSuccessfully 
                    ? "border-emerald-500/30 bg-emerald-500/10" 
                    : "border-amber-500/30 bg-amber-500/10"
                }`}
              >
                {emailSentSuccessfully ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                ) : (
                  <span className="text-amber-400 font-display text-2xl font-bold">!</span>
                )}
              </motion.div>

              <h2 className="font-display text-2xl text-gradient-gold mb-3">
                {emailSentSuccessfully ? "Your blueprint is unlocked!" : "Blueprint Unlocked (With Warnings)"}
              </h2>
              {emailSentSuccessfully ? (
                <p className="font-body text-lg text-muted-foreground mb-2">
                  We emailed <span className="text-foreground">{email}</span> your free usage guide.
                </p>
              ) : (
                <p className="font-body text-lg text-amber-500/90 mb-2">
                  Warning: We couldn't send your email guide ({emailErrorMessage}).
                </p>
              )}

              {/* Sender authentication for mysticaldigits.com is incomplete, so
                  the guide often lands in spam. Telling the buyer to look there
                  — and to mark it "not spam" — both prevents a support ticket
                  and teaches the filter, which improves delivery over time. */}
              {emailSentSuccessfully && (
                <p className="font-ui text-xs text-muted-foreground/70 mb-2 leading-relaxed">
                  Not in your inbox within a few minutes? Check your <span className="text-foreground">spam</span> or
                  promotions folder and mark it <span className="text-foreground">"not spam"</span> so the next one
                  reaches you.
                </p>
              )}
              <p className="font-body text-base text-muted-foreground/60">
                Opening your reading now — your Download Free Blueprint PDF button appears on the results page.
              </p>

              <motion.div
                className="mt-6 flex justify-center gap-1.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-primary"
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                    transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
                  />
                ))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default EmailGate;
