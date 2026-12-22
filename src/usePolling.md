# `usePolling`

```ts
function usePolling<R>(
  fn: (signal: AbortSignal) => Promise<R>,
  intervalMs: number | null,
  options?: PollingOptions,
): PollingResult<R>;

interface PollingOptions {
  pollWhenHidden?: boolean; // false unless given
  pollWhenOffline?: boolean; // false unless given
}

interface PollingResult<R> {
  readonly status: "idle" | "pending" | "success" | "error";
  readonly data: R | undefined; // the last successful result
  readonly error: Error | undefined; // why the last call failed
  readonly refresh: () => Promise<R | undefined>;
}
```

Keeps a value fresh by fetching it on mount and then every `intervalMs`.

- The next call starts `intervalMs` after the last one settles, whether it succeeded or failed,
  so a slow server never gets overlapping requests.
- `fn` receives an `AbortSignal`: pass it to `fetch` so a request stops when the component
  unmounts or `refresh` starts a newer one.
- `data` keeps the last successful result while a new call is pending and after one fails, so
  the page doesn't flash empty. `error` is cleared by the next success.
- While the tab is hidden it waits, and polls as soon as the tab is shown again. While the
  browser is offline it waits too, and polls as soon as the connection is back, instead of
  failing every time. Set `pollWhenHidden` or `pollWhenOffline` to keep polling anyway.
- `null`, or any delay that is not a positive, finite number, fetches once on mount and never
  again. Changing `intervalMs` restarts the wait, so turning it on from `null` starts polling.
- `refresh` polls now and restarts the wait. It resolves to the result, or to `undefined`, and
  never rejects, so a click handler doesn't need `catch`.
- The latest `fn` is always called, and `refresh` keeps its identity.
- On the server it renders as `"idle"` and doesn't call `fn`.

To poll with arguments, or to start only when asked, use [`useAsync`](./useAsync.md) with its
`pollMs` option.

## Example

```tsx
import { usePolling } from "@luffyts/react-honey-hooks";

interface Build {
  state: "queued" | "running" | "passed" | "failed";
}

function BuildBadge({ id }: { id: string }) {
  const { data, error, refresh } = usePolling(async (signal) => {
    const response = await fetch(`/api/builds/${id}`, { signal });
    if (!response.ok) throw new Error(`Request failed: ${String(response.status)}`);
    return (await response.json()) as Build;
  }, 5000);

  return (
    <p>
      Build: {data?.state ?? "…"}
      {error && <span role="alert"> (couldn't refresh: {error.message})</span>}
      <button onClick={() => void refresh()}>Refresh</button>
    </p>
  );
}
```
