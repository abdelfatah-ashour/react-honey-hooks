import { type DependencyList, type EffectCallback, useEffect, useRef, useState } from "react";
import { createThrottled } from "./delay";
import { useLatest } from "./useLatest";
import { useUnmount } from "./useUnmount";
import { useUpdateEffect } from "./useUpdateEffect";

/**
 * An effect that runs at most once every `ms`, for dependencies that change very often, such as
 * a scroll position. It doesn't run on mount, only after `deps` change. The first change runs it
 * at once and starts a wait; changes during the wait collapse into one run, with the latest
 * `effect`, when it ends, which starts a new wait. The cleanup `effect` returns runs before its
 * next run and on unmount, and a pending run is dropped on unmount. With `ms` of 0 or less (or
 * `NaN`) it runs on every change with no delay, and with `Infinity` it runs the first change and
 * then no more.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useThrottledEffect
 */
export function useThrottledEffect(effect: EffectCallback, deps: DependencyList, ms: number): void {
  const latest = useLatest(effect);
  /** The cleanup the last run returned, called before the next run and on unmount. */
  const cleanup = useRef<ReturnType<EffectCallback>>(undefined);
  const [{ throttled, update }] = useState(() =>
    createThrottled({ fn: () => undefined, ms, leading: true, trailing: true }),
  );

  // Each wait uses the `ms` of the latest render.
  useEffect(() => {
    const run = () => {
      cleanup.current?.();
      cleanup.current = latest.current();
    };
    update({ fn: run, ms, leading: true, trailing: true });
  });

  useUpdateEffect(() => {
    throttled();
  }, deps);

  useUnmount(() => {
    throttled.cancel();
    cleanup.current?.();
    cleanup.current = undefined;
  });
}
