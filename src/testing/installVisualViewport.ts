import { act } from "@testing-library/react";
import { vi } from "vitest";

/** The visual viewport's measurements, in CSS pixels, as `window.visualViewport` reports them. */
export interface ViewportMetrics {
  width: number;
  height: number;
  offsetTop: number;
  offsetLeft: number;
  pageTop: number;
  pageLeft: number;
  scale: number;
}

type ViewportEvent = "resize" | "scroll";

/**
 * jsdom has no `visualViewport`, so this stands in for the browser API until
 * `vi.unstubAllGlobals()`. The test sets its measurements, and `resize` and `scroll` change
 * them and fire the event, as zooming, the on-screen keyboard or panning would.
 */
export function installVisualViewport(initial: Partial<ViewportMetrics> = {}) {
  const metrics: ViewportMetrics = {
    width: 1024,
    height: 768,
    offsetTop: 0,
    offsetLeft: 0,
    pageTop: 0,
    pageLeft: 0,
    scale: 1,
    ...initial,
  };
  const listeners = new Map<ViewportEvent, Set<EventListener>>([
    ["resize", new Set()],
    ["scroll", new Set()],
  ]);

  const viewport = {
    get width() {
      return metrics.width;
    },
    get height() {
      return metrics.height;
    },
    get offsetTop() {
      return metrics.offsetTop;
    },
    get offsetLeft() {
      return metrics.offsetLeft;
    },
    get pageTop() {
      return metrics.pageTop;
    },
    get pageLeft() {
      return metrics.pageLeft;
    },
    get scale() {
      return metrics.scale;
    },
    addEventListener(type: ViewportEvent, listener: EventListener) {
      listeners.get(type)?.add(listener);
    },
    removeEventListener(type: ViewportEvent, listener: EventListener) {
      listeners.get(type)?.delete(listener);
    },
  } as unknown as VisualViewport;

  vi.stubGlobal("visualViewport", viewport);

  function fire(type: ViewportEvent, changes: Partial<ViewportMetrics>) {
    act(() => {
      Object.assign(metrics, changes);
      for (const listener of [...(listeners.get(type) ?? [])]) listener(new Event(type));
    });
  }

  return {
    /** Changes the measurements and fires `resize`, as zooming or the keyboard opening would. */
    resize(changes: Partial<ViewportMetrics> = {}) {
      fire("resize", changes);
    },
    /** Changes the measurements and fires `scroll`, as panning a zoomed-in page would. */
    scroll(changes: Partial<ViewportMetrics> = {}) {
      fire("scroll", changes);
    },
    /** How many listeners are attached for `type`. */
    listenerCount(type: ViewportEvent) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}
