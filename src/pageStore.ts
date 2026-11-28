/** A store for `useSyncExternalStore` whose changes come from the page: events or writes. */
export interface PageStore {
  /** Calls `onChange` after each change, until the returned function is called. */
  readonly subscribe: (onChange: () => void) => () => void;
  /** Tells every subscriber that the store may have changed, such as after this page wrote it. */
  readonly notify: () => void;
}

/**
 * Creates a store that the page's hooks share. Internal: not exported from the package.
 *
 * `listen` starts listening to the page (window or document events, say) and returns how to
 * stop. It runs when the first subscriber arrives, and its stop runs after the last one leaves,
 * so the page has one set of listeners however many hooks subscribe, and none are left behind.
 * Call it at module level with `/* @__PURE__ *\/` so bundlers can drop an unused store.
 */
export function createPageStore(listen?: (notify: () => void) => () => void): PageStore {
  const listeners = new Set<() => void>();
  let stop: (() => void) | undefined;

  const notify = () => {
    for (const listener of [...listeners]) listener();
  };

  return {
    subscribe(onChange) {
      listeners.add(onChange);
      if (listeners.size === 1) stop = listen?.(notify);
      return () => {
        if (!listeners.delete(onChange) || listeners.size > 0) return;
        stop?.();
        stop = undefined;
      };
    },
    notify,
  };
}
