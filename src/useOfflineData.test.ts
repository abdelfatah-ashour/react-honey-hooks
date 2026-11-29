import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { changeOnline, setOnline } from "./testing/pageState";
import { renderOnServer } from "./testing/renderOnServer";
import { useOfflineData } from "./useOfflineData";

interface Price {
  sku: string;
  cents: number;
}

/** Saves `data` under `key` as a copy fetched `ageMs` ago, as an earlier visit would have. */
function save(key: string, data: unknown, ageMs = 60_000) {
  localStorage.setItem(key, JSON.stringify({ data, updatedAt: Date.now() - ageMs }));
}

/** A fetcher whose calls stay pending until the test settles them. */
function controlledFetcher<T>() {
  const calls: { signal: AbortSignal; resolve: (data: T) => void; reject: (e: unknown) => void }[] =
    [];
  const fetcher = vi.fn(
    (signal: AbortSignal) =>
      new Promise<T>((resolve, reject) => {
        calls.push({ signal, resolve, reject });
        signal.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"));
        });
      }),
  );
  function nth(index: number) {
    const call = calls[index];
    if (!call) throw new Error(`fetcher was called ${String(calls.length)} times`);
    return call;
  }
  return { fetcher, calls, nth };
}

afterEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

describe("useOfflineData", () => {
  it("fetches when nothing is saved, shows the data, and keeps it for when offline", async () => {
    setOnline(true);
    const prices: Price[] = [{ sku: "tea", cents: 250 }];
    const fetcher = vi.fn(() => Promise.resolve(prices));
    const { result } = renderHook(() => useOfflineData("prices", fetcher));
    expect(result.current.status).toBe("fetching");
    expect(result.current.data).toBeUndefined();

    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
    expect(result.current.data).toEqual(prices);
    expect(result.current.updatedAt).toEqual(expect.any(Number));
    expect(result.current.isStale).toBe(false);

    setOnline(false);
    const offlineFetcher = vi.fn(() => Promise.resolve([]));
    const offline = renderHook(() => useOfflineData<Price[]>("prices", offlineFetcher));
    expect(offline.result.current.data).toEqual(prices);
    expect(offlineFetcher).not.toHaveBeenCalled();
  });

  it("shows the saved copy while offline, as stale, without fetching, and refetches on reconnect", async () => {
    setOnline(false);
    save("prices", [{ sku: "tea", cents: 250 }]);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { result } = renderHook(() => useOfflineData("prices", fetcher));

    expect(result.current.data).toEqual([{ sku: "tea", cents: 250 }]);
    expect(result.current.status).toBe("idle");
    expect(result.current.isStale).toBe(true);
    expect(fetcher).not.toHaveBeenCalled();

    changeOnline(true);
    expect(result.current.status).toBe("fetching");
    await act(async () => {
      nth(0).resolve([{ sku: "tea", cents: 275 }]);
      await Promise.resolve();
    });
    expect(result.current.status).toBe("success");
    expect(result.current.data).toEqual([{ sku: "tea", cents: 275 }]);
    expect(result.current.isStale).toBe(false);

    changeOnline(false);
    changeOnline(true);
    expect(result.current.status).toBe("fetching");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("keeps the saved copy when a fetch fails, reports the error, and fetches again on refresh", async () => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }]);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { result } = renderHook(() => useOfflineData("prices", fetcher));

    await act(async () => {
      nth(0).reject(new Error("Server error"));
      await Promise.resolve();
    });
    expect(result.current.status).toBe("error");
    expect(result.current.error).toEqual(new Error("Server error"));
    expect(result.current.data).toEqual([{ sku: "tea", cents: 250 }]);
    expect(result.current.isStale).toBe(true);

    act(() => {
      result.current.refresh();
    });
    expect(result.current.status).toBe("fetching");
    await act(async () => {
      nth(1).resolve([{ sku: "tea", cents: 300 }]);
      await Promise.resolve();
    });
    expect(result.current.status).toBe("success");
    expect(result.current.error).toBeUndefined();
    expect(result.current.data).toEqual([{ sku: "tea", cents: 300 }]);
  });

  it("aborts the fetch for the old key when the key changes, and ignores its late result", async () => {
    setOnline(true);
    save("prices:cafe", [{ sku: "latte", cents: 400 }]);
    const late: ((data: Price[]) => void)[] = [];
    // Like a server that answers anyway, after the request was abandoned.
    const fetcher = vi.fn<(signal: AbortSignal) => Promise<Price[]>>(
      () =>
        new Promise((resolve) => {
          late.push(resolve);
        }),
    );
    const { result, rerender } = renderHook(({ key }) => useOfflineData(key, fetcher), {
      initialProps: { key: "prices:shop" },
    });
    const firstSignal = fetcher.mock.calls[0]?.[0];

    rerender({ key: "prices:cafe" });
    expect(firstSignal?.aborted).toBe(true);
    expect(result.current.data).toEqual([{ sku: "latte", cents: 400 }]);
    expect(result.current.status).toBe("fetching");

    await act(async () => {
      late[0]?.([{ sku: "shop-item", cents: 1 }]);
      await Promise.resolve();
    });
    expect(result.current.status).toBe("fetching");
    expect(result.current.data).toEqual([{ sku: "latte", cents: 400 }]);
    const shop = renderHook(() =>
      useOfflineData("prices:shop", () => new Promise<never>(() => {})),
    );
    expect(shop.result.current.data).toBeUndefined();

    await act(async () => {
      late[1]?.([{ sku: "latte", cents: 420 }]);
      await Promise.resolve();
    });
    expect(result.current.status).toBe("success");
    expect(result.current.data).toEqual([{ sku: "latte", cents: 420 }]);
  });

  it("doesn't fetch on mount or reconnect while the saved copy is younger than maxAgeMs", () => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }], 30_000);
    const fetcher = vi.fn(() => new Promise<Price[]>(() => {}));
    const { result } = renderHook(() => useOfflineData("prices", fetcher, { maxAgeMs: 60_000 }));

    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.status).toBe("idle");
    expect(result.current.isStale).toBe(false);

    changeOnline(false);
    changeOnline(true);
    expect(fetcher).not.toHaveBeenCalled();

    act(() => {
      result.current.refresh();
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("fetching");
  });

  it("fetches on mount when the saved copy is older than maxAgeMs, and shows it as stale", () => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }], 90_000);
    const fetcher = vi.fn(() => new Promise<Price[]>(() => {}));
    const { result } = renderHook(() => useOfflineData("prices", fetcher, { maxAgeMs: 60_000 }));

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.isStale).toBe(true);
  });

  it.each([0, -1, Number.NaN])("with maxAgeMs %s, always fetches on mount", (maxAgeMs) => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }], 0);
    const fetcher = vi.fn(() => new Promise<Price[]>(() => {}));
    renderHook(() => useOfflineData("prices", fetcher, { maxAgeMs }));

    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("with maxAgeMs Infinity, fetches only when nothing is saved", () => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }], 365 * 24 * 60 * 60 * 1000);
    const fetcher = vi.fn(() => new Promise<Price[]>(() => {}));
    const { result } = renderHook(() => useOfflineData("prices", fetcher, { maxAgeMs: Infinity }));
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.isStale).toBe(false);

    renderHook(() => useOfflineData("other", fetcher, { maxAgeMs: Infinity }));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["text that is not JSON", "{not json"],
    ["JSON without a data field", '{"updatedAt":1}'],
    ["JSON without a time", '{"data":[]}'],
    ["JSON that is not an object", "[1,2]"],
  ])("treats %s as nothing saved", (_name, stored) => {
    setOnline(false);
    localStorage.setItem("prices", stored);

    const { result } = renderHook(() => useOfflineData("prices", vi.fn()));

    expect(result.current.data).toBeUndefined();
    expect(result.current.updatedAt).toBeNull();
    expect(result.current.isStale).toBe(false);
  });

  it("aborts the fetch in progress when it unmounts", () => {
    setOnline(true);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { unmount } = renderHook(() => useOfflineData("prices", fetcher));

    unmount();

    expect(nth(0).signal.aborted).toBe(true);
  });

  it("calls the latest fetcher after a re-render", () => {
    setOnline(false);
    const first = vi.fn(() => new Promise<Price[]>(() => {}));
    const second = vi.fn(() => new Promise<Price[]>(() => {}));
    const { rerender } = renderHook(({ fetcher }) => useOfflineData("prices", fetcher), {
      initialProps: { fetcher: first },
    });

    rerender({ fetcher: second });
    changeOnline(true);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("makes one fetch when the connection comes back, and doesn't abort it", () => {
    setOnline(false);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    renderHook(() => useOfflineData("prices", fetcher));

    changeOnline(true);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(nth(0).signal.aborted).toBe(false);
  });

  it("makes one fetch for the new key when the key changed while offline", () => {
    setOnline(false);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { rerender } = renderHook(({ key }) => useOfflineData(key, fetcher), {
      initialProps: { key: "prices" },
    });

    rerender({ key: "stock" });
    changeOnline(true);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(nth(0).signal.aborted).toBe(false);
  });

  it("doesn't fetch again for an online event that didn't follow an offline one", async () => {
    setOnline(true);
    const fetcher = vi.fn(() => Promise.resolve([{ sku: "tea", cents: 250 }]));
    const { result } = renderHook(() => useOfflineData("prices", fetcher));
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });

    changeOnline(true);

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.status).toBe("success");
  });

  it("keeps fetching on reconnect after another hook for the same key unmounts", async () => {
    setOnline(true);
    const fetcher = vi.fn(() => Promise.resolve([{ sku: "tea", cents: 250 }]));
    const other = renderHook(() => useOfflineData("prices", fetcher));
    const { result } = renderHook(() => useOfflineData("prices", fetcher));
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
    other.unmount();
    fetcher.mockClear();

    changeOnline(false);
    changeOnline(true);

    expect(fetcher).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
  });

  it("doesn't fetch a fresh copy on reconnect when refreshed while offline", () => {
    setOnline(false);
    save("prices", [{ sku: "tea", cents: 250 }], 30_000);
    const fetcher = vi.fn(() => new Promise<Price[]>(() => {}));
    const { result } = renderHook(() => useOfflineData("prices", fetcher, { maxAgeMs: 60_000 }));

    act(() => {
      result.current.refresh();
    });
    changeOnline(true);

    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.status).toBe("idle");
  });

  it("shows data fetched by another hook with the same key", async () => {
    setOnline(true);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { result } = renderHook(() => ({
      a: useOfflineData("prices", fetcher),
      b: useOfflineData("prices", () => new Promise<Price[]>(() => {}), { maxAgeMs: 60_000 }),
    }));

    await act(async () => {
      nth(0).resolve([{ sku: "tea", cents: 250 }]);
      await Promise.resolve();
    });

    expect(result.current.b.data).toEqual([{ sku: "tea", cents: 250 }]);
    expect(result.current.b.isStale).toBe(false);
  });

  it("waits for the connection when refreshed while offline", async () => {
    setOnline(false);
    const fetcher = vi.fn(() => Promise.resolve([{ sku: "tea", cents: 250 }]));
    const { result } = renderHook(() => useOfflineData("prices", fetcher));

    act(() => {
      result.current.refresh();
    });
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.status).toBe("idle");

    changeOnline(true);
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("renders on the server without data, as fetching", () => {
    function Probe() {
      const prices = useOfflineData("prices", vi.fn());
      return `${prices.status}:${String(prices.data)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("fetching:undefined");
  });

  it("aborts the fetch when the connection drops, without reporting an error", async () => {
    setOnline(true);
    save("prices", [{ sku: "tea", cents: 250 }]);
    const { fetcher, nth } = controlledFetcher<Price[]>();
    const { result } = renderHook(() => useOfflineData("prices", fetcher));

    changeOnline(false);
    await act(async () => {
      await Promise.resolve();
    });

    expect(nth(0).signal.aborted).toBe(true);
    expect(result.current.status).toBe("idle");
    expect(result.current.error).toBeUndefined();
    expect(result.current.isStale).toBe(true);
  });

  it("reports a fetcher that throws instead of rejecting as an error", async () => {
    setOnline(true);
    const { result } = renderHook(() =>
      useOfflineData<Price[]>("prices", () => {
        throw new Error("Bad URL");
      }),
    );

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });
    expect(result.current.error).toEqual(new Error("Bad URL"));
  });
});
