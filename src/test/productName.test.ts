import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PREMIUM_EDITION } from "../lib/editions";
import { premiumFileName } from "../components/PremiumPdfButton";
import { blueprintFileName } from "../components/FreePdfButton";

const root = resolve(__dirname, "../..");
const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === "test" ? [] : files(join(dir, e.name))) : /\.(tsx?|html|txt)$/.test(e.name) ? [join(dir, e.name)] : [],
  );

/** Source without comments, on one line: what is left can reach a reader. */
const readable = (file: string) =>
  readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s+/g, " ");

describe("the name of the product", () => {
  it("is the one on the Stripe checkout", () => {
    expect(PREMIUM_EDITION.name).toBe("Complete Mystical Blueprint");
    expect(premiumFileName("Jane Sample")).toBe("Jane-Sample-complete-mystical-blueprint.pdf");
    // two files in one download folder must not look alike
    expect(blueprintFileName("Jane Sample")).toBe("Jane-Sample-free-life-path-blueprint.pdf");
  });

  it("is used everywhere; the old name stays only where it helps somebody recognise an older email", () => {
    const found = [...files(join(root, "src")), ...files(join(root, "public")), join(root, "index.html")]
      .flatMap((f) => (readable(f).match(/.{0,40}premium edition.{0,30}/gi) ?? []).map((m) => `${relative(root, f).replace(/\\/g, "/")}: ${m}`));
    expect(found.map((f) => f.split(":")[0])).toEqual(["src/components/RestorePurchase.tsx", "src/pages/Terms.tsx"]);
    expect(found[0]).toContain("earlier name, Premium Edition");
    expect(found[1]).toContain("called Premium Edition before");
  });
});
