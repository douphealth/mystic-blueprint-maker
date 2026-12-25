import { useCallback, useEffect, useRef, useState } from "react";
import { resolveEntitlement, type Entitlement } from "@/lib/entitlement";
import { isOnline, onReturn, useOnline } from "@/hooks/useOnline";

/** Every 15 seconds for 5 minutes, then every minute for 25 more, then only when asked. */
const FAST_MS = 15_000;
const FAST_CHECKS = 20;
const SLOW_MS = 60_000;
const SLOW_CHECKS = 25;
/** From here on a confirmation is unusually late and the page says so. */
const LATE_MS = 120_000;
/** So the first answer and a press on "Check again" do not flicker by. */
const MIN_VISIBLE_MS = 600;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Follows one order until the server confirms it.
 *
 * Only the server's answer unlocks anything. All this hook decides is when to
 * ask: at once (several times in about 12 seconds, because Stripe's message and
 * the redirect race each other), then by itself while the page is open, when
 * the connection or the visitor comes back, and when the buyer presses the
 * button.
 */
export function useOrderCheck(sessionId?: string, email?: string) {
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  /** True only while a check the buyer asked for is running. */
  const [checking, setChecking] = useState(false);
  /** What came of the last check the buyer asked for. */
  const [answer, setAnswer] = useState("");
  const [paused, setPaused] = useState(false);
  const [late, setLate] = useState(false);
  const mounted = useRef(true);
  const running = useRef<Promise<Entitlement | null> | null>(null);
  const lastAsked = useRef(0);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setEntitlement(null);
    const started = Date.now();
    resolveEntitlement({ sessionId, email: sessionId ? undefined : email })
      // resolveEntitlement is written not to throw. If it does, offer a retry
      // rather than unlocking on no evidence.
      .catch((): Entitlement => ({ entitled: false, source: "none", pending: !!sessionId, inconclusive: true }))
      .then(async (result) => {
        await wait(Math.max(0, MIN_VISIBLE_MS - (Date.now() - started)));
        if (!active) return;
        lastAsked.current = Date.now();
        setLastChecked(new Date());
        setEntitlement(result);
      });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  /** One question to the server. Never two at a time: a second caller gets the answer to the first. */
  const ask = useCallback((): Promise<Entitlement | null> => {
    if (!sessionId || !isOnline()) return Promise.resolve(null);
    running.current ??= resolveEntitlement({ sessionId, quick: true })
      .then((result) => {
        lastAsked.current = Date.now();
        if (mounted.current) {
          setLastChecked(new Date());
          setEntitlement(result);
        }
        return result;
      })
      .catch(() => null) // the next check, or the button, asks again
      .finally(() => { running.current = null; });
    return running.current;
  }, [sessionId]);

  const waiting = entitlement?.pending === true;

  useEffect(() => {
    if (!waiting || paused) return;
    let active = true;
    let asked = 0;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(async () => {
        asked++;
        await ask();
        if (!active) return;
        if (asked >= FAST_CHECKS + SLOW_CHECKS) setPaused(true);
        else next();
      }, asked < FAST_CHECKS ? FAST_MS : SLOW_MS);
    };
    next();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [waiting, paused, ask]);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setLate(true), LATE_MS);
    const stop = onReturn((why) => {
      if (why === "online") setPaused(false);
      else if (Date.now() - lastAsked.current < 10_000) return;
      ask();
    });
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [waiting, ask]);

  // What came of an earlier press says nothing once the connection has changed.
  const online = useOnline();
  useEffect(() => setAnswer(""), [online]);

  const checkNow = async () => {
    if (checking) return;
    if (!isOnline()) {
      setAnswer("You're still offline, so we can't check yet.");
      return;
    }
    setAnswer("");
    setChecking(true);
    const [result] = await Promise.all([ask(), wait(MIN_VISIBLE_MS)]);
    if (!mounted.current) return;
    setChecking(false);
    setAnswer(result && !result.inconclusive ? "Checked just now: not confirmed yet." : "Checked just now: our server didn't answer.");
  };

  return { entitlement, lastChecked, checking, answer, paused, late, checkNow };
}
