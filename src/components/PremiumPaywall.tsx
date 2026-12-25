import { Button } from "@/components/ui/button";
import { Lock, Heart, TrendingUp, Compass, Lightbulb, Download, Star, Loader2, Zap, Layers } from "lucide-react";
import LookInside from "@/components/LookInside";
import RestorePurchase from "@/components/RestorePurchase";
import PendingPurchaseNotice from "@/components/PendingPurchaseNotice";
import { pendingSession } from "@/lib/entitlement";
import { useCheckout } from "@/hooks/useCheckout";
import { FREE_PAGE_COUNT, PREMIUM_PAGE_LABEL, PREMIUM_PAGE_COUNT, REFUND_DAYS } from "@/lib/editions";

const premiumModules = [
  { icon: Compass, title: "Deep Shadow Pattern Analysis", desc: "The trigger, the coping move, the cost, and the mature response — for your Life Path, Expression, Soul Urge, Personality and Birthday numbers" },
  { icon: Heart, title: "Relationship Compatibility Map", desc: "Your Life Path read against all 12 Life Paths, with themes to talk about and patterns to watch" },
  { icon: Layers, title: "Life Phase Map (Pinnacles & Challenges)", desc: "All 4 Pinnacles with exact age ranges, and all 4 Challenges worked through one at a time" },
  { icon: Star, title: "Personalised Lucky Codes", desc: "Power colours, crystal, element, direction, favourable days and numbers, plus an affirmation per number" },
  { icon: Lightbulb, title: "Career & Purpose Alignment", desc: "Environments, roles and industries for your Expression — plus a 7-line fit grid for any opportunity" },
  { icon: TrendingUp, title: "Wealth & Legacy Settings", desc: "Your money archetype, the habits it suggests looking at, and a legacy worksheet" },
  { icon: Zap, title: "Annual Forecast Deep Dive", desc: "Your Personal Year in depth, your position in the nine-year wave, and four months at a time with full detail" },
  { icon: Compass, title: "Personal Operating System", desc: "Five principles, a four-line decision filter, a 90-day execution board and a quarterly review protocol" },
  { icon: TrendingUp, title: "Growth Acceleration Prompts", desc: "35 uncomfortable questions across 7 domains, with space to actually write the answers" },
  { icon: Download, title: `${PREMIUM_PAGE_LABEL} printable PDF`, desc: "Made from your name and birth date, yours to keep" },
];

interface PremiumPaywallProps {
  /** Captured by the email gate; prefills checkout so the buyer doesn't retype it. */
  email?: string;
  /** Fired when a restore succeeds, so the parent can swap in the download. */
  onUnlocked?: () => void;
}

const PremiumPaywall = ({ email, onUnlocked }: PremiumPaywallProps) => {
  const { loading, notice, start } = useCheckout(email);

  return (
    <div>
      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent mb-10" />

      <div className="text-center mb-8">
        <div
          className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border border-primary/20 mb-4"
        >
          <Lock className="w-7 h-7 text-primary" />
        </div>
        <h2 className="font-display text-2xl md:text-3xl text-gradient-gold mb-3">
          Go Deeper — The Complete Mystical Blueprint
        </h2>
        <p className="font-body text-lg text-foreground/85 max-w-md mx-auto leading-relaxed">
          {email
            ? `You've read your six core numbers in a ${FREE_PAGE_COUNT}-page workbook.`
            : "Your six core numbers are the free part."}{" "}
          The Complete Mystical Blueprint is {PREMIUM_PAGE_COUNT} pages — ten further sections that turn the reading into
          a working system. US$7.99, paid once.
        </p>
      </div>

      {/* What you get — locked modules */}
      <div className="space-y-2.5 max-w-lg mx-auto mb-8">
        {premiumModules.map((mod) => (
          <div
            key={mod.title}
            className="flex items-start gap-3.5 rounded-lg p-3.5 border border-border/30 bg-muted/10 group hover:border-primary/20 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center flex-shrink-0">
              <mod.icon className="w-4 h-4 text-primary/70" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display text-base text-foreground leading-tight">{mod.title}</h3>
              <p className="font-ui text-sm text-foreground/75 mt-1 leading-snug">{mod.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="mb-3 text-center font-display text-lg text-foreground">Look inside</h3>
      <LookInside className="mx-auto mb-8 max-w-lg" />

      {/* CTA */}
      <div className="text-center">
        {pendingSession() && <PendingPurchaseNotice />}
        <div
        >
          <Button
            className="h-auto min-h-14 py-3 px-6 sm:px-14 w-full sm:w-auto max-w-md whitespace-normal text-sm font-display tracking-[0.08em] sm:tracking-[0.15em] uppercase bg-primary text-primary-foreground hover:bg-gold-light border-0 shadow-gold transition-all duration-300"
            onClick={start}
            disabled={loading}
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing…</>
            ) : (
              "Unlock The Complete Mystical Blueprint — $7.99"
            )}
          </Button>
          <p className="font-ui text-xs text-muted-foreground mt-3 tracking-wider">
            US$7.99 one-time · No subscription · Instant PDF download
          </p>
          <p className="font-ui text-xs text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
            Secure checkout by Stripe. It may show the price in your own currency; you see the exact amount before you
            pay. After paying you come back here and download the PDF. By paying you agree to the{" "}
            <a href="/terms" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">terms</a>.
            {" "}Full refund if you ask within {REFUND_DAYS} days: see our{" "}
            <a href="/terms#refunds" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">refund policy</a>.
            {" "}How we handle your data:{" "}
            <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-foreground">privacy notice</a>.
          </p>
          <p className="font-ui text-xs text-muted-foreground mt-2 max-w-md mx-auto leading-relaxed">
            For reflection and entertainment. The Complete Mystical Blueprint explores themes; it doesn't predict outcomes.
          </p>
          {notice && (
            <p role="status" className="mt-4 max-w-md mx-auto rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-ui text-xs leading-relaxed text-foreground/80">
              {notice}
            </p>
          )}
        </div>

        {/* The way back in for anyone who already paid. */}
        <RestorePurchase defaultEmail={email} onRestored={onUnlocked} />
      </div>
    </div>
  );
};

export default PremiumPaywall;
