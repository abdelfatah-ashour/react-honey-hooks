import { useEffect } from "react";
import { isOnline, onlineStore } from "./onlineStore";
import { useLatest } from "./useLatest";
import { isPageVisible, visibilityStore } from "./visibilityStore";

export interface OnReconnectOptions {
  /**
   * When the connection comes back while the tab is hidden, wait until it is shown before
   * calling the callback. Defaults to `false`.
   */
  whenVisible?: boolean;
}

/**
 * Calls `callback` when the browser's connection comes back after it went offline, with how
 * long it was offline in milliseconds. It is not called on mount, nor for an `online` event
 * that didn't follow an `offline` one. With `whenVisible`, a reconnection while the tab is
 * hidden waits until the tab is shown. The latest `callback` and options are always used, and
 * nothing runs during server rendering.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOnReconnect
 */
export function useOnReconnect(
  callback: (offlineMs: number) => void,
  options: OnReconnectOptions = {},
): void {
  const callbackRef = useLatest(callback);
  const whenVisibleRef = useLatest(options.whenVisible ?? false);

  useEffect(() => {
    let offlineSince = isOnline() ? null : Date.now();
    /** How long the last outage lasted, while its callback waits for the tab to be shown. */
    let waitingMs: number | null = null;

    const callIfReady = () => {
      if (waitingMs === null || (whenVisibleRef.current && !isPageVisible())) return;
      const offlineMs = waitingMs;
      waitingMs = null;
      callbackRef.current(offlineMs);
    };

    const stopOnline = onlineStore.subscribe(() => {
      if (!isOnline()) {
        offlineSince ??= Date.now();
        waitingMs = null;
        return;
      }
      if (offlineSince === null) return;
      waitingMs = Date.now() - offlineSince;
      offlineSince = null;
      callIfReady();
    });
    const stopVisibility = visibilityStore.subscribe(callIfReady);
    return () => {
      stopOnline();
      stopVisibility();
    };
  }, [callbackRef, whenVisibleRef]);
}
