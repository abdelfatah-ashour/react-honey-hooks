import { useCallback, useEffect, useState } from "react";
import { useSupported } from "./useSupported";

export interface PersistentStorage {
  /** Whether the browser has the Storage API's `persist` and `estimate`. */
  readonly supported: boolean;
  /** Whether the browser keeps this site's storage under pressure, or `null` until known. */
  readonly persisted: boolean | null;
  /** Bytes this site stores, or `null` until known. */
  readonly usage: number | null;
  /** Bytes this site may store, or `null` until known. */
  readonly quota: number | null;
  /** Asks the browser to make storage persistent; resolves whether it is. */
  readonly request: () => Promise<boolean>;
}

function isSupported(): boolean {
  if (typeof navigator === "undefined" || !("storage" in navigator)) return false;
  const storage = navigator.storage as Partial<StorageManager> | undefined;
  return typeof storage?.persist === "function" && typeof storage.estimate === "function";
}

interface Status {
  persisted: boolean | null;
  usage: number | null;
  quota: number | null;
}

/**
 * Keeps offline data from being evicted: browsers may clear a site's storage (`localStorage`,
 * IndexedDB, caches) when the device runs low on space, unless the site's storage is persistent.
 * Returns `{ supported, persisted, usage, quota, request }`: whether storage is persistent and
 * how many bytes the site uses of its quota, read on mount and `null` until the browser answers
 * (or if it can't), and `request()`, which asks the browser to make storage persistent and
 * resolves whether it is. Browsers decide by their own rules, such as how much the site is used
 * or whether it is installed, and some ask the user, so call it from a user action such as
 * turning on offline mode. It resolves `false` where the Storage API is missing or the request
 * fails. During server rendering and hydration `supported` is `true` and the rest unknown.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePersistentStorage
 */
export function usePersistentStorage(): PersistentStorage {
  const supported = useSupported(isSupported);
  const [status, setStatus] = useState<Status>({ persisted: null, usage: null, quota: null });

  useEffect(() => {
    if (!isSupported()) return;
    // Each answer counts on its own: a browser may fail one, as some private modes do.
    void Promise.allSettled([navigator.storage.persisted(), navigator.storage.estimate()]).then(
      ([persisted, estimate]) => {
        setStatus({
          persisted: persisted.status === "fulfilled" ? persisted.value : null,
          usage: estimate.status === "fulfilled" ? (estimate.value.usage ?? null) : null,
          quota: estimate.status === "fulfilled" ? (estimate.value.quota ?? null) : null,
        });
      },
    );
  }, []);

  const request = useCallback(async () => {
    if (!isSupported()) return false;
    let persisted: boolean;
    try {
      persisted = await navigator.storage.persist();
    } catch {
      return false;
    }
    setStatus((previous) => ({ ...previous, persisted }));
    return persisted;
  }, []);

  return { supported, ...status, request };
}
