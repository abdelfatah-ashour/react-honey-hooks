import { useState } from "react";
import { useListState } from "./listState";

/** What `useStack` returns. */
export interface Stack<T> {
  /** The items, from the bottom to the top (next out). */
  readonly items: readonly T[];
  readonly size: number;
  /** The item `pop` takes next; `undefined` when the stack is empty. */
  readonly top: T | undefined;
  /** Adds `items` to the top, in order, so the last one ends up on top. */
  readonly push: (...items: T[]) => void;
  /** Removes the top item and returns it; `undefined` when the stack is empty. */
  readonly pop: () => T | undefined;
  /** Removes every item. */
  readonly clear: () => void;
  /** Goes back to the items from the first render. */
  readonly reset: () => void;
}

/**
 * A last-in, first-out stack held in state. Returns `{ items, size, top, push, pop, clear, reset
 * }`. `pop` returns the item it removes, and calls in one event apply in turn, so two `pop`
 * calls return two items. `items` is never changed in place, and an action that changes nothing
 * keeps the same array and doesn't re-render. `reset` goes back to the first render's items;
 * later `initial` values are ignored. The functions never change.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useStack
 */

export function useStack<T>(initial?: Iterable<T>): Stack<T> {
  const [items, list] = useListState(initial);
  const [actions] = useState(() => ({
    push: (...added: T[]) => {
      if (added.length > 0) list.set([...list.get(), ...added]);
    },
    pop: () => {
      const current = list.get();
      if (current.length === 0) return undefined;
      list.set(current.slice(0, -1));
      return current[current.length - 1];
    },
    clear: list.clear,
    reset: list.reset,
  }));
  return { items, size: items.length, top: items[items.length - 1], ...actions };
}
