import { useEffect, useRef } from "react";
import { repeatDelay } from "./delay";

/**
 * Calls `callback` every `delayMs` milliseconds. Pass `null` to pause; any delay that is not a
 * positive, finite number also pauses, because a 0 ms interval would run as fast as the
 * browser allows. Changing `delayMs` restarts the interval. The latest `callback` is always
 * called without restarting it, so it does not need to be memoised.
 */
export function useInterval(callback: () => void, delayMs: number | null): void {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });

  useEffect(() => {
    const delay = repeatDelay(delayMs);
    if (delay === null) return;
    const id = setInterval(() => {
      latest.current();
    }, delay);
    return () => {
      clearInterval(id);
    };
  }, [delayMs]);
}
