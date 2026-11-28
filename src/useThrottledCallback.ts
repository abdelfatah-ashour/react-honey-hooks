import { useEffect, useState } from "react";
import { createThrottled, type ThrottledFunction, type ThrottleOptions } from "./delay";

export type { ThrottledFunction, ThrottleOptions } from "./delay";

/**
 * Returns a throttled version of `fn` that runs at most once every `ms`. By default the first
 * call runs at once and starts a wait; calls during the wait collapse into one call with the
 * last arguments when it ends, which starts a new wait. `leading: false` makes the first call
 * wait too, and `trailing: false` drops calls made during the wait. A delay of 0 or less (or
 * NaN) doesn't throttle; with `Infinity`, later calls wait for `flush` or `cancel`. The latest
 * `fn` and options are always used, so they do not need to be memoised, and the returned
 * function keeps its identity for the component's lifetime. A pending call is dropped when the
 * component unmounts.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useThrottledCallback
 */
export function useThrottledCallback<A extends unknown[]>(
  fn: (...args: A) => void,
  ms: number,
  { leading = true, trailing = true }: ThrottleOptions = {},
): ThrottledFunction<A> {
  const [{ throttled, update }] = useState(() => createThrottled({ fn, ms, leading, trailing }));

  useEffect(() => {
    update({ fn, ms, leading, trailing });
  });

  useEffect(() => throttled.cancel, [throttled]);

  return throttled;
}
