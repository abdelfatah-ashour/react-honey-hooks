import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { localStorageStore } from "./localStorageStore";
import { isOnline, onlineStore, reconnectionCount } from "./onlineStore";
import { attempt, createRuns, toError } from "./run";
import { useLatest } from "./useLatest";

/**
 * How the latest fetch went: `"fetching"` while one is in progress, `"success"` or `"error"`
 * once it settles, and `"idle"` when none was needed or possible (offline, or the copy is fresh).
 */
export type OfflineDataStatus = "idle" | "fetching" | "success" | "error";

export interface OfflineData<T> {
  /** The latest data, from the last successful fetch, in this page or saved from an earlier one. */
  readonly data: T | undefined;
  /** When `data` was fetched, in milliseconds since the epoch, or `null` without data. */
  readonly updatedAt: number | null;
  readonly status: OfflineDataStatus;
  /** Why the latest fetch failed, if it did. */
  readonly error: Error | undefined;
  /**
   * Whether `data` is a saved copy that no fetch has confirmed since mounting or reconnecting,
   * and that is older than `maxAgeMs`: show it with a note such as "prices from 10:42".
   */
  readonly isStale: boolean;
  /** Fetches again now, aborting a fetch in progress. */
  readonly refresh: () => void;
}

interface Saved<T> {
  data: T;
  updatedAt: number;
}

/** The copy saved as `raw`, or `undefined` when there is none or it isn't a saved copy. */
function parseSaved<T>(raw: string | null): Saved<T> | undefined {
  if (raw === null) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return undefined;
  const saved = parsed as Partial<Saved<T>>;
  return "data" in saved && typeof saved.updatedAt === "number" ? (saved as Saved<T>) : undefined;
}

export interface OfflineDataOptions {
  /**
   * How long a saved copy stays fresh, in milliseconds: a fresh copy isn't fetched again on
   * mount or reconnect, and isn't stale. Defaults to 0, so it always fetches; `Infinity` fetches
   * only when nothing is saved.
   */
  maxAgeMs?: number;
}

/** Whether `saved` is younger than `maxAgeMs`; 0, negative and `NaN` mean never. */
function isFresh(saved: Saved<unknown> | undefined, maxAgeMs: number | undefined): boolean {
  if (saved === undefined || !(typeof maxAgeMs === "number" && maxAgeMs > 0)) return false;
  return Date.now() - saved.updatedAt < maxAgeMs;
}

interface Result {
  request: string;
  status: "success" | "error";
  error?: Error;
}

function getServerRaw(): null {
  return null;
}

function getServerOnline(): boolean {
  return true;
}

function getServerReconnections(): number {
  return 0;
}

/**
 * Stale-while-revalidate data that works offline: returns the copy of `fetcher`'s data saved in
 * `localStorage` under `key` straight away, even offline, and fetches a new one with
 * `fetcher(signal)` on mount, on reconnecting and on `refresh()`, saving it when it arrives.
 * Returns `{ data, updatedAt, status, error, isStale, refresh }`.
 *
 * A failed fetch keeps the saved `data` and sets `error`. Offline, it waits for the connection:
 * going offline aborts a fetch in progress without an error. A saved copy younger than
 * `maxAgeMs` (default 0) is fresh, so it isn't fetched again on mount or reconnect and isn't
 * stale; `refresh()` fetches anyway. Changing `key` shows that key's copy and aborts the fetch
 * for the old one, whose result is ignored, as is any fetch's after a newer one starts.
 * Unmounting aborts the fetch in progress.
 *
 * Every hook with the same `key` shows the same copy, in this page and across tabs, so the data
 * must be JSON-serialisable. Invalid saved text counts as nothing saved. The latest `fetcher`
 * is always used. During server rendering there is no data and `status` is `"fetching"`.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOfflineData
 */
export function useOfflineData<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options: OfflineDataOptions = {},
): OfflineData<T> {
  const raw = useSyncExternalStore(
    localStorageStore.subscribe,
    () => localStorageStore.read(key),
    getServerRaw,
  );
  const saved = useMemo(() => parseSaved<T>(raw), [raw]);
  const online = useSyncExternalStore(onlineStore.subscribe, isOnline, getServerOnline);
  // Read from the same store as `online`, so reconnecting changes both in one render and starts
  // one fetch. A separate reconnect listener would update in a second render, and React 18
  // would start a fetch for each.
  const reconnections = useSyncExternalStore(
    onlineStore.subscribe,
    reconnectionCount,
    getServerReconnections,
  );
  const fetcherRef = useLatest(fetcher);
  const [runs] = useState(createRuns);
  const [result, setResult] = useState<Result | null>(null);
  /**
   * Bumped by `refresh` to fetch again even if fresh, until the next reconnection: `forcedAt` is
   * the reconnection count when it was called.
   */
  const [generation, setGeneration] = useState<{ count: number; forcedAt: number | null }>({
    count: 0,
    forcedAt: null,
  });
  // Each fetch is for a request, which reconnecting or refreshing starts; a result only counts
  // for the request it was fetched for.
  const request = `${String(generation.count)}:${String(reconnections)}:${key}`;
  const { maxAgeMs } = options;
  // Decided once per request and saved copy, not again on every render as the copy ages.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `request` marks a new decision.
  const fresh = useMemo(() => isFresh(saved, maxAgeMs), [saved, maxAgeMs, request]);
  const shouldFetch = online && (generation.forcedAt === reconnections || !fresh);
  const settled = result?.request === request ? result : null;

  useEffect(() => {
    if (!shouldFetch) return;
    const run = runs.start();
    attempt(() => fetcherRef.current(run.signal)).then(
      (data) => {
        if (!run.finish()) return;
        const next: Saved<T> = { data, updatedAt: Date.now() };
        localStorageStore.write(key, JSON.stringify(next));
        setResult({ request, status: "success" });
      },
      (thrown: unknown) => {
        if (!run.finish()) return;
        setResult({ request, status: "error", error: toError(thrown) });
      },
    );
    return () => {
      runs.abort();
    };
  }, [shouldFetch, key, request, runs, fetcherRef]);

  const refresh = useCallback(() => {
    setGeneration(({ count }) => ({ count: count + 1, forcedAt: reconnectionCount() }));
  }, []);

  const status: OfflineDataStatus = settled ? settled.status : shouldFetch ? "fetching" : "idle";

  return {
    data: saved?.data,
    updatedAt: saved?.updatedAt ?? null,
    status,
    error: settled?.error,
    isStale: saved !== undefined && status !== "success" && !fresh,
    refresh,
  };
}
