import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import React from "react";

/** Cancelled, offline and never confirmed: what the buyer reads and can do. No real service is called. */
const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));
vi.stubGlobal("fetch", mockFetch);
vi.mock("@/lib/blueprintPdf", () => ({ generateBlueprintPdf: vi.fn(() => ({ save: vi.fn() })) }));

import ConsentBanner from "../components/ConsentBanner";
import ErrorBoundary from "../components/ErrorBoundary";
import PremiumPaywall from "../components/PremiumPaywall";
import RestorePurchase from "../components/RestorePurchase";
import Index from "../pages/Index";
import PaymentCanceled from "../pages/PaymentCanceled";
import PaymentSuccess from "../pages/PaymentSuccess";
import Privacy from "../pages/Privacy";
import Restore from "../pages/Restore";
import { isPremiumUnlocked, markPremiumUnlocked, pendingSession, rememberCheckout, saveBuyerEmail, saveProfile } from "../lib/entitlement";
import { pdfProblem } from "../lib/loadProblem";

const SID = "cs_live_madeupsession0001";
let online = true;
let paid = false;
const at = (ui: React.ReactElement, path = "/") => render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);
const pass = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });
const connection = async (on: boolean) => {
  online = on;
  await act(async () => { window.dispatchEvent(new Event(on ? "online" : "offline")); });
};
const asked = (route = "/verify-entitlement") => mockFetch.mock.calls.filter((c) => String(c[0]).endsWith(route)).length;
const words = () => document.body.textContent!.replace(/\s+/g, " ");

beforeAll(async () => {
  Object.defineProperty(navigator, "onLine", { configurable: true, get: () => online });
  await Promise.all([import("@/lib/wpBackend"), import("@/lib/premiumApi"), import("@/components/Reading")]);
});
beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  online = true;
  paid = false;
  mockFetch.mockReset();
  mockFetch.mockImplementation(async (url: string) => {
    if (!online) throw new TypeError("Failed to fetch");
    const body = url.endsWith("/create-payment")
      ? { url: `${window.location.origin}/#pay` }
      : paid ? { entitled: true, email: "buyer@example.com" } : { entitled: false, reason: "not_found" };
    return { ok: true, status: 200, json: async () => body };
  });
  vi.useFakeTimers();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("after leaving the checkout", () => {
  it("says that nothing was charged, and offers the reading and the checkout", async () => {
    saveProfile("Jane Sample", new Date(1990, 5, 21));
    at(<PaymentCanceled />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("You left the checkout");
    expect(words()).toContain("this checkout didn't charge you");
    expect(screen.getByRole("button", { name: "Back to my reading" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /restore your purchase/i }).getAttribute("href")).toBe("/restore");
    fireEvent.click(screen.getByRole("button", { name: "Go back to the checkout" }));
    await pass(50);
    expect(asked("/create-payment")).toBe(1);
    expect(window.location.hash).toBe("#pay");
  });

  it("does not offer a second payment while an earlier one is being confirmed, or to an owner", async () => {
    localStorage.setItem("md:pending-session", JSON.stringify({ id: SID, at: Date.now() }));
    at(<PaymentCanceled />);
    expect(words()).toContain("please don't pay again");
    expect(words()).not.toContain("whenever you like");
    expect(screen.queryByRole("button", { name: /checkout/i })).toBeNull();
    cleanup();
    markPremiumUnlocked();
    at(<PaymentCanceled />);
    expect(words()).toContain("already unlocked in this browser");
    expect(screen.queryByRole("button", { name: /checkout/i })).toBeNull();
  });
});

describe("offline", () => {
  it("the buy button stays here and says why, instead of leaving for an error page", async () => {
    render(<PremiumPaywall />);
    await connection(false);
    fireEvent.click(screen.getByRole("button", { name: /unlock the complete/i }));
    await pass(5_000);
    expect(words()).toContain("You're offline, so the checkout can't open. Nothing was charged.");
    expect(asked("/create-payment")).toBe(0);
    expect(window.location.hash).toBe("");
    await connection(true);
    fireEvent.click(screen.getByRole("button", { name: /unlock the complete/i }));
    await pass(50);
    expect(window.location.hash).toBe("#pay");
  });

  it("a buyer who comes back from Stripe without a connection is told so, and is unlocked when it returns", async () => {
    online = false;
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(1_000);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("You're offline");
    expect(words()).toContain("please don't pay again");
    fireEvent.click(screen.getByRole("button", { name: "Check again" }));
    expect(screen.getByText(/still offline/i)).toBeTruthy();
    expect(isPremiumUnlocked()).toBe(false);
    paid = true;
    await connection(true);
    await pass(100);
    expect(screen.getByText("Payment received")).toBeTruthy();
  });

  it("an unlock link opened offline is kept and checked again by itself", async () => {
    online = false;
    window.history.replaceState(null, "", "/restore#token=tok.sig");
    at(<Restore />, "/restore");
    await pass(50);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("You're offline");
    paid = true;
    await connection(true);
    await pass(100);
    expect(screen.getByText(/Your Complete Mystical Blueprint is unlocked/i)).toBeTruthy();
  });

  it("an unlock link pasted into the tab that already shows the restore page is used", async () => {
    window.history.replaceState(null, "", "/restore");
    at(<Restore />, "/restore");
    await pass(50);
    expect(words()).toContain("Restore your Complete Mystical Blueprint");
    paid = true;
    window.history.replaceState(null, "", "/restore#token=tok.sig");
    await act(async () => { window.dispatchEvent(new Event("hashchange")); });
    await pass(50);
    expect(screen.getByText(/Your Complete Mystical Blueprint is unlocked/i)).toBeTruthy();
    expect(window.location.hash).toBe("");
  });

  it("restore by email says that this device is offline", async () => {
    online = false;
    render(<RestorePurchase defaultEmail="buyer@example.com" startOpen />);
    fireEvent.click(screen.getByText(/Email me a link/i));
    await pass(50);
    expect(screen.getByRole("alert").textContent).toContain("You're offline");
  });

  it("a PDF that could not be made is explained without technical words", () => {
    const failed = new TypeError("Failed to fetch dynamically imported module: https://x/assets/a.js");
    online = false;
    expect(pdfProblem(failed)).toMatch(/^You're offline/);
    online = true;
    expect(pdfProblem(failed)).toMatch(/Reload the page/);
    expect(pdfProblem(new Error("x is undefined"))).not.toContain("undefined");
  });
});

describe("a part of the app that does not load", () => {
  const Fails = ({ message }: { message: string }): React.ReactElement => { throw new Error(message); };
  const chunk = "Failed to fetch dynamically imported module: https://x/assets/PaymentSuccess-1.js";
  beforeEach(() => { vi.spyOn(console, "error").mockImplementation(() => undefined); });
  afterEach(() => { vi.mocked(console.error).mockRestore(); });

  it("offline on the success page: no claim that nothing was charged, and the order stays in the address", async () => {
    window.history.replaceState(null, "", `/payment-success?session_id=${SID}`);
    online = false;
    render(<ErrorBoundary><Fails message={chunk} /></ErrorBoundary>);
    expect(screen.getByRole("heading").textContent).toBe("You're offline");
    expect(words()).toContain("please don't pay again");
    expect(words()).not.toMatch(/nothing was charged/i);
    expect(window.location.search).toContain(SID);
    await connection(true);
    expect(screen.getByRole("button", { name: "Load the page again" })).toBeTruthy();
  });

  it("keeps the order number from the first moment, before the success page has loaded", () => {
    window.history.replaceState(null, "", `/payment-success?session_id=${SID}`);
    rememberCheckout();
    expect(pendingSession()).toBe(SID);
    localStorage.clear();
    window.history.replaceState(null, "", "/payment-success?session_id=<script>");
    rememberCheckout();
    window.history.replaceState(null, "", `/?session_id=${SID}`);
    rememberCheckout();
    expect(pendingSession()).toBeNull();
  });

  it("a fault in the reading still offers a fresh start", () => {
    render(<ErrorBoundary><Fails message="x is undefined" /></ErrorBoundary>);
    expect(screen.getByRole("button", { name: "Start over" })).toBeTruthy();
  });
});

describe("Stripe's confirmation does not arrive", () => {
  it("'Check again' keeps the page, asks once and says what came of it", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    const before = asked();
    fireEvent.click(screen.getByRole("button", { name: "Check again" }));
    expect(screen.getByRole("button", { name: "Checking…" })).toBeTruthy();
    expect(screen.getByText(/Still confirming your payment/)).toBeTruthy();
    await pass(700);
    expect(asked()).toBe(before + 1);
    expect(screen.getByText("Checked just now: not confirmed yet.")).toBeTruthy();
    expect(words()).toMatch(/Last checked at \d/);
  });

  it("writes the message to support: order, date and email, readable on the page", async () => {
    vi.setSystemTime(new Date(2026, 11, 25, 9));
    saveBuyerEmail("buyer@example.com");
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    const text = screen.getByRole("region", { name: /still locked/i }).textContent!;
    for (const part of ["To: info@mysticaldigits.com", "I paid for the Complete Mystical Blueprint", `Order reference: ${SID}`, "Date of the checkout: 2026-12-25", "Email I paid with: buyer@example.com"]) {
      expect(text).toContain(part);
    }
    const mail = decodeURIComponent(screen.getByRole("link", { name: /email us about this order/i }).getAttribute("href")!);
    expect(mail).toContain("Email I paid with: buyer@example.com");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    fireEvent.click(screen.getByRole("button", { name: "Copy the message" }));
    await pass(10);
    expect(writeText.mock.calls[0][0]).toContain(`Order reference: ${SID}`);
    await pass(120_000);
    expect(screen.getByText("This is taking longer than usual")).toBeTruthy();
  });

  it("asks at once when the buyer returns to the tab", async () => {
    at(<PaymentSuccess />, `/payment-success?session_id=${SID}`);
    await pass(13_000);
    await pass(11_000);
    paid = true;
    await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
    await pass(50);
    expect(screen.getByText("Payment received")).toBeTruthy();
  });

  it("the first page also asks again when the connection returns", async () => {
    localStorage.setItem("md:pending-session", JSON.stringify({ id: SID, at: Date.now() }));
    online = false;
    at(<Index />);
    await pass(50);
    expect(words()).toContain("still being confirmed");
    paid = true;
    await connection(true);
    await pass(50);
    expect(words()).toContain("Your payment is confirmed and your Complete Mystical Blueprint is unlocked");
  });
});

describe("words", () => {
  it("the analytics question is complete on every screen, and its answers are named as on the privacy page", () => {
    render(<ConsentBanner />);
    const bar = screen.getByRole("dialog", { name: "Analytics choice" });
    expect(bar.textContent).toContain("May Google Analytics count your visit? It sets cookies. We never send it your name, birth date or email.");
    expect(bar.querySelector(".truncate, .hidden")).toBeNull();
    expect([...bar.querySelectorAll("button")].map((b) => b.textContent)).toEqual(["No thanks", "Allow analytics"]);
    cleanup();
    at(<Privacy />);
    for (const answer of ["Allow analytics", "No thanks"]) expect(words()).toContain(`"${answer}"`);
  });

  it("the offer says that Stripe may show another currency", () => {
    render(<PremiumPaywall />);
    expect(words()).toContain("US$7.99 one-time");
    expect(words()).toContain("may show the price in your own currency; you see the exact amount before you pay");
  });
});
