# Changelog

All notable changes to react-honey-hooks are recorded here. The project follows
[Semantic Versioning](https://semver.org/). Releases before 3.2.0 are described on the
[GitHub releases page](https://github.com/abdelfatah-ashour/react-honey-hooks/releases).

## 3.4.2 - 2026-12-25

### Changed

- **The package is `react-honey-hooks` again.** Versions 3.4.0 and 3.4.1 were published as
  `@luffyts/react-honey-hooks`, which gets no new versions. To move, install `react-honey-hooks`,
  remove the old package and change the name in your imports. The hooks don't change.

## 3.4.1 - 2026-12-22

### Changed

- The npm description and keywords are shorter and name the hooks people search for. The hooks
  don't change.

## 3.4.0 - 2026-12-22

### Changed

- **The package is now `@luffyts/react-honey-hooks`.** The `react-honey-hooks` package gets no
  new versions. To move, install the new package, remove the old one and change the name in your
  imports. The hooks and their behaviour are the same.

### Added

- **`useQueue`, `useStack`, `useRingBuffer` and `usePriorityQueue`:** a first-in, first-out
  queue, a last-in, first-out stack, a buffer of the newest `capacity` items and a queue
  ordered by a `compare` function, held in state. `dequeue` and `pop` return the item they
  remove, and several calls in one event apply in turn.
- **`useTree`:** a tree of `{ id, data, children }` nodes held in state, with `add`, `update`,
  `remove`, `move`, `find` and `pathTo`. A change copies only the nodes on the way to the one
  it changes, and moves that would break the tree are ignored.
- The README and docs site list `useMap` and `useSet` with these hooks under a new "Data
  structures" category.
- **`useShare`:** shares text, a link or files through the device's share sheet with the Web
  Share API. `share(data)` resolves whether it shared and never throws: closing the sheet
  resolves `false` with no error. `canShare(data)` and `isSupported` let you show a fallback,
  such as copying the link.
- **`useScreenOrientation`:** the screen's orientation (`screen.orientation`) as
  `{ type, angle }`, updating when the device turns, with a server value for server rendering
  and browsers without the API.
- **`usePagination`:** splits `total` items into pages, with `next`, `prev`, `goTo`, the
  `offset` to slice from and `setPageSize`, which keeps the current first item on screen. The
  page always stays in range as `total` or the page size changes.
- **`usePolling`:** fetches on mount and then every `intervalMs` after each call settles,
  waiting while the tab is hidden or the browser is offline, with `refresh` to poll now.
- **`useVisualViewport`:** the visual viewport's size, offsets and `scale` from
  `window.visualViewport`, updating as the user zooms, pans or opens the on-screen keyboard.
  It falls back to the window's inner size where the API is missing.
- **`useNow`:** the current time as a `Date`, ticking every second (or every `intervalMs`) on
  the boundary, so every clock on the page ticks together. It is `null` on the server and while
  hydrating, so the server's clock can't cause a hydration mismatch.
- **`useAsync`:** a `pollWhenOffline` option. Pass `false` to wait while the browser is offline
  and poll as soon as it is back. It defaults to `true`, so polling works as before.

### Fixed

- **`useAsync` polling:** changing `pollMs` after a call took effect only after the old wait,
  and turning it on after a call never started polling. A new `pollMs` now restarts the wait.

- **`useOfflineData` on React 18:** reconnecting made two fetches, aborting the first. It now
  makes one, as it already did on React 19.

## 3.3.0 - 2026-11-29

Seven offline-first hooks (87 in all), and each hook's docs now live on its docs page.

### Added

- **Offline-first hooks**, for apps that keep working without a connection:
  `useOnReconnect`, `useOfflineQueue` (an outbox for work done offline, sent in order once
  online, with retries and Web Locks across tabs), `useOfflineData` (stale-while-revalidate
  data saved for offline use), `useDraft` (autosaved form drafts), `useDatabase` (a typed
  IndexedDB database), `usePersistentStorage` and `useServiceWorker`.

### Changed

- **Docs:** the README is now a short introduction and a list of the hooks, each linking to
  its page on the [docs site](https://abdelfatah-ashour.github.io/react-honey-hooks/). Each
  hook's full description and example moved to its docs page, and "Using with Next.js" and
  the migration guides moved to pages of their own. Links to sections of the README, such as
  `README.md#usetoggle`, no longer work; the docs pages' addresses are unchanged.
- **Docs:** the hook categories have short names, such as "Storage" and "Rate limiting".

## 3.2.0 - 2026-11-28

35 new hooks (80 in all), retry and polling for `useAsync`, a docs site with live demos, and
fixes for focus tracking, ref targets and delays.

### Added

- **State:** `useCounter`, `useMap`, `useSet`, `useSetState`, `useResetState`, `useGetState`,
  `useControllableValue`, `useCookieState`, `useSelections`, `useDynamicList`.
- **Lifecycle and effects:** `useMount`, `useUnmount`, `useUpdateEffect`,
  `useDeepCompareEffect`, `useAsyncEffect`, `useDebouncedEffect`, `useThrottledEffect`.
- **Callbacks and refs:** `useLatest`, `useStableCallback`, `useLockFn`, `useEventTarget`,
  `useEventEmitter`.
- **Timing:** `useThrottledValue`, `useRafTimeout`, `useRafInterval`.
- **Browser and DOM:** `useScroll`, `useMouse`, `useTextSelection`, `useResponsive`,
  `useNetwork`, `useTheme`, `useFavicon`, `useDrop` (with an `enabled` option),
  `useInfiniteScroll`, `useWebSocket`.
- `useAsync` takes `retry` (`count`, `delayMs` with exponential backoff, `shouldRetry`),
  `pollMs`, and `pollWhenHidden`. Polling waits while the tab is hidden unless
  `pollWhenHidden` is set.
- A docs site with a page per hook and live demos:
  https://abdelfatah-ashour.github.io/react-honey-hooks/. The package `homepage` now points
  to it.

### Fixed

- `useFocusWithin` stays `true` while focus moves between elements inside, instead of
  flickering to `false` (which unmounted content shown only while focused). With several
  instances, unmounting one no longer breaks focus tracking in the others.
- `useFocusTrap` traps an element that mounts after `active` turns `true`, and follows the
  ref when it moves to a new element.
- `useDebouncedCallback` and `useDebouncedValue` with an `Infinity` delay now wait (for
  `flush` or `cancel`, or keep the first value) instead of firing almost at once.
- `useEventListener` and `useClickOutside` call the latest handler for an event fired from a
  child component's effect after a re-render, not the previous one.
- `useAsync` reports a thrown `DOMException` as it is, rather than wrapping it in a new
  `Error`.

### Changed

- The npm description and keywords now name React, Next.js and SSR.
