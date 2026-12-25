import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import React from "react";

/**
 * A made-up Stripe and a made-up WordPress that behave like the live ones,
 * including the known weakness that a second purchase with the same email
 * replaces the first session id. No real service is ever called.
 */
const { mockFetch, mockSave } = vi.hoisted(() => ({ mockFetch: vi.fn(), mockSave: vi.fn() }));
vi.stubGlobal("fetch", mockFetch);

vi.mock("@/lib/blueprintPdf", () => ({
  generateBlueprintPdf: vi.fn((profile: unknown, name: string) => ({ save: () => mockSave(name, profile) })),
}));

import PaymentSuccess from "../pages/PaymentSuccess";
import Restore from "../pages/Restore";
import Index from "../pages/Index";
import PremiumPaywall from "../components/PremiumPaywall";
import { isPremiumUnlocked, loadProfile, markPremiumUnlocked, pendingSession, resolveEntitlement, saveProfile } from "../lib/entitlement";
import { nameUnreadable } from "../lib/numerology";

type Mode = "up" | "down" | "500" | "badjson" | "hang";
const server = {
  rows: [] as { email: string; sid: string }[],
  mode: "up" as Mode,
  mails: [] as string[],
  /** Live behaviour of mdx_ent_grant(): match on session id, else overwrite by email. */
  webhook(email: string, sid: string) {
    const row = this.rows.find((r) => r.sid === sid) ?? this.rows.find((r) => r.email === email);
    if (row) Object.assign(row, { email, sid }); else this.rows.push({ email, sid });
  },
};
const calls = (route: string) => mockFetch.mock.calls.filter((c) => String(c[0]).endsWith(route));

const SID = "cs_live_madeupsession0001";
const at = (ui: React.ReactElement, path: string) => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);
const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const oldCustomer = () => { markPremiumUnlocked(); localStorage.setItem("md:buyer-email", "old@example.com"); };

beforeAll(async () => {
  // loaded on demand by the app; fetched here so fake timers do not race them
  await Promise.all([import("@/lib/wpBackend"), import("@/lib/premiumApi"), import("@/lib/blueprintPdf"), import("@/components/Reading")]);
});

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  Object.assign(server, { rows: [], mode: "up", mails: [] });
  mockSave.mockClear();
  mockFetch.mockReset();
  mockFetch.mockImplementation((url: string, init: RequestInit) => {
    if (server.mode === "down") return Promise.reject(new TypeError("Failed to fetch"));
    if (server.mode === "hang") return new Promise((_, no) => init.signal?.addEventListener("abort", () => no(new Error("aborted"))));
    if (server.mode === "500") return Promise.resolve({ ok: false, status: 500, json: async () => ({}) });
    if (server.mode === "badjson") return Promise.resolve({ ok: true, status: 200, json: async () => { throw new SyntaxError("x"); } });
    const b = JSON.parse(String(init.body));
    const say = (o: unknown) => Promise.resolve({ ok: true, status: 200, json: async () => o });
    if (url.endsWith("/verify-entitlement")) {
      const row = b.token ? server.rows.find((r) => `tok.${r.email}` === b.token) : server.rows.find((r) => r.sid === b.session_id);
      return say(row ? { entitled: true, email: row.email } : { entitled: false, reason: b.token ? "bad_token" : b.session_id ? "not_found" : "use_restore_link" });
    }
    if (url.endsWith("/request-restore")) { if (server.rows.some((r) => r.email === b.email)) server.mails.push(b.email); return say({ ok: true }); }
    if (url.endsWith("/create-payment")) return say({ url: "https://checkout.stripe.com/c/pay/madeup", mode: "session" });
    return say({});
  });
  vi.useFakeTimers();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("a payment message that is late", () => {
  it("unlocks by itself, once, while the page is open", async () => {
    saveProfile("Amara Nightingale", new Date(1990, 4, 15));
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    expect(screen.getByText(/Still confirming your payment/i)).toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();
    server.webhook("amara@example.com", SID);
    await pass(16_000);
    expect(screen.getByText(/Payment received/i)).toBeInTheDocument();
    await pass(60_000);
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(pendingSession()).toBeNull();
  });

  it("asks less often after five minutes, stops after half an hour, says so, and never unlocks without an answer", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    await pass(301_000);
    expect(calls("/verify-entitlement").length).toBe(8 + 20);
    expect(screen.getByText(/keeps checking by itself/i)).toBeInTheDocument();
    await pass(3_600_000);
    expect(calls("/verify-entitlement").length).toBe(8 + 20 + 25);
    expect(screen.getByText(/has stopped checking by itself/i)).toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(false);
  });

  it("gives the buyer something a person can act on when the message never comes", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    const mail = screen.getByRole("link", { name: /email us about this order/i }).getAttribute("href")!;
    expect(mail).toMatch(/^mailto:info@mysticaldigits\.com\?/);
    expect(decodeURIComponent(mail)).toContain(`Order reference: ${SID}`);
    fireEvent.click(screen.getByRole("button", { name: /copy my order link/i }));
    await pass(50);
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/payment-success?session_id=${SID}`);
    expect(screen.getByText(/^Copied\./)).toBeInTheDocument();
    // the paid session is still remembered after asking for help
    expect(pendingSession()).toBe(SID);
  });

  it("is picked up on the next visit after the tab was closed", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(1_000); // closed before the first round of checks is over
    cleanup();
    expect(pendingSession()).toBe(SID);
    server.webhook("amara@example.com", SID);
    at(<Index />, "/");
    await pass(100);
    expect(screen.getByText(/Your payment is confirmed/i)).toBeInTheDocument();
    expect(screen.queryByText(/still being confirmed/i)).toBeNull();
    expect(isPremiumUnlocked()).toBe(true);
  });

  it("still missing: says not to pay again, and /payment-success carries on without the id", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    cleanup();
    at(<Index />, "/");
    await pass(100);
    expect(screen.getByText(/please don't pay again/i)).toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(false);
    cleanup();
    render(<PremiumPaywall />);
    expect(screen.getByText(/please don't pay again/i)).toBeInTheDocument();
    cleanup();
    at(<PaymentSuccess />, "/payment-success");
    await pass(13_000);
    expect(screen.getByText(/Still confirming your payment/i)).toBeInTheDocument();
    server.webhook("amara@example.com", SID);
    fireEvent.click(screen.getByText(/Check again/i));
    await pass(1_000);
    expect(screen.getByText(/Payment received/i)).toBeInTheDocument();
  });

  it("is forgotten after 30 days, and junk in the address is never kept", async () => {
    await act(async () => { const p = resolveEntitlement({ sessionId: SID, quick: true }); await vi.advanceTimersByTimeAsync(10); await p; });
    expect(pendingSession()).toBe(SID);
    vi.setSystemTime(Date.now() + 31 * 86_400_000);
    expect(pendingSession()).toBeNull();
    localStorage.clear();
    for (const junk of ["<script>", "abc", "cs_", "{CHECKOUT_SESSION_ID}"]) await resolveEntitlement({ sessionId: junk, quick: true });
    expect(pendingSession()).toBeNull();
    localStorage.setItem("md:pending-session", "not json");
    expect(pendingSession()).toBeNull();
  });
});

describe("failures of the server", () => {
  for (const mode of ["down", "500", "badjson", "hang"] as Mode[]) {
    it(`${mode}: nothing unlocks, nothing is lost, and it recovers`, async () => {
      server.mode = mode;
      server.webhook("amara@example.com", SID);
      at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
      await pass(8_000);
      expect(screen.getByText(/couldn't reach our server/i)).toBeInTheDocument();
      expect(isPremiumUnlocked()).toBe(false);
      expect(pendingSession()).toBe(SID);
      server.mode = "up";
      await pass(16_000);
      expect(screen.getByText(/Payment received/i)).toBeInTheDocument();
    });
  }
});

describe("double clicks", () => {
  it("opens one checkout", async () => {
    render(<PremiumPaywall email="amara@example.com" />);
    const buy = screen.getByRole("button", { name: /Unlock The Complete Mystical Blueprint/i });
    fireEvent.click(buy); fireEvent.click(buy); fireEvent.click(buy);
    await pass(100);
    expect(calls("/create-payment").length).toBe(1);
  });

  it("checks once and makes one PDF", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    server.webhook("amara@example.com", SID);
    const before = calls("/verify-entitlement").length;
    const again = screen.getByText(/Check again/i);
    fireEvent.click(again); fireEvent.click(again);
    await pass(1_000);
    expect(calls("/verify-entitlement").length).toBe(before + 1);
    fireEvent.change(screen.getByLabelText(/Full birth name/i), { target: { value: "Amara Nightingale" } });
    fireEvent.change(screen.getByLabelText("Month"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Day"), { target: { value: "15" } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "1990" } });
    const make = screen.getByText(/Make my Complete Mystical Blueprint/i);
    fireEvent.click(make); fireEvent.click(make);
    await pass(1_000);
    expect(mockSave).toHaveBeenCalledTimes(1);
  });
});

describe("customers who already bought", () => {
  for (const mode of ["up", "down", "500", "hang"] as Mode[]) {
    it(`keep the download on their reading page (server ${mode})`, async () => {
      oldCustomer();
      saveProfile("Lynn Byrd", new Date(1961, 1, 3));
      server.mode = mode;
      window.history.replaceState(null, "", "/#reading");
      at(<Index />, "/");
      await pass(500);
      fireEvent.click(screen.getByRole("button", { name: /Download the Complete Mystical Blueprint/i }));
      await pass(1_000);
      expect(mockSave).toHaveBeenCalledTimes(1);
      expect(screen.queryByText(/Unlock The Complete Mystical Blueprint/i)).toBeNull();
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it(`keep it on an old success link too (server ${mode})`, async () => {
      oldCustomer();
      saveProfile("Old Customer", new Date(1961, 1, 3));
      server.mode = mode;
      at(<PaymentSuccess />, "/payment-success?session_id=cs_live_oldpurchase00001");
      await pass(14_000);
      expect(screen.getByText("Your Complete Mystical Blueprint")).toBeInTheDocument();
      await pass(1_000);
      expect(mockSave).toHaveBeenCalledTimes(1);
      expect(pendingSession()).toBeNull();
    });
  }

  it("restore on a new device with the emailed link", async () => {
    server.webhook("old@example.com", "cs_live_oldpurchase00001");
    window.history.replaceState(null, "", "/restore#token=tok.old@example.com");
    at(<Restore />, "/restore");
    await pass(500);
    expect(screen.getByText(/Your Complete Mystical Blueprint is unlocked/i)).toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(true);
  });

  it("two purchases with one email: both browsers and the email link still open", async () => {
    server.webhook("old@example.com", "cs_live_firstpurchase0001");
    server.webhook("old@example.com", "cs_live_secondpurchase001"); // the live server forgets the first id
    const second = await resolveEntitlement({ sessionId: "cs_live_secondpurchase001" });
    expect(second.source).toBe("server");
    const first = resolveEntitlement({ sessionId: "cs_live_firstpurchase0001" });
    await pass(13_000);
    expect((await first).entitled).toBe(true); // this browser was unlocked before
    localStorage.clear();
    expect((await resolveEntitlement({ restoreToken: "tok.old@example.com" })).entitled).toBe(true);
  });
});

describe("names that cannot be read", () => {
  it("tells unreadable names from fine ones", () => {
    for (const bad of ["Μαρία Παπαδοπούλου", "Иван Петров", "Maria Παππά", "李小龙", ""]) expect(nameUnreadable(bad)).toBe(true);
    for (const ok of ["José Núñez", "Zoë Ångström", "Łukasz Groß", "Anne-Marie O'Neil", "Lynn Byrd", "John Smith 3rd", "J."]) expect(nameUnreadable(ok)).toBe(false);
  });

  it("an old customer with a saved Greek name is asked again, then gets a real PDF", async () => {
    oldCustomer();
    saveProfile("Μαρία Παπαδοπούλου", new Date(1990, 4, 15));
    server.webhook("old@example.com", SID);
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(2_000);
    expect(mockSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Your purchase is safe/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Day")).toHaveValue("15");
    fireEvent.change(screen.getByLabelText(/Full birth name/i), { target: { value: "Μαρία" } });
    fireEvent.click(screen.getByText(/Make my Complete Mystical Blueprint/i));
    expect(screen.getByRole("alert")).toHaveTextContent(/Latin letters/i);
    fireEvent.change(screen.getByLabelText(/Full birth name/i), { target: { value: "Maria Papadopoulou" } });
    fireEvent.click(screen.getByText(/Make my Complete Mystical Blueprint/i));
    await pass(1_000);
    expect(mockSave).toHaveBeenCalledTimes(1);
    const profile = mockSave.mock.calls[0][1] as Record<string, number>;
    for (const k of ["expression", "soulUrge", "personality"]) expect(profile[k]).toBeGreaterThan(0);
    expect(loadProfile()?.name).toBe("Maria Papadopoulou");
  });

  it("a saved future date is asked again", async () => {
    oldCustomer();
    saveProfile("Anna Smith", new Date(2090, 0, 1));
    at(<PaymentSuccess />, "/payment-success");
    await pass(2_000);
    expect(mockSave).not.toHaveBeenCalled();
    expect(screen.getByLabelText(/Full birth name/i)).toHaveValue("Anna Smith");
  });

  it("the reading page asks an old customer again instead of offering a PDF of zeros", async () => {
    oldCustomer();
    saveProfile("Μαρία Παππά", new Date(1990, 4, 15));
    at(<Index />, "/");
    fireEvent.click(screen.getByText(/Welcome back/i));
    await pass(500);
    expect(screen.getByText(/Your purchase is safe/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Download the Complete Mystical Blueprint/i })).toBeNull();
    fireEvent.change(screen.getByLabelText(/Full birth name/i), { target: { value: "Maria Pappa" } });
    fireEvent.click(screen.getByText(/Make my Complete Mystical Blueprint/i));
    await pass(1_000);
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(mockSave.mock.calls[0][0]).toBe("Maria Pappa");
  });
});
