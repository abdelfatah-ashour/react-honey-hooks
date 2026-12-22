# `useNow`

```ts
function useNow(intervalMs?: number | null): Date | null;
```

Returns the current time as a `Date`, updated every `intervalMs` milliseconds, every second
by default.

It returns `null` during server rendering and on the first render while hydrating, because the
server's clock never matches the browser's: a time rendered on the server would always cause a
hydration mismatch. Render a placeholder for `null`. In an app without server rendering it
returns the time from the very first render (see [`useIsClient`](./useIsClient.md)).

Ticks land on multiples of `intervalMs` since the Unix epoch rather than `intervalMs` after
the component mounted, so every `useNow(1000)` on the page ticks together on the second and
`useNow(60_000)` ticks on the minute. A tick that comes late, for example after the computer
sleeps, doesn't push the next one back, and a timer that fires a few milliseconds early waits
for the boundary rather than showing the old second again. The boundaries are counted in UTC, so an hourly tick
lands on the hour only in time zones a whole number of hours from UTC. Ticking doesn't pause
while the tab is hidden, since browsers already slow timers in background tabs.

Pass `null` to stop ticking. Any interval that is not a positive, finite number (0, negative,
`NaN` or `Infinity`) stops it too, as in [`useInterval`](./useInterval.md). A stopped clock
keeps its last date. When it starts again after a tick was missed, it catches up to the
current time at once, then ticks on the boundaries.

## Example

```tsx
import { useNow } from "@luffyts/react-honey-hooks";

function Clock() {
  const now = useNow();

  if (!now) return <time>--:--:--</time>;
  return <time dateTime={now.toISOString()}>{now.toLocaleTimeString()}</time>;
}
```
