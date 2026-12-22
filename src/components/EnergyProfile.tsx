import { type NumerologyProfile, getNumberCategory, getCategoryColor, type NumberCategory } from "@/lib/numerology";

interface EnergyProfileProps {
  profile: NumerologyProfile;
  name: string;
}

const categoryDescriptions: Record<NumberCategory, string> = {
  spiritual: "Deep intuition, mystical awareness, connection to higher consciousness",
  creative: "Artistic vision, innovation, self-expression and imaginative power",
  leadership: "Authority, ambition, pioneering spirit and executive capability",
  healing: "Compassion, universal love, service to humanity and emotional depth",
  analytical: "Structure, discipline, methodical thinking and practical mastery",
  nurturing: "Empathy, partnership, harmony-building and emotional intelligence",
};

const EnergyProfile = ({ profile, name }: EnergyProfileProps) => {
  // Calculate energy distribution
  const allNumbers = [
    profile.lifePath,
    profile.expression,
    profile.soulUrge,
    profile.personality,
    profile.birthday,
    profile.personalYear,
  ];

  const energyCounts: Record<NumberCategory, number> = {
    spiritual: 0, creative: 0, leadership: 0, healing: 0, analytical: 0, nurturing: 0,
  };

  allNumbers.forEach((n) => {
    const cat = getNumberCategory(n);
    energyCounts[cat]++;
  });

  const total = allNumbers.length;
  const sortedEnergies = Object.entries(energyCounts)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]) as [NumberCategory, number][];

  const dominantEnergy = sortedEnergies[0];
  const firstName = name.split(" ")[0];

  return (
    <section
      className="relative bg-card-gradient rounded-xl border border-border/50 p-5 md:p-8 overflow-hidden"
    >
      <div
        className="absolute -top-20 -right-20 w-48 h-48 rounded-full"
        style={{ background: `radial-gradient(circle, ${getCategoryColor(dominantEnergy[0])}15, transparent 70%)` }}
      />

      <div className="relative z-10">
        <div className="text-center mb-6">
          <h2 className="font-display text-xl md:text-2xl text-gradient-gold mb-1">
            Energy Signature
          </h2>
          <p className="font-ui text-xs tracking-[0.12em] uppercase text-muted-foreground">
            How your six numbers group together
          </p>
        </div>

        {/* Energy bars */}
        <div className="space-y-3 mb-6">
          {sortedEnergies.map(([category, count]) => {
            const color = getCategoryColor(category);
            const percentage = Math.round((count / total) * 100);

            return (
              <div
                key={category}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-ui text-xs capitalize text-foreground/80">{category}</span>
                  </div>
                  <span className="font-ui text-xs text-muted-foreground">{percentage}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted/20 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ backgroundColor: color, width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Dominant energy description */}
        <div
          className="rounded-lg p-4 border border-border/20 bg-muted/10"
        >
          <p className="font-ui text-xs tracking-wider uppercase text-primary mb-1.5">
            Dominant Energy: <span className="capitalize">{dominantEnergy[0]}</span>
          </p>
          <p className="font-body text-base text-foreground/85 leading-relaxed">
            {firstName}, the largest group in your chart is{" "}
            <span className="text-primary capitalize">{dominantEnergy[0]}</span> energy.{" "}
            {categoryDescriptions[dominantEnergy[0]]}.
          </p>
        </div>
      </div>
    </section>
  );
};

export default EnergyProfile;
