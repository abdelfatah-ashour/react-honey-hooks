import { createPageStore } from "./pageStore";

/** The orientation `readOrientation` last returned, so it keeps its identity until it changes. */
let last: { readonly type: OrientationType; readonly angle: number } | undefined;

/**
 * The screen's orientation, as a store shared by `useScreenOrientation`. Internal: not
 * exported from the package.
 */
export const orientationStore = /* @__PURE__ */ createPageStore((notify) => {
  const orientation = screen.orientation as ScreenOrientation | undefined;
  orientation?.addEventListener("change", notify);
  return () => {
    orientation?.removeEventListener("change", notify);
  };
});

/** The screen's orientation, or `undefined` where the browser has no `screen.orientation`. */
export function readOrientation():
  { readonly type: OrientationType; readonly angle: number } | undefined {
  const orientation = screen.orientation as ScreenOrientation | undefined;
  if (!orientation) return undefined;
  const { type, angle } = orientation;
  if (last?.type !== type || last.angle !== angle) last = { type, angle };
  return last;
}
