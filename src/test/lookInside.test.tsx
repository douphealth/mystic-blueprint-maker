import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import PremiumPaywall from "../components/PremiumPaywall";
import Index from "../pages/Index";

afterEach(cleanup);
const pages = () => screen.getAllByRole("link").filter((a) => within(a).queryByAltText(/^Page \d+ of the example Complete Mystical Blueprint/));

it("shows real sample pages on the first page, before any email is asked for", () => {
  render(<MemoryRouter><Index /></MemoryRouter>);
  expect(screen.queryByLabelText(/email/i)).toBeNull();
  expect(screen.getByText(/made for an example name and birth date/i)).toBeInTheDocument();
  expect(pages()).toHaveLength(3);
  for (const a of pages()) expect(a.getAttribute("href")).toBe(a.querySelector("img")!.getAttribute("src"));
});

it("shows them again right before the buy button", () => {
  render(<PremiumPaywall />);
  const last = pages()[2];
  expect(last.compareDocumentPosition(screen.getByRole("button", { name: /unlock the complete mystical blueprint/i })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});
