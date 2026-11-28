import { useEffect, useRef, type RefObject } from "react";
import { useRefTarget } from "./useRefTarget";

const DEFAULT_OPTIONS: MutationObserverInit = { childList: true, subtree: true };

/**
 * Calls `callback` with the DOM changes to the element held by `ref`, using a
 * `MutationObserver`. By default it reports children added or removed anywhere inside; pass
 * `options` to watch attributes or text instead. The latest `callback` is always called, so it
 * doesn't need to be memoised; options are compared by value. The observer follows the ref to a
 * new element after a render and disconnects on unmount. Options that watch nothing throw the
 * browser's `TypeError`.
 */
export function useMutationObserver(
  ref: RefObject<Element | null>,
  callback: MutationCallback,
  options: MutationObserverInit = DEFAULT_OPTIONS,
): void {
  const latest = useRef(callback);

  useEffect(() => {
    latest.current = callback;
  });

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
