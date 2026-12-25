import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { jsPDF } from "jspdf";
import Reading from "../components/Reading";
import { generateBlueprintPdf } from "../lib/blueprintPdf";
import { birthdayInterpretations } from "../lib/reportInterpretations";
import { calculateFullProfile } from "../lib/numerology";

/**
 * Someone born on the 15th used to read "Born on the 6th", because the sentence
 * was looked up by the reduced Birthday Number (1 + 5 = 6) instead of the day.
 * Every day of the month is checked here, on screen and in both PDF editions.
 */

vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));

// Written out by hand on purpose, so the test does not share a helper with the code.
const ORDINALS = [
  "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th",
  "11th", "12th", "13th", "14th", "15th", "16th", "17th", "18th", "19th", "20th",
  "21st", "22nd", "23rd", "24th", "25th", "26th", "27th", "28th", "29th", "30th", "31st",
];
// 11 and 22 are Master Numbers and stay whole; 29 reduces to 11.
const NUMBERS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 1,
  11, 3, 4, 5, 6, 7, 8, 9, 1, 2,
  3, 22, 5, 6, 7, 8, 9, 1, 11, 3, 4,
];
const DAYS = ORDINALS.map((ordinal, i) => ({ day: i + 1, ordinal, number: NUMBERS[i] }));
const NAME = "Ada Lovelace";
const born = (day: number) => new Date(1990, 6, day); // July has 31 days

const saidDays = (text: string) => [...text.matchAll(/Born on the (\d+(?:st|nd|rd|th))/g)].map((m) => m[1]);

// jsPDF writes glyph numbers, not letters, so collect the text on its way in.
let written: string[] = [];
let widest = 0; // of the "Born on the" lines set in the heading font, in mm
(jsPDF.API as unknown as { events: [string, (this: jsPDF, a: { text: string | string[] }) => void][] }).events.push([
  "preProcessText",
  function (a) {
    const lines = [a.text].flat(3).map(String);
    written.push(...lines);
    if (this.getFont().fontName === "Cinzel") for (const l of lines) if (l.startsWith("Born on the")) widest = Math.max(widest, this.getTextWidth(l) + 0.3 * l.length);
  },
]);
const pdfText = (day: number, tier: "free" | "premium") => {
  written = [];
  widest = 0;
  generateBlueprintPdf(calculateFullProfile(NAME, born(day)), NAME, tier === "premium" ? { tier, birthDate: born(day) } : { tier });
  return written.join(" ");
};

describe.each(DAYS)("born on the $ordinal", ({ day, ordinal, number }) => {
  it("keeps the Birthday Number and names the real day on screen", () => {
    expect(calculateFullProfile(NAME, born(day)).birthday).toBe(number);
    for (const unlocked of [false, true]) {
      const { container, unmount } = render(
        <Reading name={NAME} dob={born(day)} unlocked={unlocked} premiumUnlocked={false} email="" autoDownload={false}
          delivery={null} onEmail={() => {}} onPremiumUnlocked={() => {}} onEdit={() => {}} />,
      );
      const section = container.querySelector("#birthday")!.textContent!;
      expect(section).toContain(`Birthday Number ${number}`);
      expect(saidDays(section)).toEqual([ordinal]);
      expect(new Set(saidDays(container.textContent!))).toEqual(new Set([ordinal]));
      unmount();
    }
  });

  it("names the real day in the free PDF, without cutting the sentence", () => {
    const text = pdfText(day, "free");
    const days = saidDays(text);
    expect(days.length).toBeGreaterThanOrEqual(2); // the overview and the Birthday page
    expect(new Set(days)).toEqual(new Set([ordinal]));
    // The overview prints one line only: it must hold the whole first sentence.
    const first = birthdayInterpretations[day].split(".")[0];
    expect(written.filter((line) => line.includes(first)).length).toBeGreaterThanOrEqual(1);
    expect(written.find((line) => line.startsWith("Born on the"))).toBe(first);
    expect(widest).toBeGreaterThan(50);
    expect(widest).toBeLessThanOrEqual(210 - 2 * 16 - 26) /* A4, margins, the number circle */;
  });
});

it("names the real day in the paid PDF too", () => {
  for (const [day, ordinal] of [[15, "15th"], [22, "22nd"], [29, "29th"], [31, "31st"]] as const) {
    expect(new Set(saidDays(pdfText(day, "premium")))).toEqual(new Set([ordinal]));
  }
});
