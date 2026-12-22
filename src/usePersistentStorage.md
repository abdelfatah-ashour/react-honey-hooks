# `usePersistentStorage`

```ts
function usePersistentStorage(): PersistentStorage;

interface PersistentStorage {
  readonly supported: boolean;
  readonly persisted: boolean | null; // null until known
  readonly usage: number | null; // bytes
  readonly quota: number | null; // bytes
  readonly request: () => Promise<boolean>;
}
```

Keeps offline data from being evicted. Browsers may clear a site's storage (`localStorage`,
IndexedDB, caches) when the device runs low on space, unless the site's storage is persistent.
It reads, on mount, whether storage is persistent and how many bytes the site uses of its quota;
each is `null` until the browser answers, or if it can't.

`request()` asks the browser to make storage persistent and resolves whether it is. Browsers
decide by their own rules, such as how much the site is used or whether it is installed, and some,
such as Firefox, ask the user, so call it from a user action such as turning on offline mode. It
resolves `false` where the Storage API is missing or the request fails. During server rendering
and hydration `supported` is `true` and the rest unknown.

## Example

```tsx
import { usePersistentStorage } from "@luffyts/react-honey-hooks";

function OfflineModeSetting() {
  const { supported, persisted, request } = usePersistentStorage();

  if (!supported || persisted === null) return null;
  if (persisted) return <p>Offline data is kept on this device.</p>;
  return <button onClick={() => void request()}>Keep offline data on this device</button>;
}
```
