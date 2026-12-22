# `useServiceWorker`

```ts
function useServiceWorker(options?: ServiceWorkerOptions): ServiceWorkerStatus;

interface ServiceWorkerOptions {
  onUpdate?: () => void; // default: reload the page
}

interface ServiceWorkerStatus {
  readonly supported: boolean;
  readonly offlineReady: boolean;
  readonly updateAvailable: boolean;
  readonly update: () => void;
}
```

Follows the page's service worker for an offline-first app. It doesn't register a worker: register
yours as usual, or let a PWA plugin do it. `offlineReady` turns true once a worker is active, so
the app's files are cached. `updateAvailable` turns true when a new version is installed and
waiting, found on mount or while the page is open.

`update()` posts `{ type: "SKIP_WAITING" }` to the waiting worker, whose script should then call
`self.skipWaiting()`. Once the new version controls the page, it calls `onUpdate`, which defaults
to reloading so the page runs the new code. It does nothing while no version is waiting, and a
first install never triggers `onUpdate`. `updateAvailable` turns false once a new version took
over, after `update()` here or in another tab. The latest `onUpdate` is used, and listeners are
removed on unmount. During server rendering and hydration `supported` is `true` and the rest
`false`.

## Example

```tsx
import { useServiceWorker } from "@luffyts/react-honey-hooks";

function AppStatus() {
  const { offlineReady, updateAvailable, update } = useServiceWorker();

  return (
    <>
      {offlineReady && <p>Ready to work offline</p>}
      {updateAvailable && (
        <p>
          A new version is available. <button onClick={update}>Reload to update</button>
        </p>
      )}
    </>
  );
}
```

In the service worker:

```ts
self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") void self.skipWaiting();
});
```
