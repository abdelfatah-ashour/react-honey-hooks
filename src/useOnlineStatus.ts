import { useSyncExternalStore } from "react";
import { isOnline, onlineStore } from "./onlineStore";

/** The server can't see the user's connection, so it assumes the common case. */
function getServerOnline(): boolean {
  return true;
}

/**
 * Returns whether the browser has a network connection (`navigator.onLine`), updating on the
 * `online` and `offline` events. It returns `true` during server rendering and hydration.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOnlineStatus
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(onlineStore.subscribe, isOnline, getServerOnline);
}
