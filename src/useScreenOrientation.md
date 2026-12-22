# `useScreenOrientation`

```ts
function useScreenOrientation(serverOrientation?: {
  readonly type: OrientationType;
  readonly angle: number;
}): { readonly type: OrientationType; readonly angle: number };

type OrientationType =
  "portrait-primary" | "portrait-secondary" | "landscape-primary" | "landscape-secondary";
```

Returns the screen's orientation from
[`screen.orientation`](https://developer.mozilla.org/docs/Web/API/ScreenOrientation): its
`type` and its `angle` in degrees from the device's natural orientation (0, 90, 180 or 270). It
re-renders when the orientation changes, such as when the user turns their phone. It returns
the same object while the orientation is unchanged.

During server rendering and on the first render while hydrating it returns `serverOrientation`
(`portrait-primary` at 0° by default), then the real orientation, so hydration never
mismatches. Browsers without `screen.orientation` (Safari before 16.4) keep returning
`serverOrientation`.

The page has one `change` listener however many components use the hook. Locking the
orientation (`screen.orientation.lock()`) is left out: browsers allow it only in fullscreen, and
only some mobile browsers at all.

To lay a page out by the shape of the viewport rather than the device, use
[`useMediaQuery`](./useMediaQuery.md) with `(orientation: landscape)`.

## Example

```tsx
import { useScreenOrientation } from "@luffyts/react-honey-hooks";

function RotateHint() {
  const { type } = useScreenOrientation();

  if (type.startsWith("landscape")) return null;
  return <p>Turn your phone sideways to see the whole chart.</p>;
}
```
