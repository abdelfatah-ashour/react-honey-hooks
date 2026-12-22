# `useOnReconnect`

```ts
function useOnReconnect(callback: (offlineMs: number) => void, options?: OnReconnectOptions): void;

interface OnReconnectOptions {
  whenVisible?: boolean; // default false
}
```

Calls `callback` when the browser's connection comes back after it went offline, with how long
it was offline in milliseconds, counted from the first `offline` event. It is not called on
mount, nor for an `online` event that didn't follow an `offline` one. With `whenVisible`, a
reconnection while the tab is hidden waits until the tab is shown, and is dropped if the
connection goes again first. The latest `callback` and options are always used, and nothing runs
during server rendering.

## Example

```tsx
import { useOnReconnect, useAsync } from "@luffyts/react-honey-hooks";

function OpenOrders() {
  const { data, run } = useAsync((signal: AbortSignal) =>
    fetch("/api/orders?status=open", { signal }).then((response) => response.json()),
  );

  useOnReconnect(
    (offlineMs) => {
      if (offlineMs > 30_000) void run();
    },
    { whenVisible: true },
  );

  return <OrderList orders={data} />;
}
```

### `useOfflineQueue`

```ts
function useOfflineQueue<T>(
  key: string,
  send: (payload: T, context: SendContext) => Promise<unknown>,
  options?: OfflineQueueOptions<T>,
): OfflineQueue<T>;

interface SendContext {
  readonly id: string; // the item's id, for the server to ignore repeats
  readonly signal: AbortSignal;
}

interface OfflineQueueOptions<T> {
  shouldDiscard?: (error: Error, item: QueuedItem<T>) => boolean; // default never
  retry?: {
    delayMs?: number; // default 1000, doubling after each failure in a row
    maxDelayMs?: number; // default 60000
  };
}

interface OfflineQueue<T> {
  readonly status: "idle" | "sending" | "paused";
  readonly error: Error | undefined;
  readonly items: readonly QueuedItem<T>[]; // oldest first
  readonly enqueue: (payload: T) => string; // returns the item's id
  readonly remove: (id: string) => void;
  readonly flush: () => void;
}

interface QueuedItem<T> {
  readonly id: string;
  readonly payload: T;
  readonly addedAt: number; // milliseconds since the epoch
}
```

An outbox for work done offline, such as sales, orders or form submissions. `enqueue(payload)`
keeps the payload in `localStorage` under `key`, so it survives reloads, and the queue sends items
with `send(payload, { id, signal })`, oldest first and one at a time, whenever the browser is
online. Items wait while offline (`status` is `"paused"`) and go as soon as the connection comes
back.

A failed send keeps its item at the front and holds the rest back, so they stay in order. It sets
`error` and retries after `retry.delayMs`, doubling the wait after each failure in a row up to
`retry.maxDelayMs`. A delay that isn't more than 0 and finite retries only on reconnect or
`flush()`, which also skips a retry wait. Return `true` from `shouldDiscard(error, item)` to drop
an item whose failure is permanent, such as a validation error, and move on to the next.

Every hook with the same `key` shares one queue, in this page and in other tabs, and only one of
them sends at a time: across tabs with [Web Locks](https://developer.mozilla.org/docs/Web/API/Web_Locks_API)
where the browser has them, otherwise within the page. Going offline, unmounting and changing
`key` abort the send in progress through `signal` and keep its item, so pass `signal` to `fetch`.
A send that succeeds just as the page closes is sent again next time, so use `id` to let the
server ignore a payload it already has. During server rendering the queue is empty and idle.

```tsx
import { useOfflineQueue } from "@luffyts/react-honey-hooks";

interface Sale {
  sku: string;
  quantity: number;
}

function Till() {
  const sales = useOfflineQueue<Sale>(
    "pending-sales",
    async (sale, { id, signal }) => {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": id },
        body: JSON.stringify(sale),
        signal,
      });
      if (!response.ok) throw new Error(`Sale rejected: ${String(response.status)}`);
    },
    { shouldDiscard: (error) => error.message.startsWith("Sale rejected: 4") },
  );

  return (
    <>
      <button onClick={() => sales.enqueue({ sku: "espresso", quantity: 1 })}>Sell espresso</button>
      {sales.items.length > 0 && <p>{sales.items.length} sales waiting to sync</p>}
      {sales.error && <p role="alert">Sync failed: {sales.error.message}</p>}
    </>
  );
}
```
