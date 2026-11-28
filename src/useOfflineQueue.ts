import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { localStorageStore } from "./localStorageStore";
import { isOnline, onlineStore } from "./onlineStore";
import { repeatDelay } from "./delay";
import { createRuns, toError } from "./run";
import { useLatest } from "./useLatest";

/** One payload waiting in the queue. */
export interface QueuedItem<T> {
  /** A unique id, also handed to `send` so the server can ignore a repeat. */
  readonly id: string;
  readonly payload: T;
  /** When it was enqueued, in milliseconds since the epoch. */
  readonly addedAt: number;
}

/** What `send` gets besides the payload. */
export interface SendContext {
  readonly id: string;
  readonly signal: AbortSignal;
}

/**
 * `"sending"` while a payload is being sent, `"paused"` while items wait for the connection,
 * and `"idle"` otherwise.
 */
export type OfflineQueueStatus = "idle" | "sending" | "paused";

export interface OfflineQueueOptions<T> {
  /**
   * Whether a failure is permanent, such as a validation error, so the item is dropped instead
   * of retried and the next one is sent. Defaults to never.
   */
  shouldDiscard?: (error: Error, item: QueuedItem<T>) => boolean;
  /** How to retry a payload whose `send` failed. */
  retry?: {
    /** The wait before the first retry, in milliseconds; each later one doubles. Defaults to 1000. */
    delayMs?: number;
    /**
     * The longest wait between retries, in milliseconds. Defaults to 60000, which is also used
     * when it isn't more than 0 and finite.
     */
    maxDelayMs?: number;
  };
}

export interface OfflineQueue<T> {
  readonly status: OfflineQueueStatus;
  /** Why the last `send` failed, until one succeeds. */
  readonly error: Error | undefined;
  /** The items not yet sent, oldest first. */
  readonly items: readonly QueuedItem<T>[];
  /** Adds `payload` to the end of the queue and returns its id. */
  readonly enqueue: (payload: T) => string;
  /**
   * Takes the item with this id out of the queue. If it is being sent, that send carries on and
   * may still reach the server, unless it was the last item, which aborts it.
   */
  readonly remove: (id: string) => void;
  /** Sends now, without waiting out a retry delay, if online and not already sending. */
  readonly flush: () => void;
}

function isQueuedItem(value: unknown): value is QueuedItem<unknown> {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<QueuedItem<unknown>>;
  return typeof item.id === "string" && typeof item.addedAt === "number" && "payload" in item;
}

/** The queue stored as `raw`, leaving out anything that isn't a queue item, such as bad JSON. */
function parseItems<T>(raw: string | null): QueuedItem<T>[] {
  if (raw === null) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  return Array.isArray(parsed) ? (parsed.filter(isQueuedItem) as QueuedItem<T>[]) : [];
}

function readItems<T>(key: string): QueuedItem<T>[] {
  return parseItems<T>(localStorageStore.read(key));
}

function writeItems<T>(key: string, items: readonly QueuedItem<T>[]): void {
  localStorageStore.write(key, items.length === 0 ? null : JSON.stringify(items));
}

/** The in-page lock for each key, where the browser has no Web Locks: the last holder's turn. */
const pageLocks = /* @__PURE__ */ new Map<string, Promise<unknown>>();

/**
 * Runs `fn` holding the lock `name`, so only one sender at a time works on a queue: one in the
 * whole browser with Web Locks, or one in this page without them.
 */
function withLock(name: string, fn: () => Promise<void>): Promise<void> {
  if (typeof navigator !== "undefined" && "locks" in navigator) {
    // TypeScript's DOM types disagree on whether this resolves to `fn`'s promise or its result.
    const granted: Promise<unknown> = navigator.locks.request(name, fn);
    return granted.then(() => undefined);
  }
  const turn = (pageLocks.get(name) ?? Promise.resolve()).then(fn, fn).finally(() => {
    if (pageLocks.get(name) === turn) pageLocks.delete(name);
  });
  pageLocks.set(name, turn);
  return turn;
}

function removeItem(key: string, id: string): void {
  writeItems(
    key,
    readItems(key).filter((item) => item.id !== id),
  );
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

const DEFAULT_MAX_DELAY_MS = 60_000;

function getServerRaw(): null {
  return null;
}

function getServerOnline(): boolean {
  return true;
}

/**
 * An outbox for work done offline, such as sales or form submissions: `enqueue(payload)` keeps
 * the payload in `localStorage` under `key`, so it survives reloads, and the queue sends items
 * with `send(payload, { id, signal })`, oldest first and one at a time, whenever the browser is
 * online. Items wait while offline (`status` is `"paused"`) and go as soon as the connection
 * comes back.
 *
 * A failed send keeps its item at the front and holds the rest, sets `error`, and retries after
 * `retry.delayMs` (default 1000), doubling after each failure in a row up to `retry.maxDelayMs`
 * (default 60000); a delay that isn't more than 0 and finite retries only on reconnect or
 * `flush`. `shouldDiscard(error, item)` can drop an item whose failure is permanent instead.
 * The `id` lets the server ignore a payload it already has, since a send that succeeds just as
 * the page closes is sent again.
 *
 * Every hook with the same `key` shares one queue, in this page and in other tabs, and only one
 * of them sends at a time: across tabs with Web Locks where the browser has them, otherwise
 * within the page. Going offline, unmounting and changing `key` abort the send in progress
 * through `signal`, keeping its item; `send` should stop when it aborts. The latest `send` and
 * options are always used. During server rendering the queue is empty and idle.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOfflineQueue
 */
export function useOfflineQueue<T>(
  key: string,
  send: (payload: T, context: SendContext) => Promise<unknown>,
  options: OfflineQueueOptions<T> = {},
): OfflineQueue<T> {
  const raw = useSyncExternalStore(
    localStorageStore.subscribe,
    () => localStorageStore.read(key),
    getServerRaw,
  );
  const items = useMemo(() => parseItems<T>(raw), [raw]);
  const online = useSyncExternalStore(onlineStore.subscribe, isOnline, getServerOnline);
  const sendRef = useLatest(send);
  const [runs] = useState(createRuns);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);
  /** Failed sends in a row, which set how long to wait before retrying. */
  const [failures, setFailures] = useState(0);
  /** Bumped to start sending again after a retry wait. */
  const [wake, setWake] = useState(0);
  const retryRef = useLatest(options.retry);
  const shouldDiscardRef = useLatest(options.shouldDiscard);
  const hasItems = items.length > 0;

  const enqueue = useCallback(
    (payload: T) => {
      const item: QueuedItem<T> = { id: createId(), payload, addedAt: Date.now() };
      writeItems(key, [...readItems<T>(key), item]);
      return item.id;
    },
    [key],
  );

  useEffect(() => {
    if (!online || !hasItems) return;
    const run = runs.start();
    void withLock(`react-honey-hooks:offline-queue:${key}`, async () => {
      if (!run.isLatest()) return;
      setSending(true);
      for (let [head] = readItems<T>(key); head; [head] = readItems<T>(key)) {
        const item = head;
        try {
          await sendRef.current(item.payload, { id: item.id, signal: run.signal });
        } catch (thrown) {
          if (!run.isLatest()) return;
          const failure = toError(thrown);
          setError(failure);
          if (shouldDiscardRef.current?.(failure, item)) {
            removeItem(key, item.id);
            continue;
          }
          setFailures((count) => count + 1);
          return;
        }
        // It was sent, so it leaves the queue even if this run was aborted meanwhile.
        removeItem(key, item.id);
        if (!run.isLatest()) return;
        setError(undefined);
        setFailures(0);
      }
    }).then(() => {
      if (run.finish()) setSending(false);
    });
    return () => {
      runs.abort();
      setSending(false);
    };
  }, [online, hasItems, key, runs, sendRef, shouldDiscardRef, wake]);

  // After a failure, wait and then send again, waiting twice as long after each failure in a row.
  useEffect(() => {
    if (failures === 0 || !online || !hasItems) return;
    const base = repeatDelay(retryRef.current?.delayMs ?? 1000);
    if (base === null) return;
    const max = repeatDelay(retryRef.current?.maxDelayMs) ?? DEFAULT_MAX_DELAY_MS;
    const id = setTimeout(
      () => {
        setWake((count) => count + 1);
      },
      Math.min(base * 2 ** (failures - 1), max),
    );
    return () => {
      clearTimeout(id);
    };
  }, [failures, online, hasItems, retryRef]);

  const remove = useCallback(
    (id: string) => {
      removeItem(key, id);
    },
    [key],
  );

  const flush = useCallback(() => {
    if (runs.busy()) return;
    setWake((count) => count + 1);
  }, [runs]);

  const status: OfflineQueueStatus = sending ? "sending" : hasItems ? "paused" : "idle";

  return { status, error, items, enqueue, remove, flush };
}
