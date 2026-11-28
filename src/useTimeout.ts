import { useEffect } from "react";
import { oneShotDelay } from "./delay";
import { useLatest } from "./useLatest";

/**
 * Calls `callback` once, `delayMs` milliseconds after mounting. Changing `delayMs` starts the
 * wait again from now; `null` (or a negative or non-finite delay) cancels it until a valid delay
 * is given. A delay of 0 calls it after the current task. The latest `callback` is always
 * called, so it does not need to be memoised.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTimeout
 */
export function useTimeout(callback: () => void, delayMs: number | null): void {
  const latest = useLatest(callback);

  useEffect(() => {
    const delay = oneShotDelay(delayMs);
    if (delay === null) return;
    const id = setTimeout(() => {
      latest.current();
    }, delay);
    return () => {
      clearTimeout(id);
    };
  }, [delayMs, latest]);
}
