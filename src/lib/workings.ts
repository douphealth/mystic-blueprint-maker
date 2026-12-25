import { LETTER_VALUES, nameLetters, type NumerologyProfile } from "@/lib/numerology";

// ---------------------------------------------------------------------------
// The sums behind the six numbers, written out so the reader can check them.
// This recalculates everything on its own and stops with an error when it does
// not agree with the profile, so a wrong number can never reach the page.
// ---------------------------------------------------------------------------

export interface WorkingRow { label: string; sum: string; value: number }
export interface Workings {
  fromDate: WorkingRow[];
  fromName: WorkingRow[];
  letters: { letter: string; value: number; vowel: boolean }[];
}

const isMaster = (n: number) => n === 11 || n === 22 || n === 33;
const digits = (n: number) => String(n).split("").map(Number);

/** 52 -> [52, 7] */
function steps(n: number): number[] {
  const out = [n];
  while (n > 9 && !isMaster(n)) { n = digits(n).reduce((a, b) => a + b, 0); out.push(n); }
  return out;
}
const last = (a: number[]) => a[a.length - 1];
/** 19 -> "19, 1+9 = 10, 1+0 = 1" */
const chain = (n: number) => steps(n).map((v, i, a) => (i ? `${digits(a[i - 1]).join("+")} = ${v}` : String(v))).join(", ");
/** the same, for a number that is written down already: 14 -> "1+4 = 5" */
const tail = (n: number) => (steps(n).length > 1 ? chain(n).slice(String(n).length + 2) : String(n));

export function showWorkings(name: string, dob: Date, profile: NumerologyProfile): Workings {
  const m = steps(dob.getMonth() + 1);
  const d = steps(dob.getDate());
  const yearSum = digits(dob.getFullYear()).reduce((a, b) => a + b, 0);
  const y = steps(yearSum);
  const now = steps(digits(profile.year).reduce((a, b) => a + b, 0));
  const lp = last(m) + last(d) + last(y);
  const py = last(m) + last(d) + last(now);

  const fromDate: WorkingRow[] = [
    { label: "Life Path", sum: `month ${tail(m[0])}  ·  day ${tail(d[0])}  ·  year ${digits(dob.getFullYear()).join("+")} = ${chain(yearSum)}  ·  ${last(m)}+${last(d)}+${last(y)} = ${chain(lp)}`, value: last(steps(lp)) },
    { label: "Birthday", sum: d.length > 1 ? tail(d[0]) : `${d[0]}, already a single number`, value: last(d) },
    { label: `Personal Year ${profile.year}`, sum: `month ${last(m)}  ·  day ${last(d)}  ·  year ${digits(profile.year).join("+")} = ${chain(now[0])}  ·  ${last(m)}+${last(d)}+${last(now)} = ${chain(py)}`, value: last(steps(py)) },
  ];
  if (isMaster(d[0])) fromDate[1].sum = `${d[0]}, a Master Number`;

  const letters = nameLetters(name).filter((c) => LETTER_VALUES[c]).map((c) => ({ letter: c, value: LETTER_VALUES[c], vowel: "AEIOU".includes(c) }));
  const total = (list: { value: number }[]) => list.reduce((a, l) => a + l.value, 0);
  const all = total(letters);
  const vow = total(letters.filter((l) => l.vowel));
  const con = total(letters.filter((l) => !l.vowel));
  const fromName: WorkingRow[] = [
    { label: "Expression", sum: `all ${letters.length} letters together:  ${chain(all)}`, value: last(steps(all)) },
    { label: "Soul Urge", sum: vow ? `the vowels:  ${letters.filter((l) => l.vowel).map((l) => l.value).join("+")} = ${chain(vow)}` : "this name has no A, E, I, O, or U", value: last(steps(vow)) },
    { label: "Personality", sum: con ? `the consonants:  ${letters.filter((l) => !l.vowel).map((l) => l.value).join("+")} = ${chain(con)}` : "this name has no consonants", value: last(steps(con)) },
  ];

  const mine = [...fromDate, ...fromName].map((r) => r.value);
  const theirs = [profile.lifePath, profile.birthday, profile.personalYear, profile.expression, profile.soulUrge, profile.personality];
  mine.forEach((v, i) => { if (v !== theirs[i]) throw new Error(`The two calculations disagree (${v} and ${theirs[i]}). No PDF was made.`); });
  return { fromDate, fromName, letters };
}

// Letters the embedded fonts can print: English and Western European (Latin-1),
// plus Œ and Ÿ. Anything else is printed as its plain letter (Ł -> L, Š -> S).
const PLAIN: Record<string, string> = { Ł: "L", ł: "l", Đ: "D", đ: "d", Ħ: "H", ħ: "h", Ŋ: "Ng", ŋ: "ng", ẞ: "SS", ı: "i" };
const PRINTS = /[\u0020-\u007e\u00a0-\u00ff\u0152\u0153\u0178\u2013\u2014\u2018\u2019]/;
export function printableName(name: string): string {
  return [...name.normalize("NFC")]
    .map((c) => (PRINTS.test(c) ? c : PLAIN[c] ?? c.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))
    .filter((c) => c === "" || [...c].every((x) => PRINTS.test(x)))
    .join("");
}
