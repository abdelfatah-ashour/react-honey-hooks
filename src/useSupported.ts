import { useSyncExternalStore } from "react";

function subscribeToNothing(): () => void {
  return () => undefined;
}

/** Assume support on the server, so it renders like a supporting browser's first render. */
function assumeSupportedOnServer(): boolean {
  return true;
}

/**
 * Whether the browser has an API, by `isSupported`, without a hydration mismatch: `true` on the
 * server and while hydrating, then the browser's answer. Internal: not exported from the package.
 * Pass a module-level function, since support doesn't change while the page is open.
 */
export function useSupported(isSupported: () => boolean): boolean {
  return useSyncExternalStore(subscribeToNothing, isSupported, assumeSupportedOnServer);
}
