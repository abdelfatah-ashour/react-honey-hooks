/**
 * Hooks whose docs page has no live demo yet. Add a demo in `docs/src/demos/<hook>.tsx` and take
 * the hook off this list; the coverage test fails if a listed hook already has a demo.
 */
export const hooksAwaitingDemo: readonly string[] = [
  "useControllableValue",
  "useDeepCompareEffect",
  "useEventEmitter",
  "useFileDrop",
  "useFullscreen",
  "useGeolocation",
  "useGetState",
  "useInfiniteScroll",
  "useIsClient",
  "useLatest",
  "useMount",
  "useMutationObserver",
  "useNetwork",
  "usePermission",
  "usePolling",
  "usePrefersReducedMotion",
  "useQuery",
  "useQueryState",
  "useRafTimeout",
  "useResponsive",
  "useScript",
  "useScroll",
  "useStableCallback",
  "useTheme",
  "useThrottledEffect",
  "useUnmount",
  "useWakeLock",
  "useWebSocket",
];
