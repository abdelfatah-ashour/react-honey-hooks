import { useState } from "react";
import { useListState } from "./listState";
import { useLatest } from "./useLatest";

/** What `usePriorityQueue` returns. */
export interface PriorityQueue<T> {
  /** The items in the order `pop` takes them. */
  readonly items: readonly T[];
  readonly size: number;
  /** The item `pop` takes next; `undefined` when the queue is empty. */
  readonly peek: T | undefined;
  /** Adds `items`. */
  readonly push: (...items: T[]) => void;
  /** Removes the item that sorts first and returns it; `undefined` when the queue is empty. */
  readonly pop: () => T | undefined;
  /** Removes every item. */
  readonly clear: () => void;
  /** Goes back to the items from the first render. */
  readonly reset: () => void;
}

/** Whether `a` and `b` hold the same items in the same order. */
function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
}

/**
 * A queue that gives back the item that sorts first by `compare`, as in `Array.prototype.sort`:
 * a negative result puts `a` first. Returns `{ items, size, peek, push, pop, clear, reset }`.
 * Items that compare equal come out in the order they were pushed. The latest `compare` is used,
 * so an inline function works, and passing one that orders differently reorders the queue.
 * `pop` returns the item it removes, and calls in one event apply in turn. `items` stays the
 * same array while the order is unchanged, and an action that changes nothing doesn't
 * re-render. `reset` goes back to the first render's items. The functions never change.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePriorityQueue
 */
export function usePriorityQueue<T>(
  compare: (a: T, b: T) => number,
  initial?: Iterable<T>,
): PriorityQueue<T> {
  const latestCompare = useLatest(compare);
  // Kept in the order they were pushed; `compare` orders them when they are read.
  const [pushed, list] = useListState(initial);
  const [actions] = useState(() => ({
    push: (...added: T[]) => {
      if (added.length > 0) list.set([...list.get(), ...added]);
    },
    pop: () => {
      const current = list.get();
      if (current.length === 0) return undefined;
      let best = 0;
      for (let index = 1; index < current.length; index += 1) {
        if (latestCompare.current(current[index] as T, current[best] as T) < 0) best = index;
      }
      list.set(current.filter((_, index) => index !== best));
      return current[best];
    },
    clear: list.clear,
    reset: list.reset,
  }));
  // `sort` is stable, so items that compare equal stay in the order they were pushed.
  const sorted = [...pushed].sort(compare);
  // Sorting gives a new array on every render, as `compare` is often an inline function, so the
  // previous one is kept while it holds the same items in the same order. Setting state while
  // rendering makes React render again at once, before any child renders.
  const [items, setItems] = useState(sorted);
  if (!sameItems(items, sorted)) setItems(sorted);
  return { items, size: items.length, peek: items[0], ...actions };
}
