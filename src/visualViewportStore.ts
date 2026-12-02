import { createPageStore } from "./pageStore";

/** The visual viewport's size, offsets and zoom, in CSS pixels. */
export interface VisualViewportState {
  readonly width: number;
  readonly height: number;
  readonly offsetTop: number;
  readonly offsetLeft: number;
  readonly pageTop: number;
  readonly pageLeft: number;
  readonly scale: number;
}

/**
 * The visual viewport, as a store shared by every `useVisualViewport`. Internal: not exported
 * from the package.
 */
export const visualViewportStore = /* @__PURE__ */ createPageStore((notify) => {
  const viewport = window.visualViewport;
  if (!viewport) {
    // Without the API the store reads the window's size, so follow that instead.
    window.addEventListener("resize", notify);
    return () => {
      window.removeEventListener("resize", notify);
    };
  }
  viewport.addEventListener("resize", notify);
  viewport.addEventListener("scroll", notify);
  return () => {
    viewport.removeEventListener("resize", notify);
    viewport.removeEventListener("scroll", notify);
  };
});

const keys = [
  "width",
  "height",
  "offsetTop",
  "offsetLeft",
  "pageTop",
  "pageLeft",
  "scale",
] as const;

/** The last state read, so the snapshot keeps its identity until something changes. */
let last: VisualViewportState = {
  width: 0,
  height: 0,
  offsetTop: 0,
  offsetLeft: 0,
  pageTop: 0,
  pageLeft: 0,
  scale: 1,
};

export function readVisualViewport(): VisualViewportState {
  const viewport = window.visualViewport;
  const next: VisualViewportState = viewport
    ? {
        width: viewport.width,
        height: viewport.height,
        offsetTop: viewport.offsetTop,
        offsetLeft: viewport.offsetLeft,
        pageTop: viewport.pageTop,
        pageLeft: viewport.pageLeft,
        scale: viewport.scale,
      }
    : {
        width: window.innerWidth,
        height: window.innerHeight,
        offsetTop: 0,
        offsetLeft: 0,
        pageTop: 0,
        pageLeft: 0,
        scale: 1,
      };
  if (keys.some((key) => next[key] !== last[key])) last = next;
  return last;
}
