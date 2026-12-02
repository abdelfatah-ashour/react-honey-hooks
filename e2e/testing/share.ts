import { onTestFinished } from "vitest";

/** How a stubbed share sheet ends: the user picks a target, or closes it. */
export type ShareOutcome = "share" | "cancel";

/**
 * Stands in for the Web Share API until the test finishes. Playwright can't drive the native
 * share sheet, and only WebKit has one, so `navigator.share` here settles as the user would:
 * it resolves for `"share"` and rejects with an `AbortError` for `"cancel"`. The tests run
 * inside the page, so the stub goes straight onto `navigator` (shadowing WebKit's own) before
 * the component renders, as `page.addInitScript` would for a page loaded after it. Returns the
 * data each share was called with.
 */
export function stubShare(outcome: ShareOutcome): ShareData[] {
  const calls: ShareData[] = [];
  const share = (data: ShareData = {}): Promise<void> => {
    calls.push(data);
    return outcome === "share"
      ? Promise.resolve()
      : Promise.reject(new DOMException("Share canceled.", "AbortError"));
  };
  Object.defineProperty(navigator, "share", { value: share, configurable: true });
  Object.defineProperty(navigator, "canShare", { value: () => true, configurable: true });
  onTestFinished(() => {
    Reflect.deleteProperty(navigator, "share");
    Reflect.deleteProperty(navigator, "canShare");
  });
  return calls;
}

/**
 * Hides the browser's own Web Share API until the test finishes, so a browser that has one
 * (WebKit) takes the "not supported" path like Chromium and Firefox. Does nothing where the
 * browser has none.
 */
export function hideShare(): void {
  const saved = (["share", "canShare"] as const).map(
    (name) => [name, Object.getOwnPropertyDescriptor(Navigator.prototype, name)] as const,
  );
  for (const [name] of saved) Reflect.deleteProperty(Navigator.prototype, name);
  onTestFinished(() => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(Navigator.prototype, name, descriptor);
    }
  });
}
