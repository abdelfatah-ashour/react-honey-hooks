import { createStorageStore } from "./storage";

/**
 * `localStorage`, as a store shared by `useLocalStorage` and the offline-first hooks, so a write
 * by one re-renders the others reading the same key. Internal: not exported from the package.
 * Marked pure so bundlers drop it from apps that never import a hook using it.
 */
export const localStorageStore = /* @__PURE__ */ createStorageStore(() => localStorage);
