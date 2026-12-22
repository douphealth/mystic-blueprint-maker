import { ChevronDown } from "lucide-react";
import { getNumberCategory, getCategoryColor } from "@/lib/numerology";
import type { NumberInterpretation } from "@/lib/interpretations";

interface NumerologySectionProps {
  id: string;
  /** What this number is, e.g. "Life Path". */
  label: string;
  number: number;
  interpretation?: NumberInterpretation;
  /** Before the email step: the number and its one-line meaning only. */
  summaryOnly?: boolean;
  defaultOpen?: boolean;
}

// Belt-and-braces: this component dereferences `interpretation` during render,
// so a missing value used to throw and blank the whole page. Callers should
// use getInterpretationSafe(); this default guarantees a render either way.
const FALLBACK_INTERPRETATION: NumberInterpretation = {
  title: "Not derivable from this name",
  keywords: [],
  shortDesc: "This number could not be derived from the details provided.",
  fullText:
    "This number could not be derived from the details provided. Reload the page and enter your full birth name using Latin letters for a complete chart.",
};

const NumerologySection = ({
  id, label, number, interpretation = FALLBACK_INTERPRETATION, summaryOnly = false, defaultOpen = false,
}: NumerologySectionProps) => {
  const color = getCategoryColor(getNumberCategory(number));
  const paragraphs = (interpretation.fullText || "").split("\n\n").filter(Boolean);

  const head = (
    <>
      <span
        className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full border font-display text-2xl font-bold"
        style={{ color, borderColor: color }}
      >
        {number || "–"}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-ui text-xs text-muted-foreground">{label}</span>
        <span role="heading" aria-level={2} className="block font-display text-lg leading-snug text-foreground md:text-xl">
          {interpretation.title}
        </span>
        <span className="mt-1 block font-body text-base leading-relaxed text-foreground/85 md:text-lg">
          {interpretation.shortDesc}
        </span>
      </span>
    </>
  );

  if (summaryOnly) {
    return (
      <section id={id} className="flex scroll-mt-4 items-start gap-4 rounded-xl border border-border bg-card-gradient p-4 md:p-5">
        {head}
      </section>
    );
  }

  return (
    <details id={id} open={defaultOpen} className="group scroll-mt-4 rounded-xl border border-border bg-card-gradient">
      <summary className="flex cursor-pointer list-none items-start gap-4 rounded-xl p-4 md:p-5 [&::-webkit-details-marker]:hidden">
        {head}
        <ChevronDown aria-hidden="true" className="mt-4 h-5 w-5 flex-shrink-0 text-primary transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-5 md:px-6">
        <p className="mb-3 font-ui text-sm text-primary">{interpretation.keywords.join(" · ")}</p>
        <div className="space-y-3 font-body text-lg leading-relaxed text-foreground/90">
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        {interpretation.famousPeople && (
          <p className="mt-4 border-t border-border/60 pt-3 font-ui text-sm text-foreground/80">
            <span className="text-muted-foreground">Also {label} {number}: </span>
            {interpretation.famousPeople.join(", ")}
          </p>
        )}
      </div>
    </details>
  );
};

export default NumerologySection;
