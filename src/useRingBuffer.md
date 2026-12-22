# `useRingBuffer`

```ts
function useRingBuffer<T>(capacity: number, initial?: Iterable<T>): RingBuffer<T>;

interface RingBuffer<T> {
  readonly items: readonly T[]; // oldest to newest
  readonly size: number;
  readonly isFull: boolean;
  readonly push: (...items: T[]) => void;
  readonly clear: () => void;
  readonly reset: () => void;
}
```

The newest `capacity` items, for things like recent log lines, the last few readings for a
chart or recently viewed pages. `push` adds items at the newest end, and once the buffer is
full each new item drops the oldest. `isFull` tells you the next push will drop one.

A fractional capacity rounds down. A capacity of 0, a negative number or `NaN` keeps nothing,
and `Infinity` keeps everything. The capacity can change between renders: when it shrinks the
oldest items are dropped at once, and growing it again doesn't bring them back.

`items` is never changed in place: each change gives a new array, so it works as an effect
dependency or a memoised prop. An action that changes nothing, such as `push()` with no items,
keeps the same array and doesn't re-render. `reset` goes back to the first render's items, kept
to the current capacity. The functions never change.

## Example

```tsx
import { useEffect } from "react";
import { useRingBuffer } from "@luffyts/react-honey-hooks";

function PriceTicker({ socket }: { socket: WebSocket }) {
  const { items: prices, push } = useRingBuffer<number>(20);

  useEffect(() => {
    const onMessage = (event: MessageEvent<string>) => {
      push(Number(event.data));
    };
    socket.addEventListener("message", onMessage);
    return () => {
      socket.removeEventListener("message", onMessage);
    };
  }, [socket, push]);

  return (
    <p>
      Last {prices.length} prices: {prices.join(", ")}
    </p>
  );
}
```
