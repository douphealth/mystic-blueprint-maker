import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/lib/premiumApi", async (real) => ({
  ...(await real<typeof import("../lib/premiumApi")>()),
  startCheckout: vi.fn(async () => ({ mode: "session", url: "#pay" })),
}));

import PremiumPaywall from "../components/PremiumPaywall";
import { generateBlueprintPdf } from "../lib/blueprintPdf";
import { calculateFullProfile } from "../lib/numerology";

const back = (persisted: boolean) => act(async () => {
  window.dispatchEvent(Object.assign(new Event("pageshow"), { persisted }));
});

describe("coming back from Stripe without paying", () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("gives the buy button back when the browser shows the page as it was left", async () => {
    render(<PremiumPaywall email="buyer@example.com" />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /unlock the complete mystical blueprint/i })); });
    expect((screen.getByRole("button", { name: /processing/i }) as HTMLButtonElement).disabled).toBe(true);
    await back(true);
    expect((screen.getByRole("button", { name: /unlock the complete mystical blueprint/i }) as HTMLButtonElement).disabled).toBe(false);
  });
});

const days = Array.from({ length: 365 }, (_, i) => new Date(1990, 0, 1 + i));

describe("the words for the Personal Year", () => {
  it.each([[8, "an 8 year"], [11, "an 11 year"], [22, "a 22 year"], [33, "a 33 year"], [6, "a 6 year"]])("%i", (personalYear, words) => {
    const birthDate = days.find((d) => calculateFullProfile("Jane Sample", d).personalYear === personalYear);
    if (!birthDate) return; // no birthday has this number in the current year
    const doc = generateBlueprintPdf(calculateFullProfile("Jane Sample", birthDate), "Jane Sample", { tier: "premium", birthDate });
    expect(doc.getNumberOfPages()).toBeGreaterThan(50);
    expect(yearLines.join("\n")).toContain(words);
    expect(yearLines.join("\n")).not.toMatch(/\ba (8|11)\b|\ban (22|33|6)\b/);
    yearLines.length = 0;
  });
});

// Every line the PDF engine draws that names a "… year".
const yearLines: string[] = [];
import { jsPDF } from "jspdf";
(jsPDF as unknown as { API: { events: unknown[] } }).API.events.push(["initialized", function (this: { text: (...a: unknown[]) => unknown }) {
  const draw = this.text;
  this.text = (...a: unknown[]) => { [a[0]].flat().forEach((l) => { if (/\ban? \d+ year\b/.test(String(l))) yearLines.push(String(l)); }); return draw.apply(this, a); };
}]);
