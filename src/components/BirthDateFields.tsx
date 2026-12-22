import { useEffect, useRef, useState } from "react";
import { parseIsoDateLocal } from "@/lib/localDate";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

interface BirthDateFieldsProps {
  /** Prefix for the field ids, so labels and tests can find them. */
  id: string;
  /** ISO yyyy-mm-dd to start from. It may arrive after the first render. */
  value?: string;
  /** Receives an ISO date, or "" while the three fields are not a real date. */
  onChange: (iso: string) => void;
}

const fieldClass =
  "h-14 w-full rounded-md border border-border bg-card/80 px-2 text-center font-body text-lg text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40";

/**
 * Month, day and year as three plain fields. The native date picker opens on
 * the current month, so a birth year means decades of scrolling on a phone,
 * and its day/month order depends on the device.
 */
const BirthDateFields = ({ id, value = "", onChange }: BirthDateFieldsProps) => {
  const [parts, setParts] = useState(() => split(value));
  const yearRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value && value !== join(parts)) setParts(split(value));
    // only when a date arrives from outside
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const update = (change: Partial<typeof parts>) => {
    const next = { ...parts, ...change };
    setParts(next);
    onChange(join(next));
  };

  return (
    <div className="grid grid-cols-[1.5fr_1fr_1.2fr] gap-2">
      <div>
        <label htmlFor={`${id}-month`} className="mb-1 block font-ui text-xs text-muted-foreground">Month</label>
        <select
          id={`${id}-month`}
          autoComplete="bday-month"
          value={parts.month}
          onChange={(e) => update({ month: e.target.value })}
          className={fieldClass}
        >
          <option value="">Month</option>
          {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-day`} className="mb-1 block font-ui text-xs text-muted-foreground">Day</label>
        <input
          id={`${id}-day`}
          inputMode="numeric"
          autoComplete="bday-day"
          placeholder="21"
          maxLength={2}
          value={parts.day}
          onChange={(e) => {
            const day = e.target.value.replace(/\D/g, "");
            update({ day });
            if (day.length === 2) yearRef.current?.focus();
          }}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor={`${id}-year`} className="mb-1 block font-ui text-xs text-muted-foreground">Year</label>
        <input
          id={`${id}-year`}
          ref={yearRef}
          inputMode="numeric"
          autoComplete="bday-year"
          placeholder="1985"
          maxLength={4}
          value={parts.year}
          onChange={(e) => update({ year: e.target.value.replace(/\D/g, "") })}
          className={fieldClass}
        />
      </div>
    </div>
  );
};

function split(iso: string) {
  if (!parseIsoDateLocal(iso)) return { month: "", day: "", year: "" };
  const [y, m, d] = iso.split("-");
  return { month: String(+m), day: String(+d), year: y };
}

function join({ month, day, year }: { month: string; day: string; year: string }): string {
  if (!month || !day || year.length !== 4) return "";
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  return parseIsoDateLocal(iso) ? iso : "";
}

export default BirthDateFields;
