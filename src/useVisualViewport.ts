import { useMemo, useSyncExternalStore } from "react";
import {
  readVisualViewport,
  visualViewportStore,
  type VisualViewportState,
} from "./visualViewportStore";

export type { VisualViewportState };

/**
 * Returns the visual viewport: the part of the page the user can see right now, after pinch-zoom
 * and with the on-screen keyboard taken out. It gives `{ width, height, offsetTop, offsetLeft,
 * pageTop, pageLeft, scale }` in CSS pixels from `window.visualViewport`, and re-renders when it
 * is resized or scrolled. Without `visualViewport` it gives the window's inner size, offsets of 0
 * and a `scale` of 1. During server rendering and on the first render while hydrating it returns
 * `serverViewport` (sizes and offsets of 0 and a `scale` of 1 by default), so the client's first
 * render matches the server's HTML. It returns the same object while nothing changes.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useVisualViewport
 */
export function useVisualViewport(
  serverViewport: VisualViewportState = {
    width: 0,
    height: 0,
    offsetTop: 0,
    offsetLeft: 0,
    pageTop: 0,
    pageLeft: 0,
    scale: 1,
  },
): VisualViewportState {
  const { width, height, offsetTop, offsetLeft, pageTop, pageLeft, scale } = serverViewport;
  // Keyed on the numbers, so passing a new object with the same values each render is fine.
  const server = useMemo(
    () => ({ width, height, offsetTop, offsetLeft, pageTop, pageLeft, scale }),
    [width, height, offsetTop, offsetLeft, pageTop, pageLeft, scale],
  );
  return useSyncExternalStore(visualViewportStore.subscribe, readVisualViewport, () => server);
}
