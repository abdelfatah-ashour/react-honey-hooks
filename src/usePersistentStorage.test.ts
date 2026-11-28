import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { installStorageManager } from "./testing/installStorageManager";
import { renderOnServer } from "./testing/renderOnServer";
import { usePersistentStorage } from "./usePersistentStorage";

const MB = 1024 * 1024;

describe("usePersistentStorage", () => {
  it("reads whether storage is persistent and how much is used once mounted", async () => {
    installStorageManager({ persisted: false, usage: 3 * MB, quota: 100 * MB });

    const { result } = renderHook(() => usePersistentStorage());
    expect(result.current).toMatchObject({ persisted: null, usage: null, quota: null });

    await waitFor(() => {
      expect(result.current).toMatchObject({ persisted: false, usage: 3 * MB, quota: 100 * MB });
    });
    expect(result.current.supported).toBe(true);
  });

  it("asks for persistent storage on request, and resolves and reports that it was granted", async () => {
    installStorageManager({ persisted: false, grant: true });
    const { result } = renderHook(() => usePersistentStorage());
    await waitFor(() => {
      expect(result.current.persisted).toBe(false);
    });

    let granted: boolean | undefined;
    await act(async () => {
      granted = await result.current.request();
    });

    expect(granted).toBe(true);
    expect(result.current.persisted).toBe(true);
  });

  it("resolves false and stays not persisted when the browser refuses", async () => {
    installStorageManager({ persisted: false, grant: false });
    const { result } = renderHook(() => usePersistentStorage());

    let granted: boolean | undefined;
    await act(async () => {
      granted = await result.current.request();
    });

    expect(granted).toBe(false);
    expect(result.current.persisted).toBe(false);
  });

  it("resolves false and keeps the last answer when the request rejects", async () => {
    const { storage } = installStorageManager({ persisted: false });
    storage.persist.mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
    const { result } = renderHook(() => usePersistentStorage());
    await waitFor(() => {
      expect(result.current.persisted).toBe(false);
    });

    let granted: boolean | undefined;
    await act(async () => {
      granted = await result.current.request();
    });

    expect(granted).toBe(false);
    expect(result.current.persisted).toBe(false);
  });

  it("stays unknown, without throwing, when the browser fails to answer on mount", async () => {
    const { storage } = installStorageManager();
    storage.persisted.mockRejectedValueOnce(new Error("Storage is blocked"));
    storage.estimate.mockRejectedValueOnce(new Error("Storage is blocked"));

    const { result } = renderHook(() => usePersistentStorage());
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toMatchObject({ persisted: null, usage: null, quota: null });
  });

  it("still reports what the browser answered when only one of its answers fails", async () => {
    const { storage } = installStorageManager({ persisted: true });
    storage.estimate.mockRejectedValueOnce(new Error("Estimate unavailable"));

    const { result } = renderHook(() => usePersistentStorage());

    await waitFor(() => {
      expect(result.current.persisted).toBe(true);
    });
    expect(result.current.usage).toBeNull();
  });

  it("reports unsupported and resolves request to false where there is no Storage API", async () => {
    const { result } = renderHook(() => usePersistentStorage());

    expect(result.current).toMatchObject({ supported: false, persisted: null });
    await expect(result.current.request()).resolves.toBe(false);
  });

  it("reports unsupported where the browser can estimate but not persist", async () => {
    Object.defineProperty(navigator, "storage", {
      value: { estimate: () => Promise.resolve({ usage: 1, quota: 2 }) },
      configurable: true,
    });
    onTestFinished(() => {
      Reflect.deleteProperty(navigator, "storage");
    });

    const { result } = renderHook(() => usePersistentStorage());
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.supported).toBe(false);
    await expect(result.current.request()).resolves.toBe(false);
  });

  it("leaves usage unknown when the estimate doesn't include it", async () => {
    const { storage } = installStorageManager({ persisted: false });
    storage.estimate.mockResolvedValueOnce({});

    const { result } = renderHook(() => usePersistentStorage());

    await waitFor(() => {
      expect(result.current.persisted).toBe(false);
    });
    expect(result.current).toMatchObject({ usage: null, quota: null });
  });

  it("unmounts before the browser answers without errors", async () => {
    installStorageManager({ persisted: true });
    const consoleError = vi.spyOn(console, "error");
    const { unmount } = renderHook(() => usePersistentStorage());

    unmount();
    await act(async () => {
      await Promise.resolve();
    });

    expect(consoleError).not.toHaveBeenCalled();
  });

  it("renders on the server as unknown", () => {
    function Probe() {
      const { persisted, usage } = usePersistentStorage();
      return `${String(persisted)}:${String(usage)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("null:null");
  });
});
