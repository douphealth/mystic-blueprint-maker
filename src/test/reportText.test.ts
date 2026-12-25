import { describe, expect, it } from "vitest";
import { jsPDF } from "jspdf";
import { generateBlueprintPdf } from "../lib/blueprintPdf";
import { calculateFullProfile } from "../lib/numerology";
import { showWorkings, printableName } from "../lib/workings";

/** What the paid report says: names keep their accents, the sums are shown, and nothing is promised. */
let written: { page: number; s: string }[] = [];
(jsPDF.API as unknown as { events: [string, (this: jsPDF, a: { text: string | string[] }) => void][] }).events.push([
  "preProcessText",
  function (a) {
    written.push(...[a.text].flat(3).map((s) => ({ page: this.getCurrentPageInfo().pageNumber, s: String(s) })));
  },
]);
const report = (name: string, dob: Date) => {
  written = [];
  generateBlueprintPdf(calculateFullProfile(name, dob), name, { tier: "premium", birthDate: dob });
  return written.map((w) => w.s).join(" ").replace(/\s+/g, " ");
};

describe("the paid report", () => {
  it("prints accented names as they are written", () => {
    const text = report("José Núñez", new Date(1984, 6, 22));
    expect(text).toContain("José Núñez");
    expect(printableName("Łukasz Dvořák")).toBe("Lukasz Dvorák");
  });

  it("shows on page 4 how every number was worked out", () => {
    const dob = new Date(1985, 2, 21);
    report("Grace Elizabeth Moore", dob);
    const page4 = written.filter((w) => w.page === 4).map((w) => w.s).join(" ");
    expect(page4).toContain("Your Numbers, Worked Out");
    expect(page4).toContain("March 21, 1985");
    expect(page4).toContain("3+3+5 = 11");
    const profile = calculateFullProfile("Grace Elizabeth Moore", dob);
    expect(() => showWorkings("Grace Elizabeth Moore", new Date(1985, 2, 22), profile)).toThrow(/disagree/);
  });

  it("makes no promise about money, health or the future, and has no odd spelling", () => {
    const people: [string, Date][] = Array.from({ length: 9 }, (_, i) => ["Ana Bell", new Date(1980 + i, i, 3 * i + 2)]);
    const text = people.map(([n, d]) => report(n, d)).join(" ");
    expect(text).not.toMatch(/\b\w+izm\b|(?<!is not a )guarantee|will make you|abundance|manifest|heal(?:s|ing|er)\b|clinical|proven|lucky/i);
    expect(text).toContain("It does not predict events and makes no claim to scientific proof");
  });
});
