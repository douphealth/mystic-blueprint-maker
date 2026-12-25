// ---------------------------------------------------------------------------
// Premium edition page builders.
//
// These live outside blueprintPdf.ts on purpose. The free workbook's layout was
// verified pixel-by-pixel against a measuring harness (see _qa_layout.py), and
// restructuring that file to share code would have put a verified artifact at
// risk. Instead blueprintPdf.ts assembles a `PdfKit` — a bundle of the drawing
// primitives it already defines — and hands it here.
//
// The premium edition is a strict superset of the free one: same core, plus
// roughly thirty-five additional pages of depth.
// ---------------------------------------------------------------------------

import type jsPDF from "jspdf";
import type { NumerologyProfile } from "./numerology";
import {
  shadowProfiles,
  relationshipSignatures,
  careerVectors,
  moneyArchetypes,
  luckyCodes,
  affirmations,
  pinnacleReadings,
  challengeReadings,
  growthPrompts,
  luckyCodeDisclaimer,
} from "./premiumContent";

export type RGB = [number, number, number];

export interface PdfKit {
  doc: jsPDF;
  PAGE_W: number;
  PAGE_H: number;
  M: number;
  CW: number;
  BOTTOM: number;
  PT2MM: number;
  FONT: { display: string; body: string; ui: string };
  // shared content tables, handed over rather than imported so that
  // premiumPdf.ts never has to import from blueprintPdf.ts (which imports this
  // module back, and a cycle here would be resolved at an unpredictable time)
  monthlyFocus: Record<number, { theme: string; do: string; avoid: string; ritual: string }>;
  numberPrinciples: Record<number, string[]>;
  C: {
    CREAM: RGB; CREAM_2: RGB; INK: RGB; INK_SOFT: RGB; INK_FAINT: RGB;
    GOLD: RGB; GOLD_DEEP: RGB; GOLD_LIGHT: RGB; MIDNIGHT: RGB;
    PEARL: RGB; PEARL_DIM: RGB; RULE: RGB; RULE_SOFT: RGB; ROSE: RGB; PURPLE: RGB;
  };
  y: number;
  font(fam: string, style: "normal" | "bold" | "italic", size: number, color: RGB, space?: number): void;
  textAt(s: string, x: number, yy: number, align?: "left" | "center" | "right"): void;
  para(s: string, size?: number, color?: RGB, style?: "normal" | "bold" | "italic", indent?: number, lead?: number, fam?: string): number;
  eyebrow(s: string, color?: RGB, indent?: number): void;
  h(s: string, size?: number, color?: RGB, indent?: number, lead?: number): number;
  rule(w?: number, color?: RGB, indent?: number, weight?: number): void;
  ornRule(width?: number, color?: RGB): void;
  box(x: number, top: number, w: number, ht: number, fill: RGB | null, stroke: RGB | null, r?: number): void;
  medal(value: number | string, cx: number, cy: number, r: number, dark?: boolean): void;
  fitText(s: string, fam: string, style: "normal" | "bold" | "italic", startSize: number, maxW: number, color: RGB, space?: number): number;
  writeLines(count: number, indent?: number, gap?: number, width?: number): void;
  notes(label: string, hint?: string, most?: number): void;
  checkbox(x: number, top: number, s?: number): void;
  bullet(x: number, top: number, color?: RGB): void;
  compass(cx: number, cy: number, r: number): void;
  newPage(kind?: "cream" | "dark", nextSection?: string): void;
  footer(dark?: boolean): void;
  ensure(needed: number, kind?: "cream" | "dark"): void;
  fullPageTitle(kicker: string, title: string, lede?: string): void;
  card(x: number, top: number, w: number, label: string, body: string, accent?: RGB, labelColor?: RGB): void;
}

// ---------------------------------------------------------------------------
// small local helpers
// ---------------------------------------------------------------------------

/** open a fresh content page with the standard masthead */
function sectionPage(kit: PdfKit, section: string, kicker: string, title: string, lede?: string) {
  kit.newPage("cream", section);
  kit.fullPageTitle(kicker, title, lede);
  kit.y += 3;
}

/**
 * A labelled paragraph block: small caps label, then body text, with a rule
 * underneath so long pages stay scannable.
 */
function labelled(kit: PdfKit, label: string, body: string, color?: RGB, gap = 3.4) {
  kit.ensure(22);
  kit.eyebrow(label, color ?? kit.C.GOLD_DEEP);
  kit.para(body, 10.2, kit.C.INK_SOFT, "normal", 0, 1.44);
  kit.y += gap;
}

/**
 * a two-column labelled pair, used heavily in the shadow and career pages.
 *
 * The card is filled first and the text drawn once on top. An earlier version
 * drew the text, painted the card over it, then redrew the text — which left
 * two copies of every string in the content stream. The duplicate is invisible
 * while the fill covers it exactly, but it doubles the text objects and any
 * rounding in the card's corners lets a ghost of the first copy show through.
 */
function pairRow(kit: PdfKit, left: [string, string], right: [string, string], accent?: RGB) {
  const colW = (kit.CW - 5) / 2;
  const LINE = 9.5 * kit.PT2MM * 1.42;
  const textW = colW - 7;

  // the font must be active before measuring, or splitTextToSize wraps against
  // whatever face the previous block left behind
  kit.font(kit.FONT.body, "normal", 9.5, kit.C.INK_SOFT, 0);
  const leftLines = kit.doc.splitTextToSize(left[1], textW) as string[];
  const rightLines = kit.doc.splitTextToSize(right[1], textW) as string[];

  const cardH = Math.max(8.4 + leftLines.length * LINE, 8.4 + rightLines.length * LINE) + 4.4;
  kit.ensure(cardH + 6);
  const top = kit.y;

  kit.box(kit.M, top, colW, cardH, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
  kit.box(kit.M + colW + 5, top, colW, cardH, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);

  const blocks: [[string, string], number, string[]][] = [
    [left, kit.M + 3.5, leftLines],
    [right, kit.M + colW + 8.5, rightLines],
  ];
  blocks.forEach(([[label], x, lines]) => {
    kit.font(kit.FONT.ui, "bold", 5.9, accent ?? kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(label.toUpperCase(), x, top + 3.6);
    kit.font(kit.FONT.body, "normal", 9.5, kit.C.INK_SOFT, 0);
    lines.forEach((ln, i) => kit.doc.text(ln, x, top + 8.6 + i * LINE));
  });

  kit.y = top + cardH + 5;
}

/** a write-in block with a heading and ruled lines */
function writeIn(kit: PdfKit, label: string, lines = 3, hint?: string) {
  kit.ensure(14 + lines * 7.4);
  kit.eyebrow(label, kit.C.GOLD_DEEP);
  if (hint) {
    kit.font(kit.FONT.body, "italic", 8.8, kit.C.INK_FAINT, 0);
    (kit.doc.splitTextToSize(hint, kit.CW) as string[]).forEach((ln, i) =>
      kit.doc.text(ln, kit.M, kit.y + i * (8.8 * kit.PT2MM * 1.36)),
    );
    kit.y += (kit.doc.splitTextToSize(hint, kit.CW) as string[]).length * (8.8 * kit.PT2MM * 1.36) + 1;
  }
  kit.writeLines(lines);
  kit.y += 3;
}

/** a full-width tinted callout with a left accent bar */
function callout(kit: PdfKit, label: string, body: string, accent?: RGB, barW = 1.1) {
  const col = accent ?? kit.C.GOLD;
  kit.ensure(30);
  kit.font(kit.FONT.body, "normal", 9.8, kit.C.INK_SOFT, 0);
  const lines = kit.doc.splitTextToSize(body, kit.CW - 10) as string[];
  const ht = 11 + lines.length * (9.8 * kit.PT2MM * 1.44) + 3;
  kit.box(kit.M, kit.y, kit.CW, ht, kit.C.CREAM_2, col, 1.6);
  kit.doc.setFillColor(col[0], col[1], col[2]);
  kit.doc.rect(kit.M, kit.y, barW, ht, "F");
  kit.font(kit.FONT.ui, "bold", 6.0, kit.C.GOLD_DEEP, 0.9);
  kit.doc.text(label.toUpperCase(), kit.M + 4, kit.y + 6.2);
  kit.font(kit.FONT.body, "normal", 9.8, kit.C.INK_SOFT, 0);
  lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 4, kit.y + 11.4 + i * (9.8 * kit.PT2MM * 1.44)));
  kit.y += ht + 5;
}

// ---------------------------------------------------------------------------
// Section 1 — the inner architecture
// ---------------------------------------------------------------------------

export function premiumInnerArchitecture(kit: PdfKit, profile: NumerologyProfile, name: string) {
  sectionPage(
    kit,
    "Part Two · The Deep Layer",
    "Section One",
    "Your Inner Architecture",
    "The six numbers are not six separate readings. They are three pairs, and the tension between the pairs is what you notice in daily life.",
  );

  const same = profile.lifePath === profile.soulUrge;
  const whose = `${name}'${/s$/i.test(name) ? "" : "s"}`;
  kit.para(
    "Six separate descriptions are hard to use. This section puts them in three groups. " +
      (!profile.soulUrge
        ? `This name has no vowels, so it has no Soul Urge number, and the third group rests on the Personal Year alone.`
        : same
          ? `${whose} Life Path and Soul Urge are the same number, ${profile.lifePath}. What you are learning and what you privately want speak with one voice here. That makes this theme louder than any other in the book, and its shadow easier to overlook.`
          : `${whose} Life Path ${profile.lifePath} and Soul Urge ${profile.soulUrge} are different numbers, so this book treats them as two voices: what you are learning, and what you privately want. They will not always agree, and that is not an error in the calculation.`),
    10.4,
  );
  kit.y += 5;

  kit.eyebrow("The three tensions", kit.C.GOLD_DEEP);
  kit.y += 1.4;

  const axes: [string, string, string, RGB][] = [
    [
      "Identity",
      `Life Path ${profile.lifePath} · Birthday ${profile.birthday}`,
      "What you are learning to become. It comes from your birth date alone and has nothing to do with your name.",
      kit.C.PURPLE,
    ],
    [
      "Expression",
      `Expression ${profile.expression} · Personality ${profile.personality}`,
      "How you work in the world: your abilities, what you make with them, and the impression you leave.",
      kit.C.GOLD_DEEP,
    ],
    [
      "Desire",
      `${profile.soulUrge ? `Soul Urge ${profile.soulUrge} · ` : ""}Personal Year ${profile.personalYear}`,
      `What you privately need in order to feel satisfied, together with the theme tradition gives to ${profile.year}.`,
      kit.C.ROSE,
    ],
  ];

  axes.forEach(([label, nums, body, col]) => {
    kit.ensure(30);
    const top = kit.y;
    kit.font(kit.FONT.body, "normal", 9.6, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(body, kit.CW - 76) as string[];
    const ht = Math.max(20, 9 + lines.length * (9.6 * kit.PT2MM * 1.42) + 4);
    kit.box(kit.M, top, kit.CW, ht, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.doc.setFillColor(col[0], col[1], col[2]);
    kit.doc.rect(kit.M, top, 1.1, ht, "F");
    kit.font(kit.FONT.display, "bold", 10.4, kit.C.INK, 0.3);
    kit.doc.text(label, kit.M + 4.5, top + 7);
    kit.font(kit.FONT.ui, "bold", 5.8, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(nums.toUpperCase(), kit.M + 4.5, top + 12);
    kit.font(kit.FONT.body, "normal", 9.6, kit.C.INK_SOFT, 0);
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 71, top + 7.6 + i * (9.6 * kit.PT2MM * 1.42)));
    kit.y = top + ht + 4;
  });

  kit.y += 2;
  callout(
    kit,
    "How to read this workbook",
    "Read the tension, not the number. When something keeps frustrating you, look first at the place where your Identity and your Desire pull in different directions. The Shadow section that follows gives you a way to write it down.",
    kit.C.GOLD,
  );

  kit.notes("In my own words", same || !profile.soulUrge ? "Where does this number show itself most clearly in my daily life?" : "Where do my Life Path and my Soul Urge pull in different directions in daily life?");

  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 2 — deep shadow pattern analysis
// ---------------------------------------------------------------------------

export function premiumShadowAnalysis(kit: PdfKit, profile: NumerologyProfile, name: string) {
  sectionPage(
    kit,
    "Part Two · Shadow Patterns",
    "Section Two",
    "Deep Shadow Pattern Analysis",
    "Your shadow is not the opposite of your strengths. It is those same strengths running without supervision.",
  );

  kit.para(
    "Each number carries a distortion that only appears under load. The distortion is not random — it is the usual way the gift goes wrong. An independent person becomes controlling when they feel cornered. A peaceful person disappears when the room gets tense. Neither is a character flaw; both are a strength used too much because nothing else came to mind.",
    10.4,
  );
  kit.y += 4;

  kit.eyebrow("The shadow loop", kit.C.ROSE);
  kit.y += 1.4;
  kit.para(
    "This book describes every shadow in the same four stages. Stage two is the easiest place to interrupt the loop, so the skill is to notice which stage you are in.",
    10.2,
  );
  kit.y += 3;

  const loop: [string, string][] = [
    ["The trigger", "A repeated emotion or situation. Usually small, usually familiar, usually the same one as last time."],
    ["The coping move", "What you actually do about it. This is the interruption point. Everything before it is information."],
    ["The cost", "What the coping move takes from you — time, trust, energy, or a relationship you wanted to keep."],
    ["The mature response", "What this looks like when you are resourced, honest, and not in a hurry."],
  ];
  loop.forEach(([label, body], i) => {
    kit.ensure(16);
    kit.medal(String(i + 1), kit.M + 3.4, kit.y + 2, 3.1);
    kit.font(kit.FONT.ui, "bold", 6.0, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(label.toUpperCase(), kit.M + 9.4, kit.y);
    kit.y += 3.8;
    kit.para(body, 9.8, kit.C.INK_SOFT, "normal", 9.4, 1.42);
    kit.y += 3.2;
  });

  // ---- the core shadows, in full ------------------------------------------
  const coreShadows: [string, number, string][] = [
    ["Life Path", profile.lifePath, "The deepest and slowest-moving pattern. Numerology treats this as a lifelong shadow theme that tends to return in subtler forms."],
    ["Expression", profile.expression, "The shadow of your capability. It shows up in how you work, not in how you feel — which is why other people often see it before you do."],
  ];

  coreShadows.forEach(([label, num, note], idx) => {
    const s = shadowProfiles[num];
    if (!s) return;
    if (idx > 0 && num === profile.lifePath) {
      // one number in both places: the same page twice would be filler
      kit.footer();
      kit.newPage("cream", "Part Two · Shadow Patterns");
      kit.fullPageTitle("Section Two", `${s.loop}, Twice`, `Your Life Path and your Expression are both ${num}, so the loop on the previous page has two doors into your life: how you grow, and how you work.`);
      kit.y += 3;
      kit.para("When two of your main numbers are the same, there is no second voice to balance the first. That can be a strength: you rarely send mixed signals. It also means nobody inside the room argues when the loop starts. Use this page to see where it runs most often.", 10.2);
      kit.y += 5;
      writeIn(kit, "How the loop looks at work", 4, "One recent situation. What happened first, and what did I do?");
      writeIn(kit, "How it looks outside work", 4, "At home, with friends, or with money and time.");
      writeIn(kit, "Which of the two costs me more", 3);
      kit.y += 1;
      callout(kit, "The practice, a second time", "Do the practice from the previous page once at work and once at home. Then compare the two. The place where it was harder is the place to begin.", kit.C.PURPLE);
      return;
    }
    if (idx > 0) {
      kit.footer();
      kit.newPage("cream", "Part Two · Shadow Patterns");
      kit.fullPageTitle("Section Two", `${label} ${num} — ${s.loop}`, note);
      kit.y += 3;
    } else {
      kit.y += 2;
      kit.eyebrow(`${label} ${num} · ${s.loop}`, kit.C.ROSE);
      kit.y += 1.4;
      kit.para(note, 9.8, kit.C.INK_FAINT, "italic");
      kit.y += 3;
    }
    pairRow(kit, ["The trigger", s.trigger], ["The coping move", s.coping], kit.C.ROSE);
    pairRow(kit, ["What it costs", s.cost], ["The mature response", s.mature], kit.C.GOLD_DEEP);
    callout(kit, "The practice", s.practice, kit.C.PURPLE);
    writeIn(kit, "Where I recognize this", idx > 0 ? 6 : 2, "Name one specific recent situation, not a general tendency.");
  });
  kit.footer();

  // ---- the remaining three ------------------------------------------------
  const otherShadows: [string, number][] = [
    ["Soul Urge", profile.soulUrge],
    ["Personality", profile.personality],
    ["Birthday", profile.birthday],
  ].filter(([, n]) => shadowProfiles[n as number]) as [string, number][];
  const quieter: Record<string, string> = {
    "Soul Urge": "Here it runs quietly, in what you want but do not say.",
    Personality: "Here it shows in how other people experience you, often before you notice it yourself.",
    Birthday: "Here it is attached to a talent, so it can easily pass for skill.",
  };
  const printed = new Map<number, string>([[profile.expression, "Expression"], [profile.lifePath, "Life Path"]]);

  kit.newPage("cream", "Part Two · Shadow Patterns");
  kit.fullPageTitle(
    "Section Two",
    "The Supporting Shadows",
    "Your Soul Urge, Personality and Birthday shadows are quieter than the two above, but they are the ones that show up in ordinary weeks.",
  );
  kit.y += 3;

  otherShadows.forEach(([label, num]) => {
    const s = shadowProfiles[num];
    kit.ensure(56);
    kit.eyebrow(`${label} ${num} · ${s.loop}`, kit.C.GOLD_DEEP);
    kit.y += 1.6;
    const before = printed.get(num);
    if (before) {
      kit.para(`This is the same number as your ${before}, so the ${s.loop.replace("The ", "")} applies here too. ${quieter[label]}`, 9.8, kit.C.INK_SOFT, "normal", 0, 1.42);
      kit.y += 0.6;
      kit.para("Where have I seen it this month?", 9.6, kit.C.INK_FAINT, "italic", 0, 1.42);
      kit.y -= 1;
      kit.writeLines(3);
      kit.y += 3;
      kit.rule(kit.CW, kit.C.RULE_SOFT, 0, 0.25);
      kit.y += 4;
      return;
    }
    printed.set(num, label);
    kit.para(`Trigger: ${s.trigger}`, 9.8, kit.C.INK, "bold", 0, 1.4);
    kit.y += 0.6;
    kit.para(`Coping move: ${s.coping}`, 9.6, kit.C.INK_SOFT, "normal", 0, 1.42);
    kit.y += 0.6;
    kit.para(`Cost: ${s.cost}`, 9.6, kit.C.INK_SOFT, "italic", 0, 1.42);
    kit.y += 0.6;
    kit.para(`Mature: ${s.mature}`, 9.6, kit.C.INK, "normal", 0, 1.42);
    kit.y += 1.2;
    kit.rule(kit.CW, kit.C.RULE_SOFT, 0, 0.25);
    kit.y += 4;
  });
  if (kit.y < 190) writeIn(kit, "The one I notice least", 5, "Which of these three would the people around me point to first?");
  kit.footer();

  // ---- the inventory worksheet -------------------------------------------
  kit.newPage("cream", "Part Two · Shadow Patterns");
  kit.fullPageTitle(
    "Section Two",
    "The Shadow Inventory",
    "Fill this in from memory now, and again in thirty days. Then compare the two.",
  );
  kit.y += 3;
  kit.para(
    "Patterns become visible through repetition. Write down the last times your pattern ran, up to six. If you cannot remember any, leave the page open and fill it in as you notice them.",
    10.2,
  );
  kit.y += 4;

  const hdrW = kit.CW;
  const colXs = [kit.M + 3, kit.M + 34, kit.M + 74, kit.M + 114];
  kit.ensure(12);
  kit.font(kit.FONT.ui, "bold", 5.8, kit.C.GOLD_DEEP, 0.85);
  ["#", "Trigger", "What I did", "What it cost"].forEach((h, i) => kit.doc.text(h.toUpperCase(), colXs[i], kit.y));
  kit.y += 2.4;
  kit.rule(hdrW, kit.C.GOLD, 0, 0.4);
  kit.y += 4;

  for (let i = 0; i < 6; i++) {
    kit.ensure(18);
    kit.medal(String(i + 1), kit.M + 4.4, kit.y + 5, 2.9);
    kit.writeLines(3, 30, 7.4, kit.CW - 30);
    kit.y += 5.6;
  }
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 3 — relationship compatibility map
// ---------------------------------------------------------------------------

export function premiumRelationship(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const sig = relationshipSignatures[profile.lifePath];
  sectionPage(
    kit,
    "Part Two · Relationships",
    "Section Three",
    "The Relationship Map",
    "What you need, what you give, what you fear, and who you keep attracting — read from your Life Path.",
  );

  kit.para(
    "Compatibility in numerology is not a score out of ten. Two numbers that 'clash' can build something neither could build alone, and two numbers that 'harmonize' can agree themselves into stagnation. The use of a page like this is to give the two of you something to talk about.",
    10.4,
  );
  kit.y += 5;

  kit.eyebrow(`Your relationship signature · Life Path ${profile.lifePath}`, kit.C.ROSE);
  kit.y += 1.6;

  const rows: [string, string][] = [
    ["What you need", sig.needs],
    ["What you give", sig.gives],
    ["What you fear", sig.fears],
    ["Who you attract", sig.attracts],
    ["Your recurring friction", sig.friction],
  ];
  rows.forEach(([label, body]) => {
    kit.ensure(20);
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(label.toUpperCase(), kit.M, kit.y + 3.4);
    kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(body, kit.CW - 58) as string[];
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 58, kit.y + 3.4 + i * (9.9 * kit.PT2MM * 1.42)));
    kit.y += Math.max(7, lines.length * (9.9 * kit.PT2MM * 1.42)) + 4.4;
    kit.rule(kit.CW, kit.C.RULE_SOFT, 0, 0.2);
    kit.y += 3.4;
  });

  kit.y += 1;
  callout(
    kit,
    "The pattern worth watching",
    "Read the last line above once more. It is not a prediction. It is the habit this number is said to fall into when nobody is paying attention, so the useful question is when it last happened.",
    kit.C.ROSE,
  );
  writeIn(kit, "When it last happened", 3, "And what would I say, now that it is over?");
  kit.footer();

  // ---- the pairing table --------------------------------------------------
  kit.newPage("cream", "Part Two · Relationships");
  kit.fullPageTitle(
    "Section Three",
    `Life Path ${profile.lifePath} With Every Life Path`,
    "What each number is said to need from a partner. The small labels are this workbook's own shorthand, set by simple arithmetic and nothing else: they are a way to start talking, not a verdict on anybody.",
  );
  kit.y += 2;

  const harmony = (a: number, b: number) => {
    const base = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const norm = (n: number) => (n === 11 ? 2 : n === 22 ? 4 : n === 33 ? 6 : n);
    const x = norm(a);
    const yv = norm(b);
    if (x === yv) return "mirror";
    if (base.includes(x) && base.includes(yv) && (x + yv) % 3 === 0) return "supportive";
    if (Math.abs(x - yv) === 1) return "catalytic";
    return "growth";
  };
  const KIND: Record<string, { label: string; col: RGB }> = {
    mirror: { label: "Mirror", col: kit.C.GOLD_DEEP },
    supportive: { label: "Supportive", col: kit.C.PURPLE },
    catalytic: { label: "Catalytic", col: kit.C.ROSE },
    growth: { label: "Growth", col: kit.C.INK_FAINT },
  };

  // All twelve rows have to land on one page. At the original row height the
  // twelfth orphaned onto a page of its own, which read as a printing error.
  const LINE = 9.2 * kit.PT2MM * 1.38;
  const others = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
  const textW = kit.CW - 62;
  const measured = others.map((other) => {
    const body = relationshipSignatures[other]?.needs ?? "";
    kit.font(kit.FONT.body, "normal", 9.2, kit.C.INK_SOFT, 0);
    return { other, body, lines: kit.doc.splitTextToSize(body, textW) as string[] };
  });

  const key = "Mirror: the same number.  Supportive: together they make a multiple of three.  Catalytic: a neighboring number.  Growth: the rest.";
  kit.para(key, 9, kit.C.INK_FAINT, "normal", 0, 1.35);
  kit.y += 1.6;

  measured.forEach(({ other, lines }) => {
    const k = KIND[harmony(profile.lifePath, other)];
    const ht = Math.max(12.6, 5.4 + lines.length * LINE + 2);
    kit.ensure(ht + 2.6);
    const top = kit.y;
    kit.box(kit.M, top, kit.CW, ht, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.medal(String(other), kit.M + 8, top + ht / 2, 4.6);
    kit.font(kit.FONT.ui, "bold", 5.4, k.col, 0.75);
    kit.doc.text(k.label.toUpperCase(), kit.M + 15, top + 5.2);
    kit.font(kit.FONT.body, "normal", 9.2, kit.C.INK_SOFT, 0);
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 52, top + 6 + i * LINE));
    kit.y = top + ht + 2.6;
  });
  kit.footer();

  // ---- red flags and the audit -------------------------------------------
  kit.newPage("cream", "Part Two · Relationships");
  kit.fullPageTitle(
    "Section Three",
    "Red Flags, Green Lights, And The Audit",
    "Two short checklists for any close relationship, whatever the numbers say, and two questions to answer in writing.",
  );
  kit.y += 3;

  kit.eyebrow("Green lights — good signs in anyone close to you", kit.C.PURPLE);
  kit.y += 1.6;
  const greens = [
    "Can hear a boundary without treating it as a rejection.",
    "Says what they mean the first time, so you are not decoding.",
    "Has a life you are not required to rescue.",
    "Can be wrong out loud without collapsing or counter-attacking.",
    "Is glad when something goes well for you.",
    "Repairs after conflict instead of storing it.",
  ];
  greens.forEach((g) => {
    kit.ensure(9);
    kit.checkbox(kit.M, kit.y - 2.4);
    kit.para(g, 9.8, kit.C.INK_SOFT, "normal", 5.4, 1.4);
    kit.y += 0.8;
  });
  kit.y += 3;

  kit.eyebrow("Red flags — easy to miss when you like someone", kit.C.ROSE);
  kit.y += 1.6;
  const reds = [
    "They are only generous when they are being watched.",
    "You are consistently the one who adjusts.",
    "Their calm depends on you not raising something.",
    "You have explained the same boundary more than twice.",
    "You feel more like a function than a person in the relationship.",
    "You are managing their feelings instead of sharing yours.",
  ];
  reds.forEach((g) => {
    kit.ensure(9);
    kit.checkbox(kit.M, kit.y - 2.4);
    kit.para(g, 9.8, kit.C.INK_SOFT, "normal", 5.4, 1.4);
    kit.y += 0.8;
  });
  kit.y += 4;

  writeIn(kit, "The honest audit", 3, "Which of these did I recognize in a current or recent relationship, and what did I tell myself about it?");
  writeIn(kit, "The conversation I am avoiding", 4, "The sentence I would say if I trusted the relationship could hold it.");
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 4 — career and purpose alignment
// ---------------------------------------------------------------------------

export function premiumCareer(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const cv = careerVectors[profile.expression] ?? careerVectors[1];
  const cvLife = careerVectors[profile.lifePath] ?? careerVectors[1];

  sectionPage(
    kit,
    "Part Two · Career & Purpose",
    "Section Four",
    "Career & Purpose Alignment",
    "Your Expression number describes how you are built to produce. Your Life Path describes what the producing is for.",
  );

  kit.para(
    `These are two different questions. ${name}'${/s$/i.test(name) ? "" : "s"} Expression ${profile.expression} is the machinery — the way you solve problems and what kind of output feels natural. The Life Path ${profile.lifePath} is the purpose the machinery serves. Work that matches only the first can feel skilled but hollow. Work that matches only the second can feel meaningful but tiring.`,
    10.4,
  );
  kit.y += 5;

  kit.eyebrow(`Expression ${profile.expression} · how you are built to work`, kit.C.GOLD_DEEP);
  kit.y += 1.6;
  const exprRows: [string, string][] = [
    ["Environments", cv.environments],
    ["Roles", cv.roles],
    ["Industries", cv.industries],
    ["Avoid", cv.avoid],
  ];
  exprRows.forEach(([label, body]) => {
    kit.ensure(18);
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(label.toUpperCase(), kit.M, kit.y + 3.2);
    kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(body, kit.CW - 34) as string[];
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 34, kit.y + 3.2 + i * (9.9 * kit.PT2MM * 1.42)));
    kit.y += Math.max(7, lines.length * (9.9 * kit.PT2MM * 1.42)) + 3.6;
  });

  kit.y += 2;
  kit.eyebrow(`Life Path ${profile.lifePath} · what the work is for`, kit.C.PURPLE);
  kit.y += 1.6;
  if (profile.lifePath === profile.expression) {
    kit.para("Your Life Path is the same number, so the list above answers both questions. That makes a good match easy to recognize, and it makes the blind spot easy to miss: the work this number never mentions and you enjoy anyway.", 9.9, kit.C.INK_SOFT);
    kit.y += 4;
    writeIn(kit, "Work I enjoy that is not on the list", 3);
    writeIn(kit, "What that says about the list", 2);
  }
  const lifeRows: [string, string][] = profile.lifePath === profile.expression ? [] : [
    ["Environments", cvLife.environments],
    ["Roles", cvLife.roles],
    ["Avoid", cvLife.avoid],
  ];
  lifeRows.forEach(([label, body]) => {
    kit.ensure(18);
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.PURPLE, 0.85);
    kit.doc.text(label.toUpperCase(), kit.M, kit.y + 3.2);
    kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(body, kit.CW - 34) as string[];
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 34, kit.y + 3.2 + i * (9.9 * kit.PT2MM * 1.42)));
    kit.y += Math.max(7, lines.length * (9.9 * kit.PT2MM * 1.42)) + 3.6;
  });
  kit.notes("What I would add or cross out", "Which of these lines is true of my work today, and which one is not?");
  kit.footer();

  // ---- business models + fit grid ----------------------------------------
  kit.newPage("cream", "Part Two · Career & Purpose");
  kit.fullPageTitle(
    "Section Four",
    "Three Ways Of Working To Consider",
    "Not job titles, but structures. Use them to think with; they are not career, business, or financial advice.",
  );
  kit.y += 3;

  cv.models.forEach((m, i) => {
    kit.ensure(30);
    const top = kit.y;
    kit.box(kit.M, top, kit.CW, 24, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.medal(String(i + 1), kit.M + 9, top + 12, 5.6);
    kit.font(kit.FONT.display, "bold", 11.6, kit.C.INK, 0.3);
    kit.doc.text(m, kit.M + 19, top + 9);
    kit.font(kit.FONT.body, "normal", 9.4, kit.C.INK_SOFT, 0);
    const note =
      i === 0
        ? "Often the simplest place to start, because it uses what you already know."
        : i === 1
          ? "Usually slower to build. Worth a look if you like to stay with one thing for a long time."
          : "The largest of the three in scope, and the one that most needs other people.";
    (kit.doc.splitTextToSize(note, kit.CW - 24) as string[]).forEach((ln, k) =>
      kit.doc.text(ln, kit.M + 19, top + 14.6 + k * (9.4 * kit.PT2MM * 1.4)),
    );
    kit.y = top + 28;
  });

  kit.y += 3;
  kit.eyebrow("The fit grid — score the opportunity you are currently considering", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para(
    "Score each line from 1 (nothing like me) to 5 (exactly like me). The total matters less than the lowest line. Start there, and ask what would have to change.",
    9.8,
    kit.C.INK_FAINT,
    "italic",
  );
  kit.y += 3;

  const fitRows = [
    "The daily work matches how I naturally solve problems.",
    "The environment matches the pace and structure I need.",
    "Success in this role would use my strongest natural ability.",
    "I would not have to perform a personality I do not have.",
    "The outcome of this work means something to me beyond income.",
    "The people around me would want me to do well, not only to fit in.",
    "I would still choose this if nobody ever knew I had done it.",
  ];
  fitRows.forEach((r) => {
    kit.ensure(13);
    kit.bullet(kit.M + 1.4, kit.y - 1.2);
    kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(r, kit.CW - 26) as string[];
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 5.4, kit.y + i * (9.7 * kit.PT2MM * 1.4)));
    kit.font(kit.FONT.ui, "bold", 6.0, kit.C.GOLD_DEEP, 0.8);
    kit.doc.text("__ / 5", kit.M + kit.CW - 14, kit.y);
    kit.y += lines.length * (9.7 * kit.PT2MM * 1.4) + 4.4;
  });
  kit.y += 2;
  writeIn(kit, "The lowest line, and what would have to change", 4);
  kit.footer();

  // ---- purpose statement builder -----------------------------------------
  kit.newPage("cream", "Part Two · Career & Purpose");
  kit.fullPageTitle(
    "Section Four",
    "The Purpose Statement Builder",
    "One sentence about who you help and how, built from things you have already done.",
  );
  kit.y += 3;
  kit.para(
    "You do not need a single moment of clarity for this. Start with evidence: the things you have already done that left you with more energy than you started with. Build the sentence from memory, not from aspiration.",
    10.2,
  );
  kit.y += 4;

  writeIn(kit, "Three things I have done that produced energy, not just money", 4, "Be specific. What were you actually doing in those moments?");
  writeIn(kit, "The problem I keep being asked to solve", 2, "What do people consistently bring to you, even when it is not your job?");
  writeIn(kit, "The person I am best equipped to help", 2, "Not everyone. The specific person whose situation matches your own history.");

  kit.y += 1;
  callout(
    kit,
    "Draft the sentence",
    "I help [specific person] to [specific outcome] by [the way I naturally work], because I have already lived through [the thing that taught me how].",
    kit.C.PURPLE,
  );
  writeIn(kit, "My draft", 3);
  kit.footer();

  // ---- testing the statement ---------------------------------------------
  kit.newPage("cream", "Part Two · Career & Purpose");
  kit.fullPageTitle(
    "Section Four",
    "Testing The Statement",
    "Four questions to find out where your sentence is still vague.",
  );
  kit.y += 3;
  kit.para(
    "It is easy to write a sentence that sounds true, and harder to write one you can check. These questions are not motivational. Each one looks for a different kind of vagueness.",
    10.2,
  );
  kit.y += 5;

  [
    "Could a competitor say the same sentence without lying? If yes, it is not specific enough.",
    "Does it name a person, or a category? It is easier to help a person.",
    "Does it name a result that this person would recognize as useful?",
    "Could I deliver this tomorrow with what I already have? If not, what exactly is missing?",
  ].forEach((q, i) => {
    kit.ensure(22);
    kit.medal(String(i + 1), kit.M + 3.4, kit.y - 0.6, 3.3);
    kit.para(q, 10, kit.C.INK_SOFT, "normal", 10, 1.44);
    kit.y -= 2.4;
    kit.writeLines(2, 10, 7.4, kit.CW - 10);
    kit.y += 6;
  });

  kit.y += 2;
  writeIn(kit, "My sentence, after the four tests", 4);

  kit.y += 1;
  callout(
    kit,
    "The standard to aim for",
    "A statement that survives all four tests will feel narrower than you want it to. That is the point — narrow is what makes it findable. You can always widen it later.",
    kit.C.GOLD,
  );
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 5 — wealth and legacy
// ---------------------------------------------------------------------------

export function premiumWealth(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const ma = moneyArchetypes[profile.lifePath] ?? moneyArchetypes[1];
  const maExpr = moneyArchetypes[profile.expression] ?? moneyArchetypes[1];

  sectionPage(
    kit,
    "Part Two · Money & Legacy",
    "Section Five",
    "Money & Legacy",
    "A look at your habits with money, not a forecast of it. Nothing on these pages is financial advice.",
  );

  kit.para(
    `Your Life Path ${profile.lifePath} gives the archetype: the attitude to earning that this workbook links with the number. Your Expression ${profile.expression} gives the channel: how that attitude tends to show in what you offer. Read both as a description of habits, and check them against your own records.`,
    10.4,
  );
  kit.y += 5;

  kit.ensure(40);
  const top = kit.y;
  kit.box(kit.M, top, kit.CW, 34, kit.C.CREAM_2, kit.C.GOLD, 1.6);
  kit.doc.setFillColor(kit.C.GOLD[0], kit.C.GOLD[1], kit.C.GOLD[2]);
  kit.doc.rect(kit.M, top, 1.1, 34, "F");
  kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.9);
  kit.doc.text("YOUR MONEY ARCHETYPE", kit.M + 4, top + 6.4);
  kit.font(kit.FONT.display, "bold", 16, kit.C.INK, 0.4);
  kit.doc.text(`${ma.archetype}`, kit.M + 4, top + 15.6);
  kit.font(kit.FONT.body, "italic", 9.4, kit.C.INK_FAINT, 0);
  kit.doc.text(profile.lifePath === profile.expression ? `Life Path ${profile.lifePath} · your Expression is the same number` : `Life Path ${profile.lifePath} · expressed through Expression ${profile.expression} (${maExpr.archetype})`, kit.M + 4, top + 22);
  kit.y = top + 34 + 5;

  labelled(kit, "How this number likes to earn", ma.earns, kit.C.GOLD_DEEP);
  labelled(kit, "Where money tends to slip away", ma.leaks, kit.C.ROSE);
  callout(kit, "A rule of thumb to try", ma.rule, kit.C.PURPLE);

  kit.y += 2;
  kit.eyebrow("The leak audit", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para(
    "Look at the last three months of statements and mark every payment you would not make again. Write the monthly amount beside each line. There is no right total; the point is to see it.",
    9.9,
    kit.C.INK_SOFT,
  );
  kit.y += 4;
  const leakRows: [string, string][] = [
    ["Leak category", "Monthly cost"],
    ["Subscriptions I would not rebuy today", ""],
    ["Tools bought and not used", ""],
    ["Favors and discounts given to avoid an awkward conversation", ""],
    ["Work started and abandoned", ""],
    ["Spending that was really about a bad day", ""],
  ];
  leakRows.forEach(([label], i) => {
    kit.ensure(11);
    if (i === 0) {
      kit.font(kit.FONT.ui, "bold", 5.8, kit.C.GOLD_DEEP, 0.85);
      kit.doc.text(label.toUpperCase(), kit.M, kit.y);
      kit.doc.text("MONTHLY COST", kit.M + kit.CW - 30, kit.y);
      kit.y += 2.4;
      kit.rule(kit.CW, kit.C.GOLD, 0, 0.4);
      kit.y += 3.4;
    } else {
      kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK_SOFT, 0);
      kit.doc.text(label, kit.M, kit.y);
      kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
      kit.doc.setLineWidth(0.2);
      kit.doc.line(kit.M + kit.CW - 30, kit.y + 0.8, kit.M + kit.CW, kit.y + 0.8);
      kit.y += 8.6;
    }
  });
  kit.footer();

  // ---- legacy -------------------------------------------------------------
  kit.newPage("cream", "Part Two · Money & Legacy");
  kit.fullPageTitle(
    "Section Five",
    "The Legacy Builder",
    "Legacy is not what you leave behind. It is what keeps working after you stop.",
  );
  kit.y += 3;
  kit.para(
    "Here is a question to think with: if you stopped completely for ninety days, what would keep going without you? Often the honest answer is: not much. That is not a failure. It is simply good to know, and to choose on purpose.",
    10.2,
  );
  kit.y += 4;

  kit.eyebrow("What I am currently building", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para("Estimate how your working week divides. The three lines should add up to 100.", 9.8, kit.C.INK_FAINT, "italic");
  kit.y += 2.6;
  const buildRows: [string, string][] = [
    ["Work that stops when I stop", "%"],
    ["Work that keeps going for a while", "%"],
    ["Work that stays useful without me", "%"],
  ];
  buildRows.forEach(([label, hint]) => {
    kit.ensure(13);
    kit.bullet(kit.M + 1.4, kit.y - 1.2);
    kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK_SOFT, 0);
    kit.doc.text(label, kit.M + 5.4, kit.y);
    kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
    kit.doc.setLineWidth(0.2);
    kit.doc.line(kit.M + 74, kit.y + 0.8, kit.M + 94, kit.y + 0.8);
    kit.doc.text(hint, kit.M + 95.5, kit.y);
    kit.y += 8;
  });
  kit.y += 3;

  writeIn(kit, "The thing I want still working in ten years", 2);
  writeIn(kit, "Who it serves when I am not in the room", 2);
  writeIn(kit, "The one asset I could start building this quarter", 2, "It does not need to be large. It needs to be yours.");

  kit.y += 1;
  callout(
    kit,
    "One more question",
    "If everything you personally do stopped tomorrow, what would still be standing? Write the honest answer first, and then the one you would like to give in five years.",
    kit.C.GOLD,
  );

  writeIn(kit, "My answer", 3);
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 6 — personalized lucky codes
// ---------------------------------------------------------------------------

export function premiumLuckyCodes(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const lc = luckyCodes[profile.lifePath] ?? luckyCodes[1];
  const lcExpr = luckyCodes[profile.expression] ?? luckyCodes[1];

  sectionPage(
    kit,
    "Part Two · Personal Codes",
    "Section Six",
    "Your Personal Codes",
    "Color, stone, element, direction, day, and number: the symbols this workbook links with your Life Path and your Expression.",
  );

  kit.para(luckyCodeDisclaimer, 9.8, kit.C.INK_FAINT, "italic");
  kit.y += 5;

  kit.ensure(46);
  const top = kit.y;
  kit.box(kit.M, top, kit.CW, 40, kit.C.CREAM_2, kit.C.GOLD, 1.6);
  kit.doc.setFillColor(kit.C.GOLD[0], kit.C.GOLD[1], kit.C.GOLD[2]);
  kit.doc.rect(kit.M, top, 1.1, 40, "F");
  kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.9);
  kit.doc.text(`LIFE PATH ${profile.lifePath} · YOUR PRIMARY CODE`, kit.M + 4, top + 6.4);
  kit.y = top + 11;

  const codeRows: [string, string][] = [
    ["Power colors", lc.colors.join("  ·  ")],
    ["Crystal", lc.crystal],
    ["Element", lc.element],
    ["Direction", lc.direction],
    ["Favorable days", lc.days.join("  ·  ")],
    ["Favorable numbers", lc.numbers.join("  ·  ")],
  ];
  codeRows.forEach(([label, val]) => {
    kit.font(kit.FONT.ui, "bold", 5.8, kit.C.GOLD_DEEP, 0.8);
    kit.doc.text(label.toUpperCase(), kit.M + 4, kit.y + 3);
    kit.font(kit.FONT.body, "normal", 10, kit.C.INK, 0);
    kit.doc.text(val, kit.M + 58, kit.y + 3);
    kit.y += 4.6;
  });
  kit.y = top + 40 + 5;

  kit.eyebrow(`Expression ${profile.expression} · your secondary code`, kit.C.PURPLE);
  kit.y += 1.6;
  kit.para(
    profile.lifePath === profile.expression ? "Your Expression is the same number as your Life Path, so there is no second set to add: one palette, one stone, and one pair of days." : `The second code belongs to how you present yourself. Yours adds ${lcExpr.colors.join(", ")} to the palette, ${lcExpr.crystal} to the stone set, and ${lcExpr.days.join(" and ")} as its days. Where the two codes differ, treat the first as the foundation and the second as the accent.`,
    10,
  );
  kit.y += 4;

  kit.eyebrow("How to use this, if you like it", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  [
    "Wear or work near your primary colors on days that require a difficult conversation.",
    "Put one of your numbers where you will see it before you decide something: on a desk, or on a notebook cover.",
    "Use your favorable days for starting things, and the other days for finishing them.",
    "Keep the crystal on your desk rather than in a drawer. Its only job is to be a reminder that you chose a direction.",
  ].forEach((t) => {
    kit.ensure(10);
    kit.bullet(kit.M + 1.4, kit.y - 1.2);
    kit.para(t, 9.8, kit.C.INK_SOFT, "normal", 5.4, 1.4);
    kit.y += 0.8;
  });
  kit.y += 4;
  writeIn(kit, "The one symbol I will keep in sight", 2, "Which one, where will I put it, and what should it remind me of?");
  kit.footer();

  // ---- affirmations + ritual calendar ------------------------------------
  kit.newPage("cream", "Part Two · Personal Codes");
  kit.fullPageTitle(
    "Section Six",
    "Affirmations And The Ritual Calendar",
    "One sentence per number, written to be said out loud without embarrassment.",
  );
  kit.y += 3;

  const affKeys: [string, number][] = [
    ["Life Path", profile.lifePath],
    ["Expression", profile.expression],
    ["Soul Urge", profile.soulUrge],
    ["Personality", profile.personality],
    ["Birthday", profile.birthday],
    ["Personal Year", profile.personalYear],
  ].filter(([, n]) => affirmations[n as number]) as [string, number][];

  // one sentence per number, even when two of the six numbers are the same
  const affGroups: [string, number][] = [];
  affKeys.forEach(([label, num]) => {
    const g = affGroups.find(([, n]) => n === num);
    if (g) g[0] += ` · ${label}`;
    else affGroups.push([label, num]);
  });
  affGroups.forEach(([label, num]) => {
    kit.ensure(18);
    kit.font(kit.FONT.ui, "bold", 5.8, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(`${num} · ${label.toUpperCase()}`, kit.M, kit.y);
    kit.y += 4.6;
    kit.font(kit.FONT.body, "italic", 11, kit.C.INK, 0);
    (kit.doc.splitTextToSize(`"${affirmations[num]}"`, kit.CW - 4) as string[]).forEach((ln, i) =>
      kit.doc.text(ln, kit.M + 4, kit.y + i * (11 * kit.PT2MM * 1.4)),
    );
    kit.y += (kit.doc.splitTextToSize(`"${affirmations[num]}"`, kit.CW - 4) as string[]).length * (11 * kit.PT2MM * 1.4) + 3.6;
  });

  kit.y += 2;
  kit.eyebrow("The ritual calendar", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para(
    "Attach one practice to one moment that already comes around by itself. That way you do not have to remember it.",
    9.9,
    kit.C.INK_SOFT,
  );
  kit.y += 4;

  const ritualRows: [string, string][] = [
    ["Weekly — the audit", "Every Sunday, answer one prompt from the Growth Prompts section in writing."],
    ["Monthly — the theme", "On the 1st, read your personal month focus and choose one small action that fits it."],
    ["Quarterly — the review", "Every 90 days, run the review protocol at the back of this workbook."],
    ["Annually — the reset", "On your birthday, re-read the Personal Year page and set the year's one theme."],
  ];
  ritualRows.forEach(([label, body]) => {
    kit.ensure(20);
    const rTop = kit.y;
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.PURPLE, 0.85);
    kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK_SOFT, 0);
    const lines = kit.doc.splitTextToSize(body, kit.CW - 66) as string[];
    const ht = Math.max(13.6, 5.6 + lines.length * (9.7 * kit.PT2MM * 1.42) + 3);
    kit.box(kit.M, rTop, kit.CW, ht, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.PURPLE, 0.85);
    kit.doc.text(label.toUpperCase(), kit.M + 4, rTop + 5.6);
    kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK_SOFT, 0);
    lines.forEach((ln, i) => kit.doc.text(ln, kit.M + 62, rTop + 5.6 + i * (9.7 * kit.PT2MM * 1.42)));
    kit.y = rTop + ht + 3.4;
  });
  kit.notes("My own sentence", "Not from a number. A sentence of mine that I would like to hear more often.");
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 7 — life phase map, in depth
// ---------------------------------------------------------------------------

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function premiumLifePhaseMap(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const pins = profile.pinnacles || [];
  const chs = profile.challenges || [];

  sectionPage(
    kit,
    "Part Two · Life Phase Map",
    "Section Seven",
    "The Life Phase Map",
    "Four pinnacles and four challenges, each with an age range. These are the longest periods in your chart.",
  );

  kit.para(
    "A pinnacle is not a guarantee of good fortune; it is a theme for a long stretch of life. A challenge is not bad luck either. Tradition reads it as a skill you have to build yourself. The ages come from your Life Path and are the same for everyone who shares it.",
    10.4,
  );
  kit.y += 5;

  kit.eyebrow("Your four pinnacles", kit.C.GOLD_DEEP);
  kit.y += 1.8;
  pins.forEach((p, i) => {
    const r = pinnacleReadings[p.number];
    kit.ensure(24);
    const top = kit.y;
    const range = p.ageEnd === null ? `Age ${p.ageStart} onward` : `Age ${p.ageStart} – ${p.ageEnd}`;
    kit.box(kit.M, top, kit.CW, 20, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.medal(String(p.number), kit.M + 9, top + 10, 5.4);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text(`PINNACLE ${i + 1} · ${range.toUpperCase()}`, kit.M + 18, top + 6.4);
    kit.font(kit.FONT.display, "bold", 11.4, kit.C.INK, 0.3);
    kit.doc.text(r ? r.theme : `Pinnacle ${p.number}`, kit.M + 18, top + 12.4);
    kit.y = top + 23;
  });

  kit.y += 3;
  kit.eyebrow("Your four challenges", kit.C.ROSE);
  kit.y += 1.8;
  chs.forEach((c, i) => {
    const r = challengeReadings[c];
    kit.ensure(16);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.ROSE, 0.85);
    kit.doc.text(`CHALLENGE ${i + 1}`, kit.M, kit.y);
    kit.font(kit.FONT.body, "normal", 9.8, kit.C.INK_SOFT, 0);
    kit.doc.text(`${c} — ${r ? r.lesson : "see the challenge pages that follow"}`, kit.M + 31, kit.y);
    kit.y += 7;
  });
  kit.notes("Where I am on this map today", "Which phase am I in by age, and does it feel that way?");
  kit.footer();

  // ---- one page per pinnacle ---------------------------------------------
  pins.forEach((p, i) => {
    const r = pinnacleReadings[p.number];
    if (!r) return;
    const first = pins.findIndex((q) => q.number === p.number);
    kit.newPage("cream", "Part Two · Life Phase Map");
    const range = p.ageEnd === null ? `Age ${p.ageStart} onward` : `Age ${p.ageStart} to ${p.ageEnd}`;
    kit.fullPageTitle(`Pinnacle ${i + 1} · ${range}`, first < i ? `${r.theme}, Again` : r.theme, first < i ? `Pinnacle number ${p.number}, the same as Pinnacle ${first + 1}.` : `Pinnacle number ${p.number}. ${p.ageStart === 0 ? "The first and longest of the four." : p.ageEnd === null ? "The last of the four, with no end date." : "Nine years."}`);
    kit.y += 3;

    kit.ensure(34);
    const top = kit.y;
    kit.box(kit.M, top, kit.CW, 28, kit.C.CREAM_2, kit.C.GOLD, 1.6);
    kit.doc.setFillColor(kit.C.GOLD[0], kit.C.GOLD[1], kit.C.GOLD[2]);
    kit.doc.rect(kit.M, top, 1.1, 28, "F");
    kit.medal(String(p.number), kit.M + 13, top + 14, 8);
    kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.9);
    kit.doc.text("THIS PHASE ASKS OF YOU", kit.M + 26, top + 8);
    kit.font(kit.FONT.body, "italic", 10.6, kit.C.INK, 0);
    (kit.doc.splitTextToSize(r.instruction, kit.CW - 34) as string[]).forEach((ln, k) =>
      kit.doc.text(ln, kit.M + 26, top + 13.4 + k * (10.6 * kit.PT2MM * 1.42)),
    );
    kit.y = top + 28 + 6;

    if (first < i) {
      // the same number returns: point back instead of printing the page twice
      kit.para(`The same number returns, so the opportunity, the risk, and the signs are the ones on the page for Pinnacle ${first + 1}. What has changed is you: your age, your responsibilities, and what you already know about this theme. Use this page to compare.`, 10.2);
      kit.y += 5;
      writeIn(kit, "What the first time taught me, or is teaching me", 5);
      writeIn(kit, "What I would do differently this time", 5);
      writeIn(kit, "One thing I would like to finish in this phase", 3);
      writeIn(kit, "Who I could ask for help", 3);
      kit.footer();
      return;
    }
    pairRow(kit, ["The opportunity", r.opportunity], ["The risk", r.risk], kit.C.GOLD_DEEP);
    pairRow(kit, ["Signs you are on track", r.onTrack], ["Signs you are off course", r.offCourse], kit.C.PURPLE);
    callout(kit, "The question for this phase", r.question, kit.C.PURPLE);

    kit.y += 1;
    writeIn(kit, "What this phase is about for me", 5, "If it is behind you, write what it taught you. If it is ahead, write what you hope for.");
    writeIn(kit, "Who belongs in this chapter", 4, "The people you built things with, or would like to build things with.");
    kit.footer();
  });

  // ---- two pages for the four challenges ---------------------------------
  for (let chunk = 0; chunk < 2; chunk++) {
    const slice = chs.slice(chunk * 2, chunk * 2 + 2);
    if (slice.length === 0) break;
    kit.newPage("cream", "Part Two · Life Phase Map");
    kit.fullPageTitle(
      `Challenges ${chunk * 2 + 1}–${chunk * 2 + slice.length}`,
      chunk === 0 ? "The First Two Challenges" : "The Second Two Challenges",
      chunk === 0 ? "A challenge is read as the skill you have to build, not the talent you were given." : "The same idea, applied to the later stretches of the road.",
    );
    kit.y += 3;

    slice.forEach((c, idx) => {
      const r = challengeReadings[c];
      if (!r) return;
      kit.ensure(70);
      kit.eyebrow(`Challenge ${chunk * 2 + idx + 1} · number ${c}`, kit.C.ROSE);
      kit.y += 1.6;
      kit.para(r.lesson, 10.4, kit.C.INK, "italic", 0, 1.42);
      kit.y += 4;
      const at = chunk * 2 + idx;
      const seen = chs.indexOf(c);
      if (seen < at) {
        kit.para(`This is the same number as Challenge ${seen + 1}, so the work, the trap, and the practice are the ones described there. A number that returns is read as the lesson to take your time with.`, 10.2);
        kit.y += 4;
        writeIn(kit, "What is different about it this time", 4);
        writeIn(kit, "One situation where I could practice it", 3);
        kit.y += 2;
        return;
      }

      pairRow(kit, ["The work", r.work], ["The trap", r.trap], kit.C.ROSE);
      callout(kit, "The practice", r.practice, kit.C.PURPLE);
      writeIn(kit, "My notes", 3);
      if (idx === 0) kit.y += 2;
    });
    kit.footer();
  }
}

// ---------------------------------------------------------------------------
// Section 8 — growth acceleration prompts
// ---------------------------------------------------------------------------

export function premiumGrowthPrompts(kit: PdfKit, profile: NumerologyProfile, name: string) {
  sectionPage(
    kit,
    "Part Two · Growth Prompts",
    "Section Eight",
    "Growth Prompts",
    "Thirty-five questions in seven areas of life. Answer one a week, or work through one area at a time.",
  );

  kit.para(
    "A good question slows you down a little and can be answered in writing. If one of these feels very easy, you may have answered the polite version of it. Try once more.",
    10.4,
  );
  kit.y += 4;

  kit.eyebrow("How to use these", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  [
    "One question a week, in writing, for about ten minutes.",
    "Do not skip a question because you already know the answer. Write the answer anyway.",
    "Come back to one area every few months and compare your answers.",
  ].forEach((t) => {
    kit.ensure(10);
    kit.bullet(kit.M + 1.4, kit.y - 1.2);
    kit.para(t, 9.8, kit.C.INK_SOFT, "normal", 5.4, 1.4);
    kit.y += 0.8;
  });
  kit.y += 6;
  kit.eyebrow("My progress", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para("Tick a circle for every question you have answered in writing.", 9.8, kit.C.INK_FAINT, "italic");
  kit.y += 4;
  growthPrompts.forEach((d, i) => {
    const top = kit.y;
    kit.box(kit.M, top, kit.CW, 13.6, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.font(kit.FONT.display, "bold", 11, kit.C.INK, 0.3);
    kit.doc.text(d.domain, kit.M + 5, top + 8.4);
    d.prompts.forEach((_, k) => {
      const cx = kit.M + kit.CW - 60 + k * 12;
      kit.doc.setDrawColor(kit.C.GOLD_DEEP[0], kit.C.GOLD_DEEP[1], kit.C.GOLD_DEEP[2]);
      kit.doc.setLineWidth(0.35);
      kit.doc.circle(cx, top + 6.8, 3.6, "S");
      kit.font(kit.FONT.ui, "normal", 6, kit.C.INK_FAINT, 0);
      kit.textAt(String(i * 5 + k + 1), cx, top + 7.6, "center");
    });
    kit.y = top + 16;
  });
  kit.footer();

  const groups: number[][] = [[0, 1], [2, 3], [4, 5], [6]];
  const titles = ["Identity, Work & Craft", "Money, Love & Connection", "Energy, Boundaries & Voice", "Legacy & Direction"];

  groups.forEach((group, gi) => {
    kit.newPage("cream", "Part Two · Growth Prompts");
    kit.fullPageTitle(`Prompts · Set ${gi + 1} of 4`, titles[gi], "Write the answer, not the intention to answer.");
    kit.y += 3;

    group.forEach((domainIdx) => {
      const d = growthPrompts[domainIdx];
      if (!d) return;
      kit.ensure(26);
      kit.eyebrow(d.domain, kit.C.GOLD_DEEP);
      kit.y += 2.6;
      d.prompts.forEach((p, i) => {
        kit.ensure(20);
        kit.medal(String(i + 1), kit.M + 3.2, kit.y - 0.6, 2.9);
        kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK, 0);
        const lines = kit.doc.splitTextToSize(p, kit.CW - 9) as string[];
        lines.forEach((ln, k) => kit.doc.text(ln, kit.M + 8.8, kit.y + k * (9.9 * kit.PT2MM * 1.42)));
        kit.y += lines.length * (9.9 * kit.PT2MM * 1.42) + 1;
        kit.writeLines(group.length === 1 ? 4 : 1, 8.8, group.length === 1 ? 7.8 : 7, kit.CW - 8.8);
        kit.y += group.length === 1 ? 5 : 2.4;
      });
      kit.y += 2.4;
    });
    kit.footer();
  });

  // ---- space for your own -------------------------------------------------
  kit.newPage("cream", "Part Two · Growth Prompts");
  kit.fullPageTitle(
    "Prompts · Your Own",
    "The Questions You Would Not Write Down",
    "The prompts that matter most are the ones you would be slightly embarrassed to be asked.",
  );
  kit.y += 4;
  kit.para(
    "Write up to five questions you would not want to answer in front of the people who know you best. Then answer the one that made you pause.",
    10.2,
  );
  kit.y += 5;
  for (let i = 0; i < 5; i++) {
    kit.ensure(22);
    kit.medal(String(i + 1), kit.M + 3.2, kit.y + 2, 3.1);
    kit.writeLines(2, 8.8, 7.2, kit.CW - 8.8);
    kit.y += 4;
  }

  kit.y += 3;
  kit.eyebrow("Now answer the one that made you pause", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para(
    "Not the most flattering one, and not the easiest: the one you nearly left out.",
    9.9,
    kit.C.INK_SOFT,
    "normal",
    0,
    1.44,
  );
  kit.y += 2;
  kit.writeLines(5);
  kit.y += 2;

  callout(
    kit,
    "If you only do one thing",
    "Answer the thirty-five questions, one a week, in writing. That takes about eight months. Everything else in this workbook supports that one habit.",
    kit.C.PURPLE,
  );
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 9 — annual forecast, deep dive
// ---------------------------------------------------------------------------

const PERSONAL_YEAR_DEEP: Record<number, { title: string; purpose: string; warning: string; build: string }> = {
  1: { title: "The Year of Initiation", purpose: "The first step of the nine-year cycle. Tradition reads it as a time to begin: to choose a direction, and to take the first visible step.", warning: "Waiting for perfect conditions, or starting so many things that none of them gets a fair chance.", build: "One new commitment that you would still like to be keeping in three years." },
  2: { title: "The Year of Patience", purpose: "The quiet step after the start. Tradition reads it as a time for relationships, timing, and steady attention rather than visible effort.", warning: "Reading a slow month as a failure, and dropping something before you know what it is.", build: "One relationship and one habit, looked after without hurry." },
  3: { title: "The Year of Expression", purpose: "The sociable step. Tradition reads it as a time to make things, to speak, and to let other people see what you are working on.", warning: "Scattering your attention, and finishing nothing.", build: "One body of work, shown to people regularly, under your own name." },
  4: { title: "The Year of Foundation", purpose: "The practical step. Tradition reads it as a time for order: routines, plans, repairs, and the unglamorous work that is easy to postpone.", warning: "Confusing rigidity with discipline, and refusing to adapt when conditions change.", build: "One system that saves you from doing the same thing twice." },
  5: { title: "The Year of Change", purpose: "The middle of the cycle. Tradition reads it as a time for movement and for trying another way of doing familiar things.", warning: "Changing everything at once and calling it freedom.", build: "One deliberate change, completed, rather than five that were started." },
  6: { title: "The Year of Responsibility", purpose: "The family step. Tradition reads it as a time for home, care, and the promises you have made to other people.", warning: "Becoming indispensable to everybody and calling it love.", build: "One commitment that has your own needs written into it." },
  7: { title: "The Year of Depth", purpose: "The inward step. Tradition reads it as a time for study, reflection, and understanding things slowly.", warning: "Disappearing so completely that the people who matter cannot reach you.", build: "One subject, learned more deeply than you need to." },
  8: { title: "The Year of Authority", purpose: "The step of results. Tradition reads it as a time for responsibility, practical decisions, and asking what your work is worth.", warning: "Measuring everything, and valuing only what can be measured.", build: "One honest conversation about responsibility, money, or ownership." },
  9: { title: "The Year of Completion", purpose: "The last step of the cycle. Tradition reads it as a time for finishing, sorting, and letting go.", warning: "Holding on to what is finished because it is familiar.", build: "One ending, done properly rather than allowed to fade." },
  11: { title: "The Year of Inspiration", purpose: "A 2 year in a higher key. Tradition reads it as a time of sensitivity, ideas, and strong impressions.", warning: "Living inside the idea and never bringing it into an ordinary week.", build: "One idea, given a deadline and a witness." },
  22: { title: "The Year of the Great Work", purpose: "A 4 year on a larger scale. Tradition reads it as a time for building something useful that needs more than one pair of hands.", warning: "Carrying the whole structure alone.", build: "One small team, or one good partner, found before you strictly need them." },
  33: { title: "The Year of Teaching", purpose: "A 6 year with a wider circle. Tradition reads it as a time for service, community, and leading through care.", warning: "Giving until there is nothing left to give from.", build: "One way of helping that also gives something back to you." },
};

export function premiumForecastDeep(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const py = PERSONAL_YEAR_DEEP[profile.personalYear] ?? PERSONAL_YEAR_DEEP[1];
  const year = profile.year;

  // "a 6 year", but "an 8 year" and "an 11 year"
  const aYear = `${[8, 11].includes(profile.personalYear) ? "an" : "a"} ${profile.personalYear} year`;

  sectionPage(
    kit,
    "Part Two · Annual Forecast",
    "Section Nine",
    `Your Personal Year ${profile.personalYear} In Depth`,
    `In the nine-year cycle, ${year} is ${aYear} for you. This is how tradition reads it, and how you could use it.`,
  );

  kit.ensure(52);
  const top = kit.y;
  kit.box(kit.M, top, kit.CW, 46, kit.C.CREAM_2, kit.C.GOLD, 1.6);
  kit.doc.setFillColor(kit.C.GOLD[0], kit.C.GOLD[1], kit.C.GOLD[2]);
  kit.doc.rect(kit.M, top, 1.1, 46, "F");
  kit.font(kit.FONT.ui, "bold", 5.9, kit.C.GOLD_DEEP, 0.9);
  kit.doc.text(`PERSONAL YEAR ${profile.personalYear}`, kit.M + 4, top + 7);
  kit.font(kit.FONT.display, "bold", 17, kit.C.INK, 0.4);
  kit.doc.text(py.title, kit.M + 4, top + 17);
  kit.font(kit.FONT.body, "normal", 9.9, kit.C.INK_SOFT, 0);
  (kit.doc.splitTextToSize(py.purpose, kit.CW - 10) as string[]).forEach((ln, i) =>
    kit.doc.text(ln, kit.M + 4, top + 24 + i * (9.9 * kit.PT2MM * 1.44)),
  );
  kit.y = top + 46 + 6;

  labelled(kit, "What to watch for", py.warning, kit.C.ROSE);
  callout(kit, "Something to work on this year", py.build, kit.C.PURPLE);

  kit.y += 2;
  kit.eyebrow("Where you are in the nine-year wave", kit.C.GOLD_DEEP);
  kit.y += 1.8;
  kit.para(
    "The cycle is a story in nine steps: begin, wait, show, build, change, care, reflect, decide, finish. You do not have to believe in it to use it. It is a good reason to ask, once a year, what the next step is.",
    9.9,
    kit.C.INK_SOFT,
  );
  kit.y += 4;

  const norm = profile.personalYear === 11 ? 2 : profile.personalYear === 22 ? 4 : profile.personalYear === 33 ? 6 : profile.personalYear;
  const waves = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const colW = (kit.CW - 8 * 1.4) / 9;
  kit.ensure(30);
  const wTop = kit.y;
  waves.forEach((w, i) => {
    const x = kit.M + i * (colW + 1.4);
    const active = w === norm;
    kit.box(x, wTop, colW, 22, active ? kit.C.GOLD : kit.C.CREAM_2, active ? kit.C.GOLD_DEEP : kit.C.RULE_SOFT, 1.2);
    kit.font(kit.FONT.display, "bold", 11, active ? kit.C.INK : kit.C.INK_FAINT, 0);
    kit.textAt(String(w), x + colW / 2, wTop + 9, "center");
    kit.font(kit.FONT.ui, "bold", 4.6, active ? kit.C.INK : kit.C.INK_FAINT, 0.4);
    kit.textAt(["BEGIN", "WAIT", "SHOW", "BUILD", "CHANGE", "CARE", "REFLECT", "DECIDE", "FINISH"][i], x + colW / 2, wTop + 14, "center");
    kit.textAt(active ? String(year) : "", x + colW / 2, wTop + 18.4, "center");
  });
  kit.y = wTop + 22 + 6;
  kit.para(
    `For you, ${year} is step ${norm} of 9${norm !== profile.personalYear ? ` (${aYear} stands on step ${norm})` : ""}. ${norm < 5 ? "The first half of the story is about beginning and building." : norm === 5 ? "This is the turning point in the middle of the story." : "The second half of the story is about caring for, understanding, and finishing what was begun."}`,
    9.8,
    kit.C.INK_FAINT,
    "italic",
  );
  kit.y += 5;
  writeIn(kit, `What I would like ${year} to be about`, 4, "One or two sentences. You can come back and change them.");
  kit.footer();

  // ---- four months per page, with real detail -----------------------------
  for (let q = 0; q < 3; q++) {
    const slice = profile.forecast.slice(q * 4, q * 4 + 4);
    if (slice.length === 0) break;
    kit.newPage("cream", "Part Two · Annual Forecast");
    kit.fullPageTitle(
      `Months ${q * 4 + 1}–${q * 4 + slice.length} of 12`,
      `${MONTH_NAMES[slice[0].month - 1]}${slice[0].year !== slice[slice.length - 1].year ? ` ${slice[0].year}` : ""} To ${MONTH_NAMES[slice[slice.length - 1].month - 1]} ${slice[slice.length - 1].year}`,
      ["A theme, one thing to do, and one thing to avoid for each month. The lines are for your own plan.", "Write your own plan first, then read the theme. The number is only a starting point.", "By now you can compare: which themes fitted your year, and which did not?"][q],
    );
    kit.y += 3;

    slice.forEach(({ number: m, month, year: monthYear }, si) => {
      const base = kit.monthlyFocus[m];
      // a number that returns gets its second instruction instead of the same text again
      const earlier = profile.forecast.slice(0, q * 4 + si).filter((f) => f.number === m);
      const focus = earlier.length ? { ...base, do: base.ritual } : base;
      const back = earlier.length ? `${MONTH_NAMES[earlier[0].month - 1]}, which had the same number. What did you write there?` : "";
      const label = `${MONTH_NAMES[month - 1]} ${monthYear}`;
      kit.ensure(52);
      const top2 = kit.y;
      kit.font(kit.FONT.body, "normal", 9.4, kit.C.INK_SOFT, 0);
      const doLines = kit.doc.splitTextToSize(focus.do, kit.CW - 60) as string[];
      const ht = 42 + doLines.length * (9.4 * kit.PT2MM * 1.4);
      kit.box(kit.M, top2, kit.CW, ht, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
      kit.medal(String(m), kit.M + 10, top2 + 12, 6.6);
      kit.font(kit.FONT.ui, "bold", 5.6, kit.C.GOLD_DEEP, 0.85);
      kit.doc.text(label.toUpperCase(), kit.M + 20, top2 + 5.6);
      kit.font(kit.FONT.display, "bold", 11.6, kit.C.INK, 0.3);
      kit.doc.text(focus.theme, kit.M + 20, top2 + 12);
      kit.font(kit.FONT.body, "normal", 9.4, kit.C.INK_SOFT, 0);
      doLines.forEach((ln, k) => kit.doc.text(ln, kit.M + 20, top2 + 17.4 + k * (9.4 * kit.PT2MM * 1.4)));
      const yy = top2 + 17.4 + doLines.length * (9.4 * kit.PT2MM * 1.4) + 2;
      kit.font(kit.FONT.ui, "bold", 5.2, kit.C.ROSE, 0.7);
      kit.doc.text(back ? "COMPARE" : "AVOID", kit.M + 20, yy);
      kit.font(kit.FONT.body, "normal", 8.8, kit.C.INK_SOFT, 0);
      (kit.doc.splitTextToSize(back || focus.avoid, kit.CW - 42) as string[]).forEach((ln, k) =>
        kit.doc.text(ln, kit.M + 37, yy + k * (8.8 * kit.PT2MM * 1.36)),
      );
      kit.font(kit.FONT.ui, "bold", 5.2, kit.C.GOLD_DEEP, 0.7);
      kit.doc.text("MY PLAN", kit.M + 20, yy + 8.6);
      kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
      kit.doc.setLineWidth(0.2);
      kit.doc.line(kit.M + 37, yy + 9.2, kit.M + kit.CW - 5, yy + 9.2);
      kit.doc.line(kit.M + 20, yy + 16.6, kit.M + kit.CW - 5, yy + 16.6);
      kit.y = top2 + ht + 4;
    });
    kit.footer();
  }
}

// ---------------------------------------------------------------------------
// Section 10 — personal operating system
// ---------------------------------------------------------------------------

export function premiumOperatingSystem(kit: PdfKit, profile: NumerologyProfile, name: string) {
  const lp = kit.numberPrinciples[profile.lifePath] ?? [];
  const sh = shadowProfiles[profile.lifePath];

  sectionPage(
    kit,
    "Part Two · Operating System",
    "Section Ten",
    "Your Personal Operating System",
    "One page to keep in front of you: a few principles, a few rules for decisions, and one pattern to watch.",
  );

  kit.para(
    "This page is the short version, for a difficult morning. The two pages after it turn it into a rhythm for the next three months.",
    10.4,
  );
  kit.y += 5;

  kit.eyebrow("Your five operating principles", kit.C.GOLD_DEEP);
  kit.y += 3;
  const principles = [...lp];
  if (principles.length < 5) {
    principles.push(
      `Lead with the standard, not the pressure.`,
      `Change one variable at a time.`,
    );
  }
  principles.slice(0, 5).forEach((p, i) => {
    kit.ensure(16);
    kit.medal(String(i + 1), kit.M + 3.4, kit.y - 0.6, 3.2);
    kit.para(p, 10.6, kit.C.INK, "normal", 9.4, 1.4);
    kit.y += 5.2;
  });
  kit.y += 2;

  kit.eyebrow("Your decision rules", kit.C.PURPLE);
  kit.y += 1.8;
  const decisions: [string, string][] = [
    ["If it goes against what I value", "Decline, politely and early."],
    ["If it fits, but the timing is wrong", "Wait, and say when you will look at it again."],
    ["If it fits, and the timing is right", "Say yes, and put a date on the first step."],
    ["If I cannot tell whether it fits", "Run the smallest test you can, then decide."],
  ];
  decisions.forEach(([cond, act]) => {
    kit.ensure(18);
    const top = kit.y;
    kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK_SOFT, 0);
    const condLines = kit.doc.splitTextToSize(cond, kit.CW / 2 - 8) as string[];
    const actLines = kit.doc.splitTextToSize(act, kit.CW / 2 - 8) as string[];
    const ht = Math.max(10, Math.max(condLines.length, actLines.length) * (9.7 * kit.PT2MM * 1.4) + 5);
    kit.box(kit.M, top, kit.CW, ht, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
    kit.doc.setLineWidth(0.2);
    kit.doc.line(kit.M + kit.CW / 2, top + 2, kit.M + kit.CW / 2, top + ht - 2);
    condLines.forEach((ln, i) => kit.doc.text(ln, kit.M + 3, top + 6.2 + i * (9.7 * kit.PT2MM * 1.4)));
    kit.font(kit.FONT.body, "normal", 9.7, kit.C.INK, 0);
    actLines.forEach((ln, i) => kit.doc.text(ln, kit.M + kit.CW / 2 + 3, top + 6.2 + i * (9.7 * kit.PT2MM * 1.4)));
    kit.y = top + ht + 3;
  });

  kit.y += 2;
  if (sh) {
    callout(kit, "The one pattern to interrupt", `${sh.loop}: ${sh.practice}`, kit.C.ROSE);
  }
  kit.notes("My own rule", "One rule I have learned the hard way and want to keep.");
  kit.footer();

  // ---- the 90-day board ---------------------------------------------------
  kit.newPage("cream", "Part Two · Operating System");
  kit.fullPageTitle(
    "Section Ten",
    "The Ninety-Day Execution Board",
    "Three months is short enough to plan and long enough to see whether something changed.",
  );
  kit.y += 3;
  kit.para(
    "Fill this in with three outcomes, not three activities. An outcome is something you could check on the last day: it is true, or it is not. Then break each one into the single weekly action that moves it.",
    10.2,
  );
  kit.y += 5;

  for (let i = 0; i < 3; i++) {
    kit.ensure(60);
    const top = kit.y;
    kit.box(kit.M, top, kit.CW, 57, kit.C.CREAM_2, kit.C.RULE_SOFT, 1.4);
    kit.medal(String(i + 1), kit.M + 8, top + 8, 5);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text("OUTCOME", kit.M + 16, top + 5.6);
    kit.font(kit.FONT.body, "normal", 9.6, kit.C.INK, 0);
    kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
    kit.doc.setLineWidth(0.2);
    kit.doc.line(kit.M + 16, top + 14, kit.M + kit.CW - 4, top + 14);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.PURPLE, 0.85);
    kit.doc.text("THE WEEKLY ACTION THAT MOVES IT", kit.M + 16, top + 19.6);
    kit.doc.line(kit.M + 16, top + 27.6, kit.M + kit.CW - 4, top + 27.6);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text("WHAT I WILL STOP DOING TO MAKE ROOM", kit.M + 16, top + 33.2);
    kit.doc.line(kit.M + 16, top + 41.2, kit.M + kit.CW - 4, top + 41.2);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.ROSE, 0.85);
    kit.doc.text("WHAT IT COSTS ME IF I DO NOT", kit.M + 16, top + 46.8);
    kit.doc.line(kit.M + 16, top + 53.4, kit.M + kit.CW - 4, top + 53.4);
    kit.y = top + 57 + 4.4;
  }
  kit.footer();

  // ---- quarterly review protocol -----------------------------------------
  kit.newPage("cream", "Part Two · Operating System");
  kit.fullPageTitle(
    "Section Ten",
    "The Quarterly Review Protocol",
    "An hour or so, four times a year, to look back before you look ahead.",
  );
  kit.y += 3;
  kit.para(
    "Do this on the same date every quarter, in the same place, with the previous quarter's answers in front of you. The comparison is the useful part: one quarter is an incident, two or three begin to show a pattern.",
    10.2,
  );
  kit.y += 5;

  const protocol: [string, string, number][] = [
    ["Part one — evidence", "Read the three outcomes from the board. Which are true? Write only what is the case, without explaining it.", 3],
    ["Part two — pattern", "Which behavior led to the result, and which one only kept you busy? Name the specific coping move from your shadow section if it appeared.", 3],
    ["Part three — cost", "What did the quarter cost — in money, sleep, relationships, or self-respect? Be exact rather than dramatic.", 2],
    ["Part four — keep", "What worked well enough to keep exactly as it is? This is easy to skip.", 2],
    ["Part five — release", "What are you carrying that is complete? Name it, and name the date you will close it.", 2],
    ["Part six — the next theme", "One sentence. Name something you will do, not something you want to feel. Write it where you will see it daily.", 2],
  ];
  protocol.forEach(([label, body, lines], i) => {
    kit.ensure(30);
    kit.eyebrow(label, kit.C.GOLD_DEEP);
    kit.y += 1.4;
    kit.para(body, 9.8, kit.C.INK_SOFT, "normal", 0, 1.44);
    kit.y += 2;
    kit.writeLines(lines as number);
    kit.y += 3.4;
    if (i === 2) {
      kit.footer();
      kit.newPage("cream", "Part Two · Operating System");
    }
  });

  // the second protocol page would otherwise sit two-thirds empty
  kit.y += 3;
  kit.eyebrow("The annual reset", kit.C.GOLD_DEEP);
  kit.y += 1.6;
  kit.para(
    "Once a year — your birthday is the natural anchor — re-read the Personal Year page and set a single theme for the year ahead. The quarterly review looks back; this one looks forward.",
    9.8,
    kit.C.INK_SOFT,
    "normal",
    0,
    1.44,
  );
  kit.y += 3;
  writeIn(kit, "My theme for the year ahead", 2, "One sentence: something you will do.");
  kit.y += 1;
  callout(
    kit,
    "Keeping this workbook alive",
    "Put four dates in your calendar now, three months apart, under the name of this workbook. Ten minutes with your old answers will tell you more than reading the texts again.",
    kit.C.PURPLE,
  );
  kit.footer();
}

// ---------------------------------------------------------------------------
// Section 11 — printable journals
// ---------------------------------------------------------------------------

export function premiumJournals(kit: PdfKit, profile: NumerologyProfile, name: string) {
  // ---- weekly review spread ----------------------------------------------
  // one page: a second, identical copy would only make the book look longer
  {
    kit.newPage("cream", "Part Two · Printable Journals");
    kit.fullPageTitle(
      "Printable · Weekly Review",
      "The Weekly Review",
      "Ten minutes, the same day each week. Print only this page, as often as you like.",
    );
    kit.y += 3;

    kit.ensure(20);
    kit.font(kit.FONT.ui, "bold", 5.7, kit.C.GOLD_DEEP, 0.85);
    kit.doc.text("WEEK OF", kit.M, kit.y);
    kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
    kit.doc.setLineWidth(0.2);
    kit.doc.line(kit.M + 20, kit.y + 0.8, kit.M + 96, kit.y + 0.8);
    kit.doc.text("PERSONAL MONTH", kit.M + 108, kit.y);
    kit.doc.line(kit.M + 144, kit.y + 0.8, kit.M + kit.CW, kit.y + 0.8);
    kit.y += 8;

    const blocks: [string, number][] = [
      ["What actually happened this week", 3],
      ["Where my shadow pattern ran", 2],
      ["What I avoided, and what it cost", 2],
      ["One thing that worked and should be repeated", 2],
      ["The single priority for next week", 1],
      ["The boundary I will hold", 1],
    ];
    blocks.forEach(([label, lines]) => {
      kit.ensure(14 + lines * 7.4);
      kit.eyebrow(label, kit.C.GOLD_DEEP);
      kit.writeLines(lines);
      kit.y += 3;
    });

    kit.y += 1;
    kit.eyebrow("How aligned did this week feel?", kit.C.PURPLE);
    kit.y += 2.4;
    const cx = kit.M + 6;
    for (let i = 0; i < 5; i++) {
      kit.doc.setDrawColor(kit.C.GOLD_DEEP[0], kit.C.GOLD_DEEP[1], kit.C.GOLD_DEEP[2]);
      kit.doc.setLineWidth(0.4);
      kit.doc.circle(cx + i * 12, kit.y, 3.2, "S");
    }
    kit.y += 9;
    kit.font(kit.FONT.ui, "normal", 5.4, kit.C.INK_FAINT, 0.6);
    kit.doc.text("1 · DRIFTING", cx - 3, kit.y);
    kit.textAt("5 · ALIGNED", cx + 48 + 3, kit.y, "center");
    kit.footer();
  }

  // ---- monthly tracker ---------------------------------------------------
  kit.newPage("cream", "Part Two · Printable Journals");
  kit.fullPageTitle(
    "Printable · Monthly Tracker",
    "The Monthly Tracker",
    "One row per month, a few words in each. Energy from 1 to 5. Read it from top to bottom at the end.",
  );
  kit.y += 3;

  const headers = ["Month", "No.", "Theme", "Energy", "What went well", "What I let go"];
  const widths = [22, 12, 38, 18, 46, 42];
  kit.ensure(14);
  let hx = kit.M;
  kit.font(kit.FONT.ui, "bold", 5.6, kit.C.GOLD_DEEP, 0.8);
  headers.forEach((h2, i) => {
    kit.doc.text(h2.toUpperCase(), hx + 1, kit.y);
    hx += widths[i];
  });
  kit.y += 2.4;
  kit.rule(kit.CW, kit.C.GOLD, 0, 0.4);
  kit.y += 5;

  for (let i = 0; i < 12; i++) {
    kit.ensure(14);
    let x = kit.M;
    kit.font(kit.FONT.body, "normal", 9, kit.C.INK_SOFT, 0);
    const row = profile.forecast[i];
    kit.doc.text(row ? `${MONTH_NAMES[row.month - 1].slice(0, 3)} ${row.year}` : "", x + 1, kit.y);
    x += widths[0];
    const pm = row?.number ?? "";
    kit.font(kit.FONT.display, "bold", 9.6, kit.C.GOLD_DEEP, 0);
    kit.doc.text(String(pm), x + 2, kit.y);
    x += widths[1];
    kit.font(kit.FONT.body, "normal", 8.8, kit.C.INK_SOFT, 0);
    const pmTheme = kit.monthlyFocus[Number(pm)]?.theme ?? "";
    kit.fitText(pmTheme, kit.FONT.body, "normal", 9.4, widths[2] - 3, kit.C.INK_SOFT, 0);
    kit.doc.text(pmTheme, x + 1, kit.y);
    // ruled write-in cells
    const rx = kit.M + widths[0] + widths[1] + widths[2] + widths[3];
    kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
    kit.doc.setLineWidth(0.2);
    kit.doc.line(rx, kit.y + 1.2, rx + widths[4] - 3, kit.y + 1.2);
    kit.doc.line(rx + widths[4], kit.y + 1.2, kit.M + kit.CW, kit.y + 1.2);
    kit.doc.line(rx - widths[3], kit.y + 1.2, rx - 3, kit.y + 1.2);
    kit.y += 15;
  }
  kit.footer();

  // ---- yearly map --------------------------------------------------------
  kit.newPage("cream", "Part Two · Printable Journals");
  kit.fullPageTitle(
    "Printable · The Year At A Glance",
    "The Year At A Glance",
    "Fill this in at the end of the year, and keep it for the next one.",
  );
  kit.y += 3;

  kit.ensure(30);
  kit.font(kit.FONT.ui, "bold", 5.7, kit.C.GOLD_DEEP, 0.85);
  kit.doc.text("YEAR", kit.M, kit.y);
  kit.doc.setDrawColor(kit.C.RULE[0], kit.C.RULE[1], kit.C.RULE[2]);
  kit.doc.setLineWidth(0.2);
  kit.doc.line(kit.M + 14, kit.y + 0.8, kit.M + 60, kit.y + 0.8);
  kit.doc.text("PERSONAL YEAR", kit.M + 72, kit.y);
  kit.doc.line(kit.M + 104, kit.y + 0.8, kit.M + 134, kit.y + 0.8);
  kit.y += 10;

  const yBlocks: [string, number][] = [
    ["The theme that actually defined this year", 2],
    ["The most important thing I built or learned", 2],
    ["The most important thing I released", 2],
    ["The lesson that cost me the most", 3],
    ["What I now know about my own pattern", 3],
    ["What I am taking into next year", 2],
    ["What I am leaving behind", 2],
  ];
  yBlocks.forEach(([label, lines]) => {
    kit.ensure(14 + lines * 7.4);
    kit.eyebrow(label, kit.C.GOLD_DEEP);
    kit.writeLines(lines);
    kit.y += 3;
  });

  kit.y += 2;
  callout(
    kit,
    "The five-year test",
    "Read this page again in five years. You will probably smile at some of it. Mark what is still true.",
    kit.C.PURPLE,
  );
  kit.footer();
}


