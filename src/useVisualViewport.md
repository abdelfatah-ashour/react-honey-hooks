# `useVisualViewport`

```ts
function useVisualViewport(serverViewport?: VisualViewportState): VisualViewportState;

interface VisualViewportState {
  readonly width: number;
  readonly height: number;
  readonly offsetTop: number;
  readonly offsetLeft: number;
  readonly pageTop: number;
  readonly pageLeft: number;
  readonly scale: number;
}
```

Returns the visual viewport: the part of the page the user can see right now. It reads
[`window.visualViewport`](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport), in
CSS pixels, and re-renders when it is resized (zooming in or out, or the on-screen keyboard
opening or closing) or scrolled (panning a zoomed-in page). It returns the same object while
nothing changes, and every hook on the page shares one set of listeners.

- `width` and `height` are the size of the visible area.
- `offsetTop` and `offsetLeft` are how far it is from the layout viewport's top-left corner.
- `pageTop` and `pageLeft` are how far it is from the page's top-left corner.
- `scale` is the pinch-zoom factor: `1` when the page isn't zoomed.

In a browser without `visualViewport` it returns the window's `innerWidth` and `innerHeight`,
offsets of 0 and a `scale` of 1, and follows the window's resizes.

During server rendering and on the first render while hydrating it returns `serverViewport`
(sizes and offsets of 0 and a `scale` of 1 by default), then the real viewport, so hydration
never mismatches. For the window's size alone, use [`useWindowSize`](./useWindowSize.md).

There is no `keyboardHeight`: browsers report the on-screen keyboard differently (some resize
the layout viewport, some only the visual viewport), so no one number is right everywhere. The
example below works it out for the common case, where the keyboard covers the bottom of the
window and shrinks only the visual viewport.

## Example

```tsx
import { useVisualViewport, useWindowSize } from "@luffyts/react-honey-hooks";

/** A toolbar that stays just above the on-screen keyboard while the user types. */
function KeyboardToolbar() {
  const viewport = useVisualViewport();
  const { height: windowHeight } = useWindowSize();
  // How far the visible area's bottom edge is above the window's: the keyboard's height when
  // the page isn't zoomed. It is also the `bottom` that keeps a fixed element in view.
  const keyboardHeight = Math.max(0, windowHeight - viewport.height - viewport.offsetTop);

  return (
    <div style={{ position: "fixed", left: 0, right: 0, bottom: keyboardHeight }}>
      <button type="button">Bold</button>
      <button type="button">Italic</button>
    </div>
  );
}
```
