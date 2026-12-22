# `useOfflineData`

```ts
function useOfflineData<T>(
  key: string,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options?: OfflineDataOptions,
): OfflineData<T>;

interface OfflineDataOptions {
  maxAgeMs?: number; // default 0: always fetch
}

interface OfflineData<T> {
  readonly data: T | undefined;
  readonly updatedAt: number | null; // milliseconds since the epoch
  readonly status: "idle" | "fetching" | "success" | "error";
  readonly error: Error | undefined;
  readonly isStale: boolean;
  readonly refresh: () => void;
}
```

Stale-while-revalidate data that works offline. It returns the copy of `fetcher`'s data saved in
`localStorage` under `key` straight away, even offline, and fetches a new one with
`fetcher(signal)` on mount, on reconnecting and on `refresh()`, saving it when it arrives.

A failed fetch keeps the saved `data` and sets `error`. Offline, it waits for the connection, and
going offline aborts a fetch in progress without an error. A saved copy younger than `maxAgeMs`
is fresh, so it isn't fetched again on mount or reconnect; `refresh()` fetches anyway, and
`Infinity` fetches only when nothing is saved. `isStale` is true when `data` is a saved copy that
no fetch has confirmed since mounting or reconnecting and that is older than `maxAgeMs`: show it
with a note such as "prices from 10:42".

Changing `key` shows that key's copy and aborts the fetch for the old one, whose result is
ignored, as is any fetch's after a newer one starts. Every hook with the same `key` shows the
same copy, in this page and across tabs, so the data must be JSON-serialisable. During server
rendering there is no data and `status` is `"fetching"`.

## Example

```tsx
import { useOfflineData } from "@luffyts/react-honey-hooks";

interface Price {
  sku: string;
  cents: number;
}

function PriceList() {
  const prices = useOfflineData<Price[]>(
    "prices",
    async (signal) => {
      const response = await fetch("/api/prices", { signal });
      if (!response.ok) throw new Error(`Prices failed: ${String(response.status)}`);
      return (await response.json()) as Price[];
    },
    { maxAgeMs: 5 * 60_000 },
  );

  if (!prices.data)
    return <p>{prices.status === "fetching" ? "Loading prices…" : "No prices yet"}</p>;
  return (
    <>
      {prices.isStale && prices.updatedAt !== null && (
        <p>Prices from {new Date(prices.updatedAt).toLocaleTimeString()}</p>
      )}
      <ul>
        {prices.data.map((price) => (
          <li key={price.sku}>
            {price.sku}: {(price.cents / 100).toFixed(2)}
          </li>
        ))}
      </ul>
      <button onClick={prices.refresh}>Refresh</button>
    </>
  );
}
```
