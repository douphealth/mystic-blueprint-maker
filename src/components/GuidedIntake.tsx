import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BirthDateFields from "@/components/BirthDateFields";
import { cleanHandoffDob } from "@/lib/handoff";
import { parseIsoDateLocal } from "@/lib/localDate";
import { nameProblem } from "@/lib/numerology";

interface GuidedIntakeProps {
  onComplete: (name: string, dob: Date) => void;
  /** Called on the first interaction, to fetch the reading ahead of time. */
  onStart?: () => void;
  /** Pre-fill from a personalised link whose birth date could not be read. */
  initialName?: string;
  /** Explains why the visitor landed here instead of on their reading. */
  notice?: string;
  /** ISO birth date carried over from the Life Path calculator. */
  initialDob?: string;
}

/** Name and birth date on one screen: the only two things the reading needs. */
const GuidedIntake = ({ onComplete, onStart, initialName = "", notice, initialDob = "" }: GuidedIntakeProps) => {
  const [name, setName] = useState(initialName.trim());
  const [dob, setDob] = useState(initialDob);
  const [error, setError] = useState<{ field: "name" | "dob"; text: string } | null>(null);

  // Both can arrive after the first render, because the parent reads the URL
  // in an effect. Never overwrite something the visitor already typed.
  useEffect(() => {
    if (initialName.trim()) setName((current) => current || initialName.trim());
  }, [initialName]);
  useEffect(() => {
    if (initialDob) setDob((current) => current || initialDob);
  }, [initialDob]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = nameProblem(name);
    if (problem) { setError({ field: "name", text: problem }); return; }
    const date = cleanHandoffDob(dob) ? parseIsoDateLocal(dob) : null;
    if (!date) {
      setError({ field: "dob", text: "Please enter a real birth date: month, day and a four-digit year from 1900 on." });
      return;
    }
    setError(null);
    onComplete(name.trim().replace(/\s+/g, " "), date);
  };

  return (
    <form
      onSubmit={handleSubmit}
      onFocus={onStart}
      noValidate
      className="w-full rounded-2xl border border-border bg-card/60 p-5 text-left md:p-6"
    >
      {notice && (
        <p className="mb-4 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 font-ui text-sm leading-relaxed text-foreground/90">
          {notice}
        </p>
      )}

      <label htmlFor="intake-name" className="mb-1 block font-ui text-sm font-medium text-foreground">
        Full birth name
      </label>
      <Input
        id="intake-name"
        autoComplete="name"
        autoCapitalize="words"
        type="text"
        placeholder="e.g. Alexander James Smith"
        value={name}
        onChange={(e) => { setName(e.target.value); setError(null); }}
        aria-invalid={error?.field === "name"}
        aria-describedby={error?.field === "name" ? "intake-error" : "intake-name-hint"}
        className="h-14 border-border bg-card/80 font-body text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-primary/40 md:text-lg"
      />
      <p id="intake-name-hint" className="mt-1 font-ui text-xs text-muted-foreground">
        As on your birth certificate, middle names included.
      </p>
      {error?.field === "name" && (
        <p id="intake-error" role="alert" className="mt-1 font-ui text-sm text-red-400">{error.text}</p>
      )}

      <fieldset className="mt-4" aria-describedby={error?.field === "dob" ? "intake-error" : undefined}>
        <legend className="mb-1 font-ui text-sm font-medium text-foreground">Date of birth</legend>
        <BirthDateFields id="intake" value={dob} onChange={(iso) => { setDob(iso); setError(null); }} />
      </fieldset>
      {error?.field === "dob" && (
        <p id="intake-error" role="alert" className="mt-1 font-ui text-sm text-red-400">{error.text}</p>
      )}

      <Button
        type="submit"
        className="mt-5 h-14 w-full bg-primary font-display text-base tracking-wide text-primary-foreground shadow-gold hover:bg-gold-light"
      >
        Show my numbers
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </form>
  );
};

export default GuidedIntake;
