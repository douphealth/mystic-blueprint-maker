import { describe, expect, it } from "vitest";
import { jsPDF } from "jspdf";
import { generateBlueprintPdf } from "../lib/blueprintPdf";
import { calculateFullProfile } from "../lib/numerology";
import { FREE_PAGE_COUNT, PREMIUM_PAGE_COUNT } from "../lib/editions";

/**
 * No two pieces of text on the same line of a page may run into each other.
 * Three pages of the Premium Edition did (the first paid page among them):
 * a tracked label was wider than the column next to it.
 */
type Piece = { page: number; x: number; y: number; w: number; s: string };
let pieces: Piece[] = [];

const api = (jsPDF as unknown as { API: { events: unknown[] } }).API;
api.events.push(["initialized", function (this: Record<string, any>) {
  const draw = this.text;
  this.text = (s: string | string[], x: number, y: number, o?: { align?: string }) => {
    const space = this.getCharSpace() ?? 0;
    [s].flat().forEach((line, n) => {
      // getTextWidth() is wrong while letter-spacing is set, so measure without it and add it back.
      this.setCharSpace(0);
      const w = this.getTextWidth(line) + space * Math.max(0, line.length - 1);
      this.setCharSpace(space);
      const left = o?.align === "right" ? x - w : o?.align === "center" ? x - w / 2 : x;
      if (line.trim()) pieces.push({ page: this.getCurrentPageInfo().pageNumber, x: left, y: y + (n * this.getLineHeight()) / this.internal.scaleFactor, w, s: line });
    });
    return draw.call(this, s, x, y, o);
  };
}]);

const people: [string, Date][] = [
  ["Jane Sample", new Date(1990, 5, 21)],
  ["Alexandria Montgomery Wellington", new Date(1984, 10, 29)],
  ["Bo Li", new Date(2001, 1, 2)],
  ["Christopher Example", new Date(1975, 11, 22)],
  ["Zoë Señora-Nuñez", new Date(1992, 1, 29)],
  ["Maximiliana Christodoulopoulos-Featherstonehaugh Papadopoulou", new Date(1999, 8, 29)],
];

describe("text in the PDF does not run into other text", () => {
  it.each(["free", "premium"] as const)("%s edition", (tier) => {
    const found = new Set<string>();
    for (const [name, dob] of people) {
      pieces = [];
      const doc = generateBlueprintPdf(calculateFullProfile(name, dob), name, tier === "premium" ? { tier, birthDate: dob } : { tier });
      expect(doc.getNumberOfPages()).toBe(tier === "premium" ? PREMIUM_PAGE_COUNT : FREE_PAGE_COUNT);
      expect(pieces.length).toBeGreaterThan(200);
      const byPage = new Map<number, Piece[]>();
      for (const p of pieces) byPage.set(p.page, [...(byPage.get(p.page) ?? []), p]);
      for (const p of pieces) if (p.x < 5 || p.x + p.w > 205) found.add(`p${p.page} off the page: "${p.s}"`);
      for (const [page, list] of byPage)
        for (let i = 0; i < list.length; i++)
          for (let j = i + 1; j < list.length; j++) {
            const [a, b] = [list[i], list[j]];
            if (Math.abs(a.y - b.y) > 1.2 || (a.s === b.s && a.x === b.x)) continue;
            if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.3) found.add(`p${page} "${a.s}" / "${b.s}"`);
          }
    }
    expect([...found]).toEqual([]);
  });
});
