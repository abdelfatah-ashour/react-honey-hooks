import { createPageStore } from "./pageStore";

/** How many times the connection went on or off while the store was listening, and when last. */
let changes = 0;
let changedAt: Date | null = null;
/** How many times the connection came back after going offline while the store was listening. */
let reconnections = 0;

/**
 * Whether the browser is online, as a store shared by `useOnlineStatus` and `useNetwork`.
 * Internal: not exported from the package.
 */
export const onlineStore = /* @__PURE__ */ createPageStore((notify) => {
  let wasOnline = navigator.onLine;
  const onChange = () => {
    changes++;
    changedAt = new Date();
    if (navigator.onLine && !wasOnline) reconnections++;
    wasOnline = navigator.onLine;
    notify();
  };
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
});

export function isOnline(): boolean {
  return navigator.onLine;
}

/** How many changes the store has seen, and when the last one was. */
export function onlineChanges(): { readonly count: number; readonly at: Date | null } {
  return { count: changes, at: changedAt };
}

/**
 * How many times the connection has come back after going offline. It changes in the same
 * update as `isOnline`, so a hook reading both sees a reconnection in one render.
 */
export function reconnectionCount(): number {
  return reconnections;
}
