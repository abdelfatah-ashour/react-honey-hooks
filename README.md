# 🍯 React Honey Hooks

[![CI](https://github.com/abdelfatah-ashour/react-honey-hooks/actions/workflows/ci.yml/badge.svg)](https://github.com/abdelfatah-ashour/react-honey-hooks/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/@luffyts/react-honey-hooks)](https://www.npmjs.com/package/@luffyts/react-honey-hooks)
[![npm downloads](https://img.shields.io/npm/dm/@luffyts/react-honey-hooks)](https://www.npmjs.com/package/@luffyts/react-honey-hooks)
[![minzipped size](https://img.shields.io/bundlephobia/minzip/@luffyts/react-honey-hooks)](https://bundlephobia.com/package/@luffyts/react-honey-hooks)
[![types: TypeScript](https://img.shields.io/npm/types/@luffyts/react-honey-hooks)](https://www.npmjs.com/package/@luffyts/react-honey-hooks)
[![license: MIT](https://img.shields.io/npm/l/@luffyts/react-honey-hooks)](./LICENSE)

📖 **[Documentation with live examples](https://abdelfatah-ashour.github.io/react-honey-hooks/)**

**95+ small, typed React hooks for React and Next.js apps.** A TypeScript hooks library for
state, `localStorage`, URL query params, debounce and throttle, timers, click outside,
keyboard shortcuts, media queries, element size, browser APIs and more. Every hook is
SSR-safe, so it works in the Next.js App Router and Pages Router, Remix and any other
server-rendered React app, as well as in single-page apps built with Vite.

- **SSR-safe and Next.js ready.** No hook touches `window` or `document` while rendering on
  the server, and each one documents the value it returns there. See
  [Using with Next.js](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/nextjs).
- **TypeScript first.** Written in strict TypeScript with precise types, such as checked
  query param keys and typed DOM events. No `@types` package needed.
- **Tiny and tree-shakeable.** Zero dependencies: `react` is the only peer dependency. All the
  hooks together are about 19 kB minified and gzipped, but your bundle only includes the ones
  you import: most are under 1 kB each. A test bundles each hook alone and fails if it grows
  past its size budget.
- **No `useCallback` needed.** Pass inline functions: hooks always call your latest callback
  without re-subscribing.
- **Tested in real browsers.** Unit tests in jsdom, and end-to-end tests in Chromium, Firefox
  and WebKit.
- **React 18 and 19.** Ships ESM and CommonJS builds.

## Installation

```bash
npm install @luffyts/react-honey-hooks
```

```bash
pnpm add @luffyts/react-honey-hooks
```

```bash
yarn add @luffyts/react-honey-hooks
```

This package was called `react-honey-hooks` up to version 3.3.0. To move, change the name in your
`package.json` and imports.

Requires React 18 or newer. See the
[support policy](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/support) for the
supported React versions and browsers, and how deprecations work.

## Quick start

Import the hooks you need by name:

```tsx
import { useState } from "react";
import { useDebouncedValue, useLocalStorage, useMediaQuery } from "@luffyts/react-honey-hooks";

function Search() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 300); // fetch with this one
  const [theme, setTheme] = useLocalStorage<"light" | "dark">("theme", "light");
  const isMobile = useMediaQuery("(max-width: 640px)");

  return (
    <div data-theme={theme}>
      <input value={query} onChange={(event) => setQuery(event.target.value)} />
      <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>Toggle theme</button>
      {!isMobile && <p>Searching for “{debouncedQuery}”</p>}
    </div>
  );
}
```

## Hooks

Each hook's page on the docs site has its full description, an example and, for most hooks, a
live demo.

### URL

- [`useQuery`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useQuery): read the URL's query params
- [`useQueryState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useQueryState): read and update the URL's query params

### State

- [`useToggle`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useToggle): a boolean with `toggle`, `setTrue` and `setFalse`
- [`useCounter`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useCounter): a number with `inc`, `dec` and optional limits
- [`usePrevious`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePrevious): the value before it last changed
- [`useSetState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useSetState): object state that merges updates
- [`useResetState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useResetState): `useState` with a `reset` back to the initial value
- [`useGetState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useGetState): `useState` with a `getState` that never reads a stale value
- [`useUndoState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useUndoState): state with undo and redo
- [`useStep`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useStep): move through the steps of a wizard
- [`usePagination`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePagination): split a list into pages, with `next`, `prev` and a page size
- [`useSelections`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useSelections): checkboxes for a list, with select all
- [`useDynamicList`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDynamicList): a list of form rows with stable keys
- [`useControllableValue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useControllableValue): a value a component's parent can control, or not

### Data structures

- [`useMap`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMap): a `Map` in state, with `set` and `remove`
- [`useSet`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useSet): a `Set` in state, with `add`, `remove` and `toggle`
- [`useQueue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useQueue): a first-in, first-out queue, with `enqueue` and `dequeue`
- [`useStack`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useStack): a last-in, first-out stack, with `push` and `pop`
- [`useRingBuffer`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useRingBuffer): the newest few items, dropping the oldest past a capacity
- [`usePriorityQueue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePriorityQueue): a queue that gives back the most urgent item first
- [`useTree`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTree): a tree of nodes to add, update, remove and move, for file explorers and menus

### Storage

- [`useLocalStorage`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useLocalStorage): state that survives reloads and syncs across tabs
- [`useSessionStorage`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useSessionStorage): state that survives reloads in this tab only
- [`useCookieState`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useCookieState): state kept in a cookie

### Effects

- [`useAsync`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useAsync): run async work, keeping only the newest result
- [`useAsyncEffect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useAsyncEffect): an async effect, cancelled when it goes stale
- [`usePolling`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePolling): fetch now and every few seconds, pausing while hidden or offline
- [`useLockFn`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useLockFn): stop an async action running twice at once
- [`useScript`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useScript): load an external script once
- [`useMount`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMount): run something once when a component mounts
- [`useUnmount`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useUnmount): run something when a component unmounts
- [`useUpdateEffect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useUpdateEffect): an effect that skips the first render
- [`useDeepCompareEffect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDeepCompareEffect): an effect that compares dependencies by contents

### Rate limiting

- [`useDebouncedValue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedValue): a value that waits for changes to settle
- [`useDebouncedCallback`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedCallback): a function that waits for calls to stop
- [`useDebouncedEffect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDebouncedEffect): an effect that waits for its dependencies to settle
- [`useThrottledValue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useThrottledValue): a value that updates at most every few ms
- [`useThrottledCallback`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useThrottledCallback): a function that runs at most every few ms
- [`useThrottledEffect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useThrottledEffect): an effect that runs at most every few ms

### Timers

- [`useInterval`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useInterval): run something every few milliseconds
- [`useRafInterval`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useRafInterval): run something every few milliseconds, on animation frames
- [`useTimeout`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTimeout): run something once after a delay
- [`useRafTimeout`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useRafTimeout): run something once after a delay, on an animation frame
- [`useCountdown`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useCountdown): count down to a date
- [`useNow`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useNow): the current time, ticking on the second

### Events

- [`useEventListener`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useEventListener): listen to any DOM event, typed
- [`useEventTarget`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useEventTarget): bind a form field's value to state
- [`useClickOutside`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useClickOutside): detect presses outside an element
- [`useHotkey`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useHotkey): keyboard shortcuts such as `mod+k`
- [`useLongPress`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useLongPress): press and hold an element
- [`useHover`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useHover): know when the pointer is over an element
- [`useMouse`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMouse): where the mouse is, on the page or in an element
- [`useFocusWithin`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFocusWithin): know when focus is inside an element
- [`useTextSelection`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTextSelection): the text the user has selected
- [`useFileDrop`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFileDrop): accept files dropped onto an element
- [`useDrop`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDrop): accept text, links and files dropped onto an element

### Dialogs

- [`useScrollLock`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useScrollLock): stop the page scrolling behind a modal
- [`useFocusTrap`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFocusTrap): keep keyboard focus inside a modal

### Layout

- [`useElementSize`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useElementSize): measure an element as it resizes
- [`useInView`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useInView): know when an element scrolls into view
- [`useInfiniteScroll`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useInfiniteScroll): load a list page by page as it scrolls
- [`useMutationObserver`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMutationObserver): react to changes in an element's content
- [`useWindowSize`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useWindowSize): the window's width and height
- [`useVisualViewport`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useVisualViewport): the part of the page in view, after zoom and the on-screen keyboard
- [`useScroll`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useScroll): an element's scroll position
- [`useWindowScroll`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useWindowScroll): the page's scroll position
- [`useMediaQuery`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useMediaQuery): match a CSS media query
- [`useScreenOrientation`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useScreenOrientation): whether the screen is portrait or landscape, and its angle
- [`useResponsive`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useResponsive): which screen-size breakpoints the viewport has reached

### Browser

- [`useCopyToClipboard`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useCopyToClipboard): copy text and show that it worked
- [`useBroadcastChannel`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useBroadcastChannel): message other tabs of your site
- [`useWebSocket`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useWebSocket): a WebSocket connection that reconnects
- [`useOnlineStatus`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOnlineStatus): know when the network drops
- [`useNetwork`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useNetwork): the network connection, with its speed where the browser reports it
- [`usePageVisibility`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePageVisibility): know when the tab is hidden
- [`useIdle`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useIdle): know when the user stops interacting
- [`usePermission`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePermission): whether a browser permission is granted
- [`useGeolocation`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useGeolocation): the user's position
- [`useWakeLock`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useWakeLock): keep the screen on
- [`useShare`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useShare): open the device's share sheet, with a fallback where there is none
- [`useFullscreen`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFullscreen): show an element fullscreen
- [`useBeforeUnload`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useBeforeUnload): warn before leaving with unsaved changes
- [`useDocumentTitle`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDocumentTitle): set the browser tab's title
- [`useFavicon`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useFavicon): set the browser tab's icon

### Environment

- [`useIsClient`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useIsClient): render browser-only content without a hydration mismatch
- [`usePrefersColorScheme`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePrefersColorScheme): follow the system's light or dark mode
- [`useTheme`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTheme): a light/dark/system theme switch that remembers the choice
- [`usePrefersReducedMotion`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePrefersReducedMotion): respect the reduced-motion setting

### Refs

- [`useLatest`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useLatest): a ref that always holds the latest value
- [`useStableCallback`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useStableCallback): a callback that never changes but calls the latest code
- [`useEventEmitter`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useEventEmitter): an event channel between components

### Offline

- [`useOnReconnect`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOnReconnect): run something when the connection comes back
- [`useOfflineQueue`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOfflineQueue): an outbox that sends work done offline once back online
- [`useOfflineData`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useOfflineData): show the saved copy of server data offline, and refresh it online
- [`useDraft`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDraft): autosave a form draft so a reload or closed tab doesn't lose it
- [`useDatabase`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDatabase): a typed IndexedDB database for offline data
- [`usePersistentStorage`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/usePersistentStorage): keep offline data from being cleared by the browser
- [`useServiceWorker`](https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useServiceWorker): know when the app works offline and when an update is ready

## License

MIT
