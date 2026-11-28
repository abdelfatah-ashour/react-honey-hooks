import { useSyncExternalStore } from "react";
import { isPageVisible, visibilityStore } from "./visibilityStore";

/** A page being rendered is about to be shown, so the server assumes it is visible. */
function getServerVisible(): boolean {
  return true;
}

/**
 * Returns whether the page is visible (`document.visibilityState === "visible"`), updating
 * when the user switches tabs, minimises the window or locks the screen. It returns `true`
 * during server rendering and hydration.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePageVisibility
 */
export function usePageVisibility(): boolean {
  return useSyncExternalStore(visibilityStore.subscribe, isPageVisible, getServerVisible);
}
