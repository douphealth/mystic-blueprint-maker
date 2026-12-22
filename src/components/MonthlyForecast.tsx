import { type NumerologyProfile, getNumberCategory, getCategoryColor } from "@/lib/numerology";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const monthThemes: Record<number, string> = {
  1: "New beginnings",
  2: "Partnerships",
  3: "Creative expression",
  4: "Building foundations",
  5: "Change & freedom",
  6: "Home & family",
  7: "Reflection & wisdom",
  8: "Power & abundance",
  9: "Completion & release",
  11: "Spiritual awakening",
  22: "Manifesting vision",
  33: "Master healing",
};

/** This month and the eleven after it. Past months are never shown. */
const MonthlyForecast = ({ profile }: { profile: NumerologyProfile }) => {
  const current = profile.forecast[0];
  if (!current) return null;

  return (
    <section aria-labelledby="months-title" className="rounded-xl border border-border bg-card-gradient p-5 md:p-8">
      <h2 id="months-title" className="mb-1 text-center font-display text-xl text-gradient-gold md:text-2xl">
        Your next 12 months
      </h2>
      <p className="mx-auto mb-5 max-w-lg text-center font-body text-lg leading-relaxed text-foreground/85">
        This is a Personal Month {current.number} for you. Numerology links it with{" "}
        <span className="text-primary">{monthThemes[current.number]?.toLowerCase()}</span>.
      </p>

      <ol className="grid grid-cols-3 gap-2 md:grid-cols-4">
        {profile.forecast.map(({ year, month, number }, i) => (
          <li
            key={`${year}-${month}`}
            aria-current={i === 0 ? "date" : undefined}
            className={`rounded-lg border p-3 ${i === 0 ? "border-primary/60 bg-primary/10" : "border-border/60 bg-muted/20"}`}
          >
            <p className="font-ui text-xs text-muted-foreground">{MONTH_NAMES[month - 1]} {year}</p>
            <p className="font-display text-2xl font-bold" style={{ color: getCategoryColor(getNumberCategory(number)) }}>
              {number}
            </p>
            <p className="font-ui text-xs leading-tight text-foreground/80">{monthThemes[number]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default MonthlyForecast;
