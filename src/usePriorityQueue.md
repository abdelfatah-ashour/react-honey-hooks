# `usePriorityQueue`

```ts
function usePriorityQueue<T>(
  compare: (a: T, b: T) => number,
  initial?: Iterable<T>,
): PriorityQueue<T>;

interface PriorityQueue<T> {
  readonly items: readonly T[]; // in the order pop takes them
  readonly size: number;
  readonly peek: T | undefined; // the next item out
  readonly push: (...items: T[]) => void;
  readonly pop: () => T | undefined;
  readonly clear: () => void;
  readonly reset: () => void;
}
```

A queue that gives back the item that sorts first by `compare`, which works as in
`Array.prototype.sort`: a negative result puts `a` before `b`. `pop` removes that item and
returns it, or `undefined` when the queue is empty. Items that compare equal come out in the
order they were pushed. Calls in one event apply in turn, so calling `pop` twice returns two
different items, even before React re-renders.

The latest `compare` is always used, so an inline function works. Passing one that orders
differently, such as switching between "most urgent" and "oldest", reorders `items` at once
and changes what `pop` takes next.

`items` stays the same array while the order is unchanged, so it works as an effect dependency
or a memoised prop. An action that changes nothing, such as `pop` on an empty queue, doesn't
re-render. `reset` goes back to the items from the first render; later `initial` values are
ignored. The functions never change.

For first-in, first-out order, use [`useQueue`](./useQueue.md).

## Example

```tsx
import { usePriorityQueue } from "@luffyts/react-honey-hooks";

interface Ticket {
  title: string;
  severity: number; // 1 is the most urgent
}

function Triage() {
  const { items, push, pop } = usePriorityQueue((a: Ticket, b: Ticket) => a.severity - b.severity);

  return (
    <>
      <button
        onClick={() => {
          push({ title: "Site down", severity: 1 });
        }}
      >
        Report outage
      </button>
      <button
        onClick={() => {
          const next = pop();
          if (next) alert(`Working on: ${next.title}`);
        }}
      >
        Take next
      </button>
      <ol>
        {items.map((ticket, index) => (
          <li key={index}>{ticket.title}</li>
        ))}
      </ol>
    </>
  );
}
```
