# Changelog

All notable changes to react-honey-hooks are recorded here. The project follows
[Semantic Versioning](https://semver.org/). Releases before 3.2.0 are described on the
[GitHub releases page](https://github.com/abdelfatah-ashour/react-honey-hooks/releases).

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
