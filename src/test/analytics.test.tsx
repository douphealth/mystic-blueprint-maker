import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import ConsentBanner from "../components/ConsentBanner";
import {
  CONSENT_KEY,
  GA_MEASUREMENT_ID,
  __resetAnalyticsForTests,
  resetConsent,
  safePageLocation,
  trackEvent,
} from "../lib/analytics";

/**
 * Google Analytics must not load, or receive anything, until the visitor
 * says yes; "No thanks" must leave no trace.
 */
const gaScripts = () =>
  Array.from(document.querySelectorAll("script")).filter((s) => s.src.includes("googletagmanager.com/gtag/js"));

describe("analytics consent", () => {
  beforeEach(() => {
    localStorage.clear();
    gaScripts().forEach((s) => s.remove());
    delete window.gtag;
    delete window.dataLayer;
    __resetAnalyticsForTests();
  });

  it("asks first and loads nothing before an answer", () => {
    render(<ConsentBanner />);
    expect(screen.getByRole("dialog", { name: "Analytics choice" })).toBeTruthy();
    expect(gaScripts()).toHaveLength(0);
    trackEvent("generate_lead");
    expect(window.dataLayer).toBeUndefined();
  });

  it("loads GA4 and records events after 'Allow analytics'", () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByRole("button", { name: "Allow analytics" }));
    expect(localStorage.getItem(CONSENT_KEY)).toBe("granted");
    expect(gaScripts()).toHaveLength(1);
    expect(gaScripts()[0].src).toContain(GA_MEASUREMENT_ID);
    expect(screen.queryByRole("dialog")).toBeNull();
    trackEvent("generate_lead", { lead_source: "blueprint_email_gate" });
    const events = (window.dataLayer as IArguments[]).map((a) => Array.from(a));
    expect(events).toContainEqual(["event", "generate_lead", { lead_source: "blueprint_email_gate" }]);
  });

  it("loads nothing and records nothing after 'No thanks'", () => {
    render(<ConsentBanner />);
    fireEvent.click(screen.getByRole("button", { name: "No thanks" }));
    expect(localStorage.getItem(CONSENT_KEY)).toBe("denied");
    expect(gaScripts()).toHaveLength(0);
    trackEvent("file_download");
    expect(window.dataLayer).toBeUndefined();
  });

  it("does not ask again once answered, and asks again after 'Cookie settings'", () => {
    localStorage.setItem(CONSENT_KEY, "denied");
    render(<ConsentBanner />);
    expect(screen.queryByRole("dialog")).toBeNull();
    React.act(() => resetConsent());
    expect(screen.getByRole("dialog", { name: "Analytics choice" })).toBeTruthy();
    expect(localStorage.getItem(CONSENT_KEY)).toBeNull();
  });

  it("never sends names, birth dates, tokens or session ids in the page address", () => {
    expect(
      safePageLocation("https://blueprint.mysticaldigits.com/#name=Grace%20Moore&dob=1985-03-21&from=email"),
    ).toBe("https://blueprint.mysticaldigits.com/");
    expect(safePageLocation("https://blueprint.mysticaldigits.com/restore?token=abc123&utm_source=brevo")).toBe(
      "https://blueprint.mysticaldigits.com/restore?utm_source=brevo",
    );
    expect(safePageLocation("https://blueprint.mysticaldigits.com/payment-success?session_id=cs_live_x")).toBe(
      "https://blueprint.mysticaldigits.com/payment-success",
    );
  });
});
