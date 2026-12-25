import { useSyncExternalStore } from "react";

/** False only when the browser itself says there is no connection. */
export const isOnline = (): boolean => navigator.onLine !== false;

const subscribe = (changed: () => void) => {
  window.addEventListener("online", changed);
  window.addEventListener("offline", changed);
  return () => {
    window.removeEventListener("online", changed);
    window.removeEventListener("offline", changed);
  };
};

/** Follows the connection, so a screen can say "You're offline" and carry on when it is back. */
export const useOnline = (): boolean => useSyncExternalStore(subscribe, isOnline, () => true);

/**
 * Calls back when it is worth asking a server again: the connection returned,
 * or the visitor came back to this tab. Returns the function that stops it.
 */
export function onReturn(callback: (why: "online" | "visible") => void): () => void {
  const online = () => callback("online");
  const visible = () => { if (document.visibilityState === "visible") callback("visible"); };
  window.addEventListener("online", online);
  document.addEventListener("visibilitychange", visible);
  return () => {
    window.removeEventListener("online", online);
    document.removeEventListener("visibilitychange", visible);
  };
}
