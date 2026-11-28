import { useCallback, useEffect, useRef, useState } from "react";
import { useLatest } from "./useLatest";
import { useSupported } from "./useSupported";

export interface ServiceWorkerStatus {
  /** Whether the browser has service workers. */
  readonly supported: boolean;
  /** Whether a service worker is active, so the app's files are cached for offline use. */
  readonly offlineReady: boolean;
  /** Whether a new version is installed and waiting to take over. */
  readonly updateAvailable: boolean;
  /**
   * Tells the waiting version to take over, by posting it `{ type: "SKIP_WAITING" }`, and calls
   * `onUpdate` once it controls the page.
   */
  readonly update: () => void;
}

export interface ServiceWorkerOptions {
  /** Called once a new version took over after `update()`. Defaults to reloading the page. */
  onUpdate?: () => void;
}

function reload(): void {
  window.location.reload();
}

function isSupported(): boolean {
  return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

/**
 * Follows the page's service worker for an offline-first app: returns `{ supported,
 * offlineReady, updateAvailable, update }`. It doesn't register a worker; register yours as
 * usual, or let a PWA plugin do it. `offlineReady` turns true once a worker is active, so the
 * app's files are cached: show "Ready to work offline". `updateAvailable` turns true when a new
 * version is installed and waiting, found on mount or while the page is open: show "A new
 * version is available".
 *
 * `update()` posts `{ type: "SKIP_WAITING" }` to the waiting worker, whose script should then
 * call `self.skipWaiting()`, and once the new version controls the page it calls `onUpdate`,
 * which defaults to reloading so the page runs the new code. It does nothing while no version is
 * waiting, and a first install never triggers `onUpdate`. `updateAvailable` turns false once a
 * new version took over, after `update()` here or in another tab. The latest `onUpdate` is
 * used, and listeners are removed on unmount. During server rendering and hydration `supported`
 * is `true` and the rest `false`.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useServiceWorker
 */
export function useServiceWorker(options: ServiceWorkerOptions = {}): ServiceWorkerStatus {
  const supported = useSupported(isSupported);
  const onUpdateRef = useLatest(options.onUpdate ?? reload);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  /** Stops waiting for the new version to take over, once `update()` started waiting. */
  const stopWaitingRef = useRef<(() => void) | null>(null);
  const [offlineReady, setOfflineReady] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (!isSupported()) return;
    let stop: (() => void) | undefined;
    let stopped = false;

    void navigator.serviceWorker.ready.then((registration) => {
      if (stopped) return;
      registrationRef.current = registration;
      setOfflineReady(true);
      if (registration.waiting) setUpdateAvailable(true);

      let installing: ServiceWorker | null = null;
      const onStateChange = () => {
        // An installed worker waits while an older one is active: that is an update.
        if (installing?.state === "installed" && registration.active) setUpdateAvailable(true);
      };
      const onUpdateFound = () => {
        installing?.removeEventListener("statechange", onStateChange);
        installing = registration.installing;
        installing?.addEventListener("statechange", onStateChange);
      };
      // A new version took over, after `update()` here or in another tab.
      const onControllerChange = () => {
        setUpdateAvailable(registration.waiting !== null);
      };
      registration.addEventListener("updatefound", onUpdateFound);
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
      stop = () => {
        registration.removeEventListener("updatefound", onUpdateFound);
        installing?.removeEventListener("statechange", onStateChange);
        navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      };
    });

    return () => {
      stopped = true;
      stop?.();
      stopWaitingRef.current?.();
    };
  }, []);

  const update = useCallback(() => {
    const waiting = registrationRef.current?.waiting;
    if (!waiting || stopWaitingRef.current) return;
    const container = navigator.serviceWorker;
    const onControllerChange = () => {
      stopWaitingRef.current?.();
      onUpdateRef.current();
    };
    container.addEventListener("controllerchange", onControllerChange);
    stopWaitingRef.current = () => {
      container.removeEventListener("controllerchange", onControllerChange);
      stopWaitingRef.current = null;
    };
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, [onUpdateRef]);

  return { supported, offlineReady, updateAvailable, update };
}
