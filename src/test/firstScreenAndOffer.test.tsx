import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Index from "../pages/Index";
import { REFUND_DAYS } from "../lib/editions";

const { mockFetch } = vi.hoisted(() => ({ mockFetch: vi.fn() }));
vi.stubGlobal("fetch", mockFetch);
vi.setConfig({ testTimeout: 60_000 });

const html = readFileSync("index.html", "utf8");
const LONG = { timeout: 15000 };
const words = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
  mockFetch.mockReset();
  mockFetch.mockReturnValue(new Promise(() => {}));
});

const showNumbers = async () => {
  render(<Index />);
  fireEvent.change(screen.getByLabelText("Full birth name"), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText("Month"), { target: { value: "7" } });
  fireEvent.change(screen.getByLabelText("Day"), { target: { value: "22" } });
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "1990" } });
  fireEvent.click(screen.getByText(/Show my numbers/i));
  await screen.findByRole("navigation", { name: /six numbers/i }, LONG);
};

describe("the first screen before the script runs", () => {
  const page = new DOMParser().parseFromString(html, "text/html");
  const root = page.getElementById("root")!;

  it("has the same words and classes as the app", () => {
    render(<Index />);
    const real = screen.getByRole("heading", { level: 1 });
    const still = root.querySelector("h1")!;
    expect(words(still.textContent)).toBe(words(real.textContent));
    expect(still.className).toBe(real.className);
    expect(words(still.nextElementSibling?.textContent)).toBe(words(real.nextElementSibling?.textContent));
    expect(still.nextElementSibling?.className).toBe(real.nextElementSibling?.className);
    expect(still.previousElementSibling?.className).toBe(real.previousElementSibling?.className);
  });

  it("is taken away on other pages and for somebody who has been here", () => {
    const code = root.nextElementSibling!.textContent!;
    const left = (address: string, saved?: string) => {
      const box = document.createElement("div");
      box.id = "root";
      box.textContent = "text";
      document.body.replaceChildren(box);
      window.localStorage.clear();
      if (saved) window.localStorage.setItem(saved, "x");
      window.history.replaceState(null, "", address);
      new Function(code)();
      return box.textContent;
    };
    expect(left("/")).toBe("text");
    expect(left("/?utm_source=mail")).toBe("text");
    expect(left("/payment-success?session_id=cs_live_x")).toBe("");
    expect(left("/?name=Ada&dob=1990-07-22")).toBe("");
    expect(left("/#reading")).toBe("");
    expect(left("/", "md:blueprint-profile")).toBe("");
    expect(left("/", "md:pending-session")).toBe("");
    document.body.replaceChildren();
  });
});

describe("the way to the paid edition", () => {
  it("can be looked at and bought without the email step", async () => {
    await showNumbers();
    expect(screen.queryByText(/Go Deeper/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "See what is in it" }));
    expect(await screen.findByText(/Go Deeper/)).toBeInTheDocument();
    expect(screen.getByText(/US\$7\.99, paid once/)).toBeInTheDocument();
    expect(screen.queryByText(/You've read your six core numbers/)).toBeNull();
    expect(screen.getByText(new RegExp(`Full refund if you ask within ${REFUND_DAYS} days`))).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Unlock The Complete Mystical Blueprint/i }));
    const order = () => mockFetch.mock.calls.find((c) => /create-payment/.test(String(c[0])));
    await waitFor(() => expect(order()).toBeTruthy());
    expect(String(order()![1]?.body)).not.toMatch(/@/);
  });

  it("is named with its price right under the free PDF", async () => {
    window.localStorage.setItem("md:buyer-email", "ada@example.com");
    await showNumbers();
    expect(screen.getByText(/60\+ page PDF with ten more sections, \$7\.99 once/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "See what it adds" }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("opens the reading again when the phone loads the page again", async () => {
    window.localStorage.setItem("md:blueprint-profile", JSON.stringify({ name: "Ada Lovelace", dob: "1990-07-22" }));
    window.history.replaceState({ mdReading: true }, "", "/");
    render(<Index />);
    expect(await screen.findByRole("navigation", { name: /six numbers/i }, LONG)).toBeInTheDocument();
  });
});
