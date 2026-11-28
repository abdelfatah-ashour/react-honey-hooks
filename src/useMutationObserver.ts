import { type RefObject } from "react";
import { useRefTarget } from "./useRefTarget";
import { useLatest } from "./useLatest";

const DEFAULT_OPTIONS: MutationObserverInit = { childList: true, subtree: true };

/**
 * Calls `callback` with the DOM changes to the element held by `ref`, using a
 * `MutationObserver`. By default it reports children added or removed anywhere inside; pass
 * `options` to watch attributes or text instead. The latest `callback` is always called, so it
 * doesn't need to be memoised; options are compared by value. The observer follows the ref to a
 * new element after a render and disconnects on unmount. Options that watch nothing throw the
 * browser's `TypeError`.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMutationObserver
 */
export function useMutationObserver(
  ref: RefObject<Element | null>,
  callback: MutationCallback,
  options: MutationObserverInit = DEFAULT_OPTIONS,
): void {
  const latest = useLatest(callback);

  // Options are compared by value, so a new object with the same options doesn't re-observe.
  useRefTarget(
    () => ref.current,
    [JSON.stringify(options)],
    (element) => {
      const observer = new MutationObserver((mutations, self) => {
        latest.current(mutations, self);
      });
      observer.observe(element, options);
      return () => {
        observer.disconnect();
      };
    },
  );
}
