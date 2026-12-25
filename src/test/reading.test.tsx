import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import Index from "../pages/Index";
import { calculateForecast, calculatePersonalMonth, calculateFullProfile, nameProblem } from "../lib/numerology";
import { loadBuyerEmail, loadProfile } from "../lib/entitlement";

const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));
vi.stubGlobal("fetch", mockFetch);

const DOB = new Date(1990, 6, 22);

describe("rolling forecast", () => {
  it("keeps every number with its own month, across the new year", () => {
    const f = calculateForecast(DOB, new Date(2026, 10, 15));
    expect(f).toHaveLength(12);
    expect(f.map((m) => `${m.year}-${m.month}`)).toEqual([
      "2026-11", "2026-12", "2027-1", "2027-2", "2027-3", "2027-4",
      "2027-5", "2027-6", "2027-7", "2027-8", "2027-9", "2027-10",
    ]);
    for (const m of f) expect(m.number).toBe(calculatePersonalMonth(DOB, m.year, m.month));
    // Worked by hand. Personal Year 2026: 7 + 22 + 1 = 30 = 3; 2027: 7 + 22 + 11 = 40 = 4.
    // Nov 3 + 11 = 5, Dec 3 + 12 = 6, Jan 4 + 1 = 5, Feb 4 + 2 = 6.
    expect(f.slice(0, 4).map((m) => m.number)).toEqual([5, 6, 5, 6]);
  });

  it("does not skip a month when today is the 31st", () => {
    expect(calculateForecast(DOB, new Date(2026, 0, 31)).map((m) => m.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe("names", () => {
  it("rejects what cannot be calculated and accepts accented Latin names", () => {
    expect(nameProblem("12345")).toBeTruthy();
    expect(nameProblem("Μαρία Παπαδοπούλου")).toBeTruthy();
    expect(nameProblem("José Álvarez")).toBeFalsy();
    expect(nameProblem("Søren Łukasz Weiß")).toBeFalsy();
    const p = calculateFullProfile("Søren Łukasz Weiß", DOB);
    expect(p.expression * p.soulUrge * p.personality).toBeGreaterThan(0);
  });
});

describe("from the form to the full reading", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, "", "/");
    mockFetch.mockReset();
  });

  const fillForm = (name: string, m: string, d: string, y: string) => {
    fireEvent.change(screen.getByLabelText("Full birth name"), { target: { value: name } });
    fireEvent.change(screen.getByLabelText("Month"), { target: { value: m } });
    fireEvent.change(screen.getByLabelText("Day"), { target: { value: d } });
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: y } });
    fireEvent.click(screen.getByText(/Show my numbers/i));
  };

  it("shows six numbers before asking for an email, then opens everything at once", async () => {
    // A request that never answers must not hold the reading back.
    mockFetch.mockReturnValue(new Promise(() => {}));
    render(<Index />);
    fillForm("Ada Lovelace", "7", "22", "1990");

    const nav = await screen.findByRole("navigation", { name: /six numbers/i }, { timeout: 15000 });
    expect(within(nav).getAllByRole("button")).toHaveLength(6);
    expect(screen.queryByRole("heading", { name: /Your next 12 months/i })).toBeNull();

    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "ada@example.com" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByText(/Unlock My Free Blueprint/i));

    expect(await screen.findByRole("heading", { name: /Your next 12 months/i })).toBeInTheDocument();
    expect(screen.getByText(/Sending your guide to ada@example.com/i)).toBeInTheDocument();
    expect(loadBuyerEmail()).toBe("ada@example.com");
  }, 30_000);

  it("refuses a date that does not exist", () => {
    render(<Index />);
    fillForm("Ada Lovelace", "2", "30", "1990");
    expect(screen.getByRole("alert")).toHaveTextContent(/real birth date/i);
  });

  it("welcomes a returning visitor and forgets them on request", () => {
    window.localStorage.setItem("md:blueprint-profile", JSON.stringify({ name: "Ada Lovelace", dob: "1990-07-22", savedAt: "" }));
    window.localStorage.setItem("md:buyer-email", "ada@example.com");
    render(<Index />);
    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    fireEvent.click(screen.getByText(/Remove it from this device/i));
    expect(screen.queryByText(/Welcome back/i)).toBeNull();
    expect(loadProfile()).toBeNull();
    expect(loadBuyerEmail()).toBeNull();
  });
});

describe("back from checkout", () => {
  it("returns to the saved reading, not to an empty form", async () => {
    window.localStorage.setItem("md:blueprint-profile", JSON.stringify({ name: "Ada Lovelace", dob: "1990-07-22", savedAt: "" }));
    window.localStorage.setItem("md:buyer-email", "ada@example.com");
    window.history.replaceState(null, "", "/#reading");
    render(<Index />);
    expect(await screen.findByRole("heading", { name: "Ada Lovelace" }, { timeout: 15000 })).toBeInTheDocument();
    expect(await screen.findByText(/Unlock The Complete Mystical Blueprint/i)).toBeInTheDocument();
    expect(window.location.hash).toBe("");
  }, 30_000);
});
