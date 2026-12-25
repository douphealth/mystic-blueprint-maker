import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import React from "react";
import PaymentSuccess from "../pages/PaymentSuccess";
import Index from "../pages/Index";
import { saveProfile, isPremiumUnlocked, loadProfile } from "../lib/entitlement";

/**
 * These tests cover the loop that used to be broken: a paying customer landed
 * on /payment-success and had nothing to download.
 *
 * jsPDF is mocked because these assertions are about *delivery wiring*, not
 * layout. Real-engine PDF coverage lives in blueprintPdf.test.ts.
 */

const mockSave = vi.fn();

vi.mock("jspdf", () => ({
  default: vi.fn().mockImplementation(() => ({
    internal: { pageSize: { getWidth: () => 210, getHeight: () => 297 } },
    addPage: vi.fn(),
    save: mockSave,
    text: vi.fn(),
    rect: vi.fn(),
    roundedRect: vi.fn(),
    line: vi.fn(),
    circle: vi.fn(),
    link: vi.fn(),
    setFont: vi.fn(),
    setFontSize: vi.fn(),
    setTextColor: vi.fn(),
    setDrawColor: vi.fn(),
    setLineWidth: vi.fn(),
    setFillColor: vi.fn(),
    addFileToVFS: vi.fn(),
    addFont: vi.fn(),
    setCharSpace: vi.fn(),
    getCharSpace: vi.fn().mockReturnValue(0),
    setLineDashPattern: vi.fn(),
    output: vi.fn().mockReturnValue(new ArrayBuffer(8)),
    getNumberOfPages: vi.fn().mockReturnValue(1),
    splitTextToSize: vi.fn().mockImplementation((txt) => [txt]),
    getTextWidth: vi.fn().mockReturnValue(10),
  })),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: null, session: null, loading: false, signInWithMagicLink: vi.fn(), signOut: vi.fn() }),
}));

// Hoisted so the mock factory below can close over it.
const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));

// Intercept the real transport rather than the backend module. Mocking the
// backend is what previously let this suite stay green while the configured
// backend host did not exist at all.
vi.stubGlobal("fetch", mockFetch);

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn().mockReturnValue({ insert: vi.fn().mockResolvedValue({ error: null }) }),
    auth: {
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      getSession: vi.fn().mockResolvedValue({ data: { session: null } }),
    },
  },
}));

/** The default the suite runs under: the backend is unreachable. */
const backendDown = () => mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));

/** The backend answers. */
const backendSays = (payload: Record<string, unknown>) =>
  mockFetch.mockResolvedValue({ ok: true, status: 200, json: async () => payload });

const renderAt = (ui: React.ReactElement, path = "/payment-success") =>
  render(<MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>);

/** Where Stripe sends a buyer: the success page with a real session id. */
const PAID = "/payment-success?session_id=cs_live_paid123";

/** The backend has the webhook row for this session. */
const sessionConfirmed = () => backendSays({ entitled: true, email: "amara@example.com", source: "stripe_session" });

describe("paid delivery", () => {
  beforeEach(() => {
    window.localStorage.clear();
    mockSave.mockClear();
  });

  it("stores the profile so a later page can rebuild the reading", () => {
    saveProfile("Amara Nightingale", new Date(1990, 4, 15));
    const stored = loadProfile();
    expect(stored?.name).toBe("Amara Nightingale");
    expect(stored?.dob).toBe("1990-05-15");
  });

  it("ignores an empty name or an invalid date", () => {
    saveProfile("", new Date("1990-05-15"));
    expect(loadProfile()).toBeNull();
    saveProfile("Someone", new Date("not a date"));
    expect(loadProfile()).toBeNull();
  });

  it("hands the premium PDF to a buyer whose profile is still stored", async () => {
    saveProfile("Amara Nightingale", new Date(1990, 4, 15));
    sessionConfirmed();

    renderAt(<PaymentSuccess />, PAID);

    // the download card is present...
    expect(await screen.findByText(/Complete Mystical Blueprint · Unlocked/i, {}, { timeout: 8000 })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /Making your PDF|Download the Complete Mystical Blueprint/i })).toBeInTheDocument();
    // ...and it fires automatically, so the buyer gets the file without hunting
    await vi.waitFor(() => expect(mockSave).toHaveBeenCalled(), { timeout: 5000 });
    // the entitlement is recorded, which is what turns the paywall off
    expect(isPremiumUnlocked()).toBe(true);
  });

  it("asks for the details again rather than delivering nothing", async () => {
    // no stored profile — different browser, or storage unavailable
    sessionConfirmed();
    renderAt(<PaymentSuccess />, PAID);

    expect(await screen.findByText(/Full birth name/i)).toBeInTheDocument();
    expect(screen.queryByText(/Complete Mystical Blueprint · Unlocked/i)).not.toBeInTheDocument();
  });

  it("generates the premium edition from manually entered details", async () => {
    sessionConfirmed();
    const { container } = renderAt(<PaymentSuccess />, PAID);

    fireEvent.change(await screen.findByPlaceholderText(/birth certificate/i), {
      target: { value: "Amara Nightingale" },
    });
    fireEvent.change(container.querySelector("#delivery-month") as Element, { target: { value: "5" } });
    fireEvent.change(container.querySelector("#delivery-day") as Element, { target: { value: "15" } });
    fireEvent.change(container.querySelector("#delivery-year") as Element, { target: { value: "1990" } });
    fireEvent.click(screen.getByText(/Make my Complete Mystical Blueprint/i));

    expect(await screen.findByText(/Complete Mystical Blueprint · Unlocked/i)).toBeInTheDocument();
    await vi.waitFor(() => expect(mockSave).toHaveBeenCalled(), { timeout: 5000 });
  });

  it("does not build a paid PDF from a name it cannot read", async () => {
    sessionConfirmed();
    const { container } = renderAt(<PaymentSuccess />, PAID);
    fireEvent.change(await screen.findByPlaceholderText(/birth certificate/i), { target: { value: "Μαρία Παπαδοπούλου" } });
    fireEvent.change(container.querySelector("#delivery-month") as Element, { target: { value: "5" } });
    fireEvent.change(container.querySelector("#delivery-day") as Element, { target: { value: "15" } });
    fireEvent.change(container.querySelector("#delivery-year") as Element, { target: { value: "1990" } });
    fireEvent.click(screen.getByText(/Make my Complete Mystical Blueprint/i));
    expect(await screen.findByText(/Latin letters/i)).toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("rejects an incomplete manual entry with a clear message", async () => {
    sessionConfirmed();
    renderAt(<PaymentSuccess />, PAID);
    fireEvent.click(await screen.findByText(/Make my Complete Mystical Blueprint/i, {}, { timeout: 8000 }));
    expect(await screen.findByText(/enter your full birth name/i)).toBeInTheDocument();
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("unlocks nothing when the page is opened without a session id", async () => {
    saveProfile("Amara Nightingale", new Date(1990, 4, 15));
    backendSays({ entitled: false, reason: "not_found" });

    renderAt(<PaymentSuccess />, "/payment-success");

    expect(await screen.findByText(/No purchase to confirm here/i, {}, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.queryByText(/Complete Mystical Blueprint · Unlocked/i)).not.toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("offers a retry, not the file, when the session cannot be confirmed", async () => {
    saveProfile("Amara Nightingale", new Date(1990, 4, 15));
    backendDown();

    renderAt(<PaymentSuccess />, "/payment-success?session_id=cs_live_madeup");

    expect(await screen.findByText(/Still confirming your payment/i, {}, { timeout: 8000 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Check again/i })).toBeInTheDocument();
    expect(isPremiumUnlocked()).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();
  });

  it("shows the download instead of the paywall to a returning buyer", async () => {
    window.localStorage.setItem("md:premium-unlocked", new Date().toISOString());

    Object.defineProperty(window, "location", {
      writable: true,
      value: { ...window.location, search: "?name=Jane+Doe&dob=1995-10-22" },
    });

    render(<Index />);

    expect(await screen.findByText(/Complete Mystical Blueprint · Unlocked/i, {}, { timeout: 20000 })).toBeInTheDocument();
    // the upsell must not be shown a second time
    expect(screen.queryByText(/Unlock The Complete Mystical Blueprint/i)).not.toBeInTheDocument();
  }, 30_000);
});
