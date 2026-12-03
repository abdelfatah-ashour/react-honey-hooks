import { useRef, useState } from "react";

/** The functions `useListState` returns alongside the items. They never change. */
export interface ListState<T> {
  /** The first render's items. */
  readonly first: readonly T[];
  /** The latest items, including changes made earlier in the same event. */
  readonly get: () => readonly T[];
  /** Replaces the items. Pass the array from `get()` to keep them as they are. */
  readonly set: (next: readonly T[]) => void;
  /** Removes every item; keeps the same empty array if there are none. */
  readonly clear: () => void;
  /** Goes back to the first render's items. */
  readonly reset: () => void;
}

/**
 * An array held in state that is never changed in place, for the data-structure hooks. The
 * actions read the latest items through `get`, so several calls in one event apply in turn and
 * one that removes an item can return it. Setting the array `get` returns doesn't re-render.
 * `initial` is copied once, so `reset` works even when it is a one-shot iterator; later values
 * are ignored.
 */
export function useListState<T>(
  initial: Iterable<T> | undefined,
): readonly [readonly T[], ListState<T>] {
  const [firstItems] = useState<readonly T[]>(() => [...(initial ?? [])]);
  const [items, setItems] = useState(firstItems);
  // Only `set` changes the items, and it updates `latest` first.
  const latest = useRef(items);
  const [list] = useState<ListState<T>>(() => {
    const set = (next: readonly T[]) => {
      latest.current = next;
      setItems(next);
    };
    return {
      first: firstItems,
      get: () => latest.current,
      set,
      clear: () => {
        if (latest.current.length > 0) set([]);
      },
      reset: () => {
        set(firstItems);
      },
    };
  });
  return [items, list] as const;
}
