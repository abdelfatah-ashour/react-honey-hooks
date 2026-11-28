import { type DependencyList, type EffectCallback, useRef, useState } from "react";
import { createDebounced, isNoDelay } from "./delay";
import { useLatest } from "./useLatest";
import { useUnmount } from "./useUnmount";
import { useUpdateEffect } from "./useUpdateEffect";

/**
 * An effect that waits for its dependencies to settle: `effect` runs once `deps` have stopped
 * changing for `ms`, such as a search request after the user stops typing. It doesn't run on
 * mount, only after `deps` change. Each change restarts the wait, and so does changing `ms`. When
 * it runs, it uses the latest `effect`. The cleanup `effect` returns runs before its next run
 * and on unmount, and a pending run is dropped on unmount. With `ms` of 0 or less (or `NaN`) it
 * runs on every change with no delay, and with `Infinity` it never runs.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedEffect
 */
export function useDebouncedEffect(effect: EffectCallback, deps: DependencyList, ms: number): void {
  const latest = useLatest(effect);
  /** The cleanup the last run returned, called before the next run and on unmount. */
  const cleanup = useRef<ReturnType<EffectCallback>>(undefined);
  const [{ debounced, update }] = useState(() => createDebounced(() => undefined, ms));

  useUpdateEffect(() => {
    update(() => {
      cleanup.current?.();
      cleanup.current = latest.current();
    }, ms);
    debounced();
    if (isNoDelay(ms)) debounced.flush();
  }, [...deps, ms]);

  useUnmount(() => {
    debounced.cancel();
    cleanup.current?.();
    cleanup.current = undefined;
  });
}
