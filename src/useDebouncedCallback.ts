import { useEffect, useState } from "react";
import { createDebounced, type DebouncedFunction } from "./delay";

export type { DebouncedFunction } from "./delay";

/**
 * Returns a debounced version of `fn`: calling it repeatedly runs `fn` once, with the last
 * arguments, after `delayMs` with no further calls. A delay of 0 or less (or `NaN`) still waits
 * for the current task to finish, so a burst becomes one call; with `Infinity`, the call waits
 * for `flush` or `cancel`. The latest `fn` is always called, so it does not need to be memoised, and the
 * returned function keeps its identity for the component's lifetime. A pending call keeps the
 * delay it was scheduled with, and is dropped when the component unmounts.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedCallback
 */
export function useDebouncedCallback<A extends unknown[]>(
  fn: (...args: A) => void,
  delayMs: number,
): DebouncedFunction<A> {
  const [{ debounced, update }] = useState(() => createDebounced(fn, delayMs));

  useEffect(() => {
    update(fn, delayMs);
  });

  useEffect(() => debounced.cancel, [debounced]);

  return debounced;
}
