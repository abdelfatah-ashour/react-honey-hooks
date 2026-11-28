import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { installServiceWorker } from "./testing/installServiceWorker";
import { renderOnServer } from "./testing/renderOnServer";
import { useServiceWorker } from "./useServiceWorker";

/** Lets the hook read the registration, which it does asynchronously. */
async function settle() {
  await act(async () => {
    await Promise.resolve();
  });
}

describe("useServiceWorker", () => {
  it("is ready to work offline when a worker already controls the page", async () => {
    installServiceWorker({ active: true });

    const { result } = renderHook(() => useServiceWorker());
    await settle();

    expect(result.current).toMatchObject({
      supported: true,
      offlineReady: true,
      updateAvailable: false,
    });
  });

  it("becomes ready to work offline when the first worker installs while it is mounted", async () => {
    const browser = installServiceWorker();
    const { result } = renderHook(() => useServiceWorker());
    await settle();
    expect(result.current.offlineReady).toBe(false);

    await browser.installFirst();

    expect(result.current).toMatchObject({ offlineReady: true, updateAvailable: false });
  });

  it("reports an update when a new version is already waiting as it mounts", async () => {
    installServiceWorker({ active: true, waiting: true });

    const { result } = renderHook(() => useServiceWorker());
    await settle();

    expect(result.current).toMatchObject({ offlineReady: true, updateAvailable: true });
  });

  it("reports an update when a new version installs while it is mounted", async () => {
    const browser = installServiceWorker({ active: true });
    const { result } = renderHook(() => useServiceWorker());
    await settle();
    expect(result.current.updateAvailable).toBe(false);

    await browser.installUpdate();

    expect(result.current).toMatchObject({ offlineReady: true, updateAvailable: true });
  });

  it("tells the waiting worker to take over on update, then calls onUpdate once it has", async () => {
    const browser = installServiceWorker({ active: true, waiting: true });
    const waiting = browser.registration.waiting;
    const onUpdate = vi.fn();
    const { result } = renderHook(() => useServiceWorker({ onUpdate }));
    await settle();

    act(() => {
      result.current.update();
    });
    expect(waiting?.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" });
    expect(onUpdate).not.toHaveBeenCalled();

    await browser.activateWaiting();
    expect(onUpdate).toHaveBeenCalledTimes(1);

    await act(async () => {
      browser.container.dispatchEvent(new Event("controllerchange"));
      await Promise.resolve();
    });
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it("doesn't call onUpdate when the first worker claims the page", async () => {
    const browser = installServiceWorker();
    const onUpdate = vi.fn();
    renderHook(() => useServiceWorker({ onUpdate }));

    await browser.installFirst({ claim: true });

    expect(onUpdate).not.toHaveBeenCalled();
  });

  it("no longer reports the update once the new version has taken over", async () => {
    const browser = installServiceWorker({ active: true, waiting: true });
    const { result } = renderHook(() => useServiceWorker({ onUpdate: vi.fn() }));
    await settle();

    act(() => {
      result.current.update();
    });
    await browser.activateWaiting();

    expect(result.current).toMatchObject({ offlineReady: true, updateAvailable: false });
  });

  it("reports unsupported, and does nothing on update, where there are no service workers", async () => {
    const { result } = renderHook(() => useServiceWorker());
    await settle();

    expect(result.current).toMatchObject({
      supported: false,
      offlineReady: false,
      updateAvailable: false,
    });
    expect(() => {
      result.current.update();
    }).not.toThrow();
  });

  it("is neither ready nor updatable while the page has no service worker", async () => {
    installServiceWorker();
    const { result } = renderHook(() => useServiceWorker());
    await settle();

    expect(result.current).toMatchObject({
      supported: true,
      offlineReady: false,
      updateAvailable: false,
    });
    expect(() => {
      result.current.update();
    }).not.toThrow();
  });

  it("ignores a worker that becomes ready after it unmounts", async () => {
    const browser = installServiceWorker();
    const consoleError = vi.spyOn(console, "error");
    const { unmount } = renderHook(() => useServiceWorker());

    unmount();
    await browser.installFirst();
    await browser.installUpdate();

    expect(consoleError).not.toHaveBeenCalled();
  });

  it("stops listening for updates and takeovers when it unmounts", async () => {
    const browser = installServiceWorker({ active: true, waiting: true });
    const onUpdate = vi.fn();
    const { result, unmount } = renderHook(() => useServiceWorker({ onUpdate }));
    await settle();
    act(() => {
      result.current.update();
    });
    const removeFromRegistration = vi.spyOn(browser.registration, "removeEventListener");

    unmount();
    await browser.activateWaiting();

    expect(onUpdate).not.toHaveBeenCalled();
    expect(removeFromRegistration).toHaveBeenCalledWith("updatefound", expect.any(Function));
  });

  it("calls the latest onUpdate", async () => {
    const browser = installServiceWorker({ active: true, waiting: true });
    const first = vi.fn();
    const second = vi.fn();
    const { result, rerender } = renderHook(({ onUpdate }) => useServiceWorker({ onUpdate }), {
      initialProps: { onUpdate: first },
    });
    await settle();
    act(() => {
      result.current.update();
    });

    rerender({ onUpdate: second });
    await browser.activateWaiting();

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("asks the waiting worker once when update is called twice", async () => {
    const browser = installServiceWorker({ active: true, waiting: true });
    const waiting = browser.registration.waiting;
    const { result } = renderHook(() => useServiceWorker({ onUpdate: vi.fn() }));
    await settle();

    act(() => {
      result.current.update();
      result.current.update();
    });

    expect(waiting?.postMessage).toHaveBeenCalledTimes(1);
  });

  it("renders on the server as supported, but not yet ready or updatable", () => {
    function Probe() {
      const { supported, offlineReady, updateAvailable } = useServiceWorker();
      return [supported, offlineReady, updateAvailable].map(String).join(":");
    }

    expect(renderOnServer(createElement(Probe))).toBe("true:false:false");
  });
});
