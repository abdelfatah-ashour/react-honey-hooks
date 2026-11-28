import { useState } from "react";
import { useDebouncedCallback } from "./useDebouncedCallback";
import { useUpdateEffect } from "./useUpdateEffect";

/**
 * Returns `value`, but only updates once `value` has stopped changing for `delayMs`. The first
 * render returns `value` straight away. Changing `delayMs` restarts the wait with the new delay.
 * A delay of 0 or less (or `NaN`) follows `value` after the current task, and with `Infinity` it
 * keeps the first value. A pending update is dropped when the component unmounts.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedValue
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  const update = useDebouncedCallback((next: T) => {
    setDebounced(() => next);
  }, delayMs);
  // The first value is already shown, so only later changes (or a new delay) wait.
  useUpdateEffect(() => {
    update(value);
  }, [update, value, delayMs]);
  return debounced;
}
