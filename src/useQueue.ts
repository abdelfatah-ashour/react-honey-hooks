import { useState } from "react";
import { useListState } from "./listState";

/** What `useQueue` returns. */
export interface Queue<T> {
  /** The items, from the front (next out) to the back. */
  readonly items: readonly T[];
  readonly size: number;
  /** The item `dequeue` takes next; `undefined` when the queue is empty. */
  readonly first: T | undefined;
  /** The item added most recently; `undefined` when the queue is empty. */
  readonly last: T | undefined;
  /** Adds `items` to the back, in order. */
  readonly enqueue: (...items: T[]) => void;
  /** Removes the front item and returns it; `undefined` when the queue is empty. */
  readonly dequeue: () => T | undefined;
  /** Removes every item. */
  readonly clear: () => void;
  /** Goes back to the items from the first render. */
  readonly reset: () => void;
}

/**
 * A first-in, first-out queue held in state. Returns `{ items, size, first, last, enqueue,
 * dequeue, clear, reset }`. `dequeue` returns the item it removes, and calls in one event apply
 * in turn, so two `dequeue` calls return two items. `items` is never changed in place, and an
 * action that changes nothing keeps the same array and doesn't re-render. `reset` goes back to
 * the first render's items; later `initial` values are ignored. The functions never change.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useQueue
 */

export function useQueue<T>(initial?: Iterable<T>): Queue<T> {
  const [items, list] = useListState(initial);
  const [actions] = useState(() => ({
    enqueue: (...added: T[]) => {
      if (added.length > 0) list.set([...list.get(), ...added]);
    },
    dequeue: () => {
      const current = list.get();
      if (current.length === 0) return undefined;
      list.set(current.slice(1));
      return current[0];
    },
    clear: list.clear,
    reset: list.reset,
  }));
  return { items, size: items.length, first: items[0], last: items[items.length - 1], ...actions };
}
