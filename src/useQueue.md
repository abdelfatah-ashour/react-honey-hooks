# `useQueue`

```ts
function useQueue<T>(initial?: Iterable<T>): Queue<T>;

interface Queue<T> {
  readonly items: readonly T[]; // front (next out) to back
  readonly size: number;
  readonly first: T | undefined; // the next item out
  readonly last: T | undefined; // the item added most recently
  readonly enqueue: (...items: T[]) => void;
  readonly dequeue: () => T | undefined;
  readonly clear: () => void;
  readonly reset: () => void;
}
```

A first-in, first-out queue held in state, starting with `initial`. `enqueue` adds items to the
back and `dequeue` removes the front item and returns it, or `undefined` when the queue is
empty. Calls in one event apply in turn, so calling `dequeue` twice returns two different items,
even before React re-renders.

`items` is never changed in place: each change gives a new array, so it works as an effect
dependency or a memoised prop. An action that changes nothing, such as `dequeue` on an empty
queue, keeps the same array and doesn't re-render. `reset` goes back to the items from the first
render; later `initial` values are ignored. The functions never change.

For the newest few items only, use [`useRingBuffer`](./useRingBuffer.md); to take items by
priority, use [`usePriorityQueue`](./usePriorityQueue.md).

## Example

```tsx
import { useQueue } from "@luffyts/react-honey-hooks";

function Toasts() {
  const { first, size, enqueue, dequeue } = useQueue<string>();

  return (
    <>
      <button
        onClick={() => {
          enqueue("Saved");
        }}
      >
        Save
      </button>
      {first !== undefined && (
        <div role="status">
          {first} {size > 1 && `(+${size - 1} more)`}
          <button onClick={dequeue}>Dismiss</button>
        </div>
      )}
    </>
  );
}
```
