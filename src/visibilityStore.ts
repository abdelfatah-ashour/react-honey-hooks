import { createPageStore } from "./pageStore";

/**
 * Whether the page is visible, as a store shared by `usePageVisibility`, `useAsync`, `useIdle`
 * and `useWakeLock`. Internal: not exported from the package.
 */
export const visibilityStore = /* @__PURE__ */ createPageStore((notify) => {
  document.addEventListener("visibilitychange", notify);
  return () => {
    document.removeEventListener("visibilitychange", notify);
  };
});

export function isPageVisible(): boolean {
  return document.visibilityState === "visible";
}
