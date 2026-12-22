# `useStack`

```ts
function useStack<T>(initial?: Iterable<T>): Stack<T>;

interface Stack<T> {
  readonly items: readonly T[]; // bottom to top (next out)
  readonly size: number;
  readonly top: T | undefined; // the next item out
  readonly push: (...items: T[]) => void;
  readonly pop: () => T | undefined;
  readonly clear: () => void;
  readonly reset: () => void;
}
```

A last-in, first-out stack held in state, starting with `initial`. `push` adds items to the
top, in order, so the last one ends up on top. `pop` removes the top item and returns it, or
`undefined` when the stack is empty. Calls in one event apply in turn, so calling `pop` twice
returns two different items, even before React re-renders.

`items` is never changed in place: each change gives a new array, so it works as an effect
dependency or a memoised prop. An action that changes nothing, such as `pop` on an empty stack,
keeps the same array and doesn't re-render. `reset` goes back to the items from the first
render; later `initial` values are ignored. The functions never change.

To undo and redo changes to a value, use [`useUndoState`](./useUndoState.md).

## Example

```tsx
import { useStack } from "@luffyts/react-honey-hooks";

function Drilldown() {
  const { items, top, push, pop } = useStack(["All regions"]);

  return (
    <>
      <nav>{items.join(" / ")}</nav>
      <button
        onClick={() => {
          push(`${top ?? ""} > subregion`);
        }}
      >
        Drill in
      </button>
      <button disabled={items.length <= 1} onClick={pop}>
        Back
      </button>
    </>
  );
}
```
