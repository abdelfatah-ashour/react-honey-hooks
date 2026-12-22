# `useMount`

```ts
function useMount(fn: () => unknown): void;
```

Calls `fn` once, after the component first mounts. Later renders don't call it again, even
with a different `fn`. `fn` can be async: what it returns is ignored rather than treated as a
cleanup (use [`useUnmount`](./useUnmount.md) for that). Like any effect, it doesn't run on the
server, and React's development Strict Mode runs it twice.

## Example

```tsx
import { useMount } from "@luffyts/react-honey-hooks";

function Dashboard() {
  useMount(() => {
    analytics.track("dashboard_viewed");
  });
  return <Charts />;
}
```
