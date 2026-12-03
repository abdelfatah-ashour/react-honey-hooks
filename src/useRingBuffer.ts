import { useEffect, useState } from "react";
import { useListState } from "./listState";
import { useLatest } from "./useLatest";

/** What `useRingBuffer` returns. */
export interface RingBuffer<T> {
  /** The items kept, from the oldest to the newest. */
  readonly items: readonly T[];
  readonly size: number;
  /** Whether the buffer holds as many items as its capacity, so a push drops the oldest. */
  readonly isFull: boolean;
  /** Adds `items` at the newest end, dropping the oldest past the capacity. */
  readonly push: (...items: T[]) => void;
  /** Removes every item. */
  readonly clear: () => void;
  /** Goes back to the first render's items, kept to the current capacity. */
  readonly reset: () => void;
}

/** The whole number of items a capacity keeps: 0 for anything that isn't a number of 0 or more. */
function toLimit(capacity: number): number {
  return capacity >= 0 ? Math.floor(capacity) : 0;
}

/** The last `limit` items; the same array when it already fits. */
function keepLast<T>(items: readonly T[], limit: number): readonly T[] {
  return items.length <= limit ? items : items.slice(items.length - limit);
}

/**
 * The newest `capacity` items, such as recent log lines or the last readings for a chart.
 * Returns `{ items, size, isFull, push, clear, reset }`. Pushing past the capacity drops the
 * oldest items. A fractional capacity rounds down; 0, a negative number or `NaN` keeps nothing,
 * and `Infinity` keeps everything. When the capacity shrinks the oldest items are dropped at
 * once, and growing it again doesn't bring them back. `items` is never changed in place, and an
 * action that changes nothing keeps the same array and doesn't re-render. The functions never
 * change.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useRingBuffer
 */
export function useRingBuffer<T>(capacity: number, initial?: Iterable<T>): RingBuffer<T> {
  const limit = toLimit(capacity);
  const latestLimit = useLatest(limit);
  const [stored, list] = useListState(initial);
  const [actions] = useState(() => ({
    push: (...added: T[]) => {
      const current = list.get();
      const next = keepLast([...current, ...added], latestLimit.current);
      if (added.length > 0 && (next.length > 0 || current.length > 0)) list.set(next);
    },
    clear: list.clear,
    reset: () => {
      list.set(keepLast(list.first, latestLimit.current));
    },
  }));
  // Rendering already hides the items past the limit; this drops them, so a larger capacity
  // later doesn't bring them back.
  useEffect(() => {
    const current = list.get();
    const kept = keepLast(current, limit);
    if (kept !== current) list.set(kept);
  }, [limit, list]);
  const items = keepLast(stored, limit);
  return { items, size: items.length, isFull: items.length >= limit, ...actions };
}
