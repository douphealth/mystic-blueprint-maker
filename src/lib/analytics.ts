/**
 * Google Analytics 4 for the Blueprint app, loaded only after the visitor
 * says yes in the consent banner. Same property as mysticaldigits.com.
 *
 * Nothing is sent before consent: gtag.js is not even requested. Events
 * raised before a choice (or after a "no") are dropped, not queued.
 * Never pass names, emails or birth dates in event parameters.
 */
export const GA_MEASUREMENT_ID = "G-CNC2E0141J";
export const CONSENT_KEY = "md:analytics-consent";
export const CONSENT_RESET_EVENT = "md:consent-reset";

export type AnalyticsConsent = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

let loaded = false;

export function getConsent(): AnalyticsConsent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: AnalyticsConsent): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* private mode: the choice lasts for this page view only */
  }
  if (value === "granted") loadAnalytics();
  else if (loaded && window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" });
}

/** Forget the choice so the banner asks again (footer "Cookie settings"). */
export function resetConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* ignore */
  }
  if (loaded && window.gtag) window.gtag("consent", "update", { analytics_storage: "denied" });
  window.dispatchEvent(new Event(CONSENT_RESET_EVENT));
}

export function loadAnalytics(): void {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag must push the `arguments` object itself, not an array copy.
  // eslint-disable-next-line prefer-rest-params
  window.gtag = function gtag() { window.dataLayer!.push(arguments); };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: safePageLocation(),
  });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

/**
 * The page address without anything personal: email links carry the name and
 * birth date in the fragment, and restore/payment links carry tokens and
 * session ids in the query. Only campaign (utm_*) tags are kept.
 */
export function safePageLocation(href: string = window.location.href): string {
  const u = new URL(href);
  const keep = new URLSearchParams();
  u.searchParams.forEach((v, k) => {
    if (k.startsWith("utm_")) keep.append(k, v);
  });
  const q = keep.toString();
  return u.origin + u.pathname + (q ? `?${q}` : "");
}

/** Load GA on page start if the visitor already said yes on an earlier visit. */
export function initAnalytics(): void {
  if (getConsent() === "granted") loadAnalytics();
}

export function trackEvent(name: string, params: Record<string, string | number | boolean> = {}): void {
  if (!loaded || getConsent() !== "granted" || !window.gtag) return;
  window.gtag("event", name, params);
}

/** Test hook: forget that gtag was loaded. */
export function __resetAnalyticsForTests(): void {
  loaded = false;
}
