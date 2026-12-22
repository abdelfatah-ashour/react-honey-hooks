# `useDebouncedEffect`

```ts
function useDebouncedEffect(effect: EffectCallback, deps: DependencyList, ms: number): void;
```

An effect that waits for its dependencies to settle: `effect` runs once `deps` have stopped
changing for `ms`, such as a search request after the user stops typing. It doesn't run on
mount, only after `deps` change. Each change restarts the wait, and so does changing `ms`.
When it runs, it uses the latest `effect`. The cleanup `effect` returns runs before the next
run and on unmount, and a pending run is dropped on unmount. With `ms` of 0 or less (or `NaN`)
it runs on every change with no delay, and with `Infinity` it never runs.

## Example

```tsx
import { useState } from "react";
import { useDebouncedEffect } from "@luffyts/react-honey-hooks";

function Search() {
  const [query, setQuery] = useState("");

  useDebouncedEffect(
    () => {
      void search(query);
    },
    [query],
    300,
  );

  return (
    <input
      value={query}
      onChange={(event) => {
        setQuery(event.target.value);
      }}
    />
  );
}
```
