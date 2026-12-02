import { useMemo, useSyncExternalStore } from "react";
import { orientationStore, readOrientation } from "./orientationStore";

/** The server can't see the screen, so the hook falls back to `serverOrientation`. */
function getServerOrientation(): undefined {
  return undefined;
}

/**
 * Returns the screen's orientation (`screen.orientation`) as `{ type, angle }`, and re-renders
 * when it changes, such as when the user turns their phone. During server rendering, on the
 * first render while hydrating, and in browsers without `screen.orientation` (Safari before
 * 16.4) it returns `serverOrientation` (`portrait-primary` at 0° by default). It returns the
 * same object while the orientation is unchanged.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useScreenOrientation
 */
export function useScreenOrientation(
  serverOrientation: { readonly type: OrientationType; readonly angle: number } = {
    type: "portrait-primary",
    angle: 0,
  },
): { readonly type: OrientationType; readonly angle: number } {
  const { type, angle } = serverOrientation;
  // Keyed on the fields, so passing a new object with the same values each render is fine.
  const server = useMemo(() => ({ type, angle }), [type, angle]);
  const orientation = useSyncExternalStore(
    orientationStore.subscribe,
    readOrientation,
    getServerOrientation,
  );
  return orientation ?? server;
}
