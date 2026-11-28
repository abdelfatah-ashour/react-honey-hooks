import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { changeOnline, setOnline } from "./testing/pageState";
import { renderOnServer } from "./testing/renderOnServer";
import { useOfflineQueue } from "./useOfflineQueue";

interface Sale {
  sku: string;
  quantity: number;
}

interface SendCall {
  payload: Sale;
  signal: AbortSignal;
  resolve: () => void;
  reject: (error: unknown) => void;
}

/**
 * A `send` whose calls stay pending until the test settles them, one by one. Like `fetch`, a
 * call rejects when its signal aborts, unless `ignoreAbort` is set.
 */
function controlledSend({ ignoreAbort = false } = {}) {
  const calls: SendCall[] = [];
  const send = vi.fn(
    (payload: Sale, { signal }: { signal: AbortSignal }) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ payload, signal, resolve, reject });
        if (!ignoreAbort) {
          signal.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }
      }),
  );
  return { send, calls };
}

/** The send call at `index`, failing the test if it hasn't happened. */
function nth(calls: readonly SendCall[], index: number): SendCall {
  const call = calls[index];
  if (!call)
    throw new Error(`send was called ${String(calls.length)} times, not ${String(index + 1)}`);
  return call;
}

/** Resolves the send call at `index` and lets the queue react. */
async function resolveNth(calls: readonly SendCall[], index: number) {
  await act(async () => {
    nth(calls, index).resolve();
    await Promise.resolve();
  });
}

/** Lets pending promises and timers up to `ms` from now run, under fake timers. */
async function advance(ms = 0) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

afterEach(() => {
  localStorage.clear();
  vi.useRealTimers();
});

describe("useOfflineQueue", () => {
  it("sends an item enqueued while online, then removes it from the queue", async () => {
    setOnline(true);
    const send = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));

    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 2 });
    });

    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith(
      { sku: "tea", quantity: 2 },
      expect.objectContaining({ signal: expect.any(AbortSignal) as AbortSignal }),
    );
  });

  it("holds items enqueued while offline, then sends them oldest first, one at a time", async () => {
    setOnline(false);
    const { send, calls } = controlledSend();
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));

    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
      result.current.enqueue({ sku: "cake", quantity: 2 });
    });
    expect(result.current.status).toBe("paused");
    expect(result.current.items.map((item) => item.payload.sku)).toEqual(["tea", "cake"]);
    expect(send).not.toHaveBeenCalled();

    changeOnline(true);
    await waitFor(() => {
      expect(result.current.status).toBe("sending");
    });
    expect(calls.map((call) => call.payload.sku)).toEqual(["tea"]);

    await resolveNth(calls, 0);
    await waitFor(() => {
      expect(calls.map((call) => call.payload.sku)).toEqual(["tea", "cake"]);
    });
    expect(result.current.items.map((item) => item.payload.sku)).toEqual(["cake"]);

    await resolveNth(calls, 1);
    await waitFor(() => {
      expect(result.current.status).toBe("idle");
    });
    expect(result.current.items).toEqual([]);
  });

  it("keeps queued items across a reload and sends them once back online", async () => {
    setOnline(false);
    const first = renderHook(() => useOfflineQueue<Sale>("sales", vi.fn()));
    act(() => {
      first.result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    first.unmount();

    setOnline(true);
    const send = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));

    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({ sku: "tea", quantity: 1 }, expect.anything());
  });

  it("sends each item once when two hooks in the page share a key", async () => {
    setOnline(false);
    const send = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => ({
      a: useOfflineQueue<Sale>("sales", send),
      b: useOfflineQueue<Sale>("sales", send),
    }));

    act(() => {
      result.current.a.enqueue({ sku: "tea", quantity: 1 });
    });
    expect(result.current.b.items.map((item) => item.payload.sku)).toEqual(["tea"]);

    changeOnline(true);
    await waitFor(() => {
      expect(result.current.b.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("keeps a failed item at the front, holds the rest, and retries it after a delay", async () => {
    vi.useFakeTimers();
    setOnline(true);
    const send = vi
      .fn<(payload: Sale) => Promise<void>>()
      .mockRejectedValueOnce(new Error("Server error"))
      .mockResolvedValue(undefined);
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));

    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
      result.current.enqueue({ sku: "cake", quantity: 2 });
    });
    await advance();

    expect(send).toHaveBeenCalledTimes(1);
    expect(result.current.error).toEqual(new Error("Server error"));
    expect(result.current.status).toBe("paused");
    expect(result.current.items.map((item) => item.payload.sku)).toEqual(["tea", "cake"]);

    await advance(999);
    expect(send).toHaveBeenCalledTimes(1);

    await advance(1);
    expect(send.mock.calls.map(([payload]) => payload.sku)).toEqual(["tea", "tea", "cake"]);
    expect(result.current.items).toEqual([]);
    expect(result.current.error).toBeUndefined();
    expect(result.current.status).toBe("idle");
  });

  it("drops an item when shouldDiscard says its failure is permanent, and sends the next", async () => {
    setOnline(true);
    const rejected = new Error("Unprocessable");
    const send = vi.fn((payload: Sale) =>
      payload.sku === "bad" ? Promise.reject(rejected) : Promise.resolve(),
    );
    const shouldDiscard = vi.fn((error: Error) => error.message === "Unprocessable");
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send, { shouldDiscard }));

    act(() => {
      result.current.enqueue({ sku: "bad", quantity: 1 });
      result.current.enqueue({ sku: "cake", quantity: 2 });
    });

    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send.mock.calls.map(([payload]) => payload.sku)).toEqual(["bad", "cake"]);
    expect(shouldDiscard).toHaveBeenCalledWith(
      rejected,
      expect.objectContaining({ payload: { sku: "bad", quantity: 1 } }),
    );
    expect(result.current.status).toBe("idle");
  });

  it("retries straight away on flush, without waiting out the retry delay", async () => {
    vi.useFakeTimers();
    setOnline(true);
    const send = vi
      .fn<(payload: Sale) => Promise<void>>()
      .mockRejectedValueOnce(new Error("Server error"))
      .mockResolvedValue(undefined);
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await advance();
    expect(result.current.status).toBe("paused");

    act(() => {
      result.current.flush();
    });
    await advance();

    expect(send).toHaveBeenCalledTimes(2);
    expect(result.current.items).toEqual([]);
  });

  it("removes a waiting item by its id, so it is never sent", async () => {
    setOnline(false);
    const send = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    let teaId = "";
    act(() => {
      teaId = result.current.enqueue({ sku: "tea", quantity: 1 });
      result.current.enqueue({ sku: "cake", quantity: 2 });
    });

    act(() => {
      result.current.remove(teaId);
    });
    expect(result.current.items.map((item) => item.payload.sku)).toEqual(["cake"]);

    changeOnline(true);
    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({ sku: "cake", quantity: 2 }, expect.anything());
  });

  it.each([
    ["text that is not JSON", "{not json"],
    ["JSON that is not a list", '{"id":"x"}'],
    ["a list with entries that are not queue items", '[1,"two",null,{"payload":3}]'],
  ])("treats %s in storage as an empty queue", (_name, stored) => {
    setOnline(false);
    localStorage.setItem("sales", stored);

    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", vi.fn()));

    expect(result.current.items).toEqual([]);
    expect(result.current.status).toBe("idle");
  });

  it("enqueues after corrupt storage, replacing it with a valid queue", () => {
    setOnline(false);
    localStorage.setItem("sales", "{not json");
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", vi.fn()));

    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });

    expect(result.current.items.map((item) => item.payload.sku)).toEqual(["tea"]);
  });

  it("uses the latest send after a re-render", async () => {
    setOnline(false);
    const first = vi.fn(() => Promise.resolve());
    const second = vi.fn(() => Promise.resolve());
    const { result, rerender } = renderHook(({ send }) => useOfflineQueue<Sale>("sales", send), {
      initialProps: { send: first },
    });
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });

    rerender({ send: second });
    changeOnline(true);

    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("switches to the other queue when the key changes, and sends its items", async () => {
    setOnline(false);
    const send = vi.fn(() => Promise.resolve());
    const { result, rerender } = renderHook(({ key }) => useOfflineQueue<Sale>(key, send), {
      initialProps: { key: "shop-a" },
    });
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });

    rerender({ key: "shop-b" });
    expect(result.current.items).toEqual([]);
    act(() => {
      result.current.enqueue({ sku: "cake", quantity: 1 });
    });
    changeOnline(true);

    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({ sku: "cake", quantity: 1 }, expect.anything());

    rerender({ key: "shop-a" });
    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("renders on the server as an empty, idle queue", () => {
    function Probe() {
      const queue = useOfflineQueue<Sale>("sales", vi.fn());
      return `${queue.status}:${String(queue.items.length)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("idle:0");
  });

  it("aborts the send in progress when it unmounts, and keeps the item for next time", async () => {
    setOnline(true);
    const { send, calls } = controlledSend();
    const { result, unmount } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });

    unmount();
    expect(nth(calls, 0).signal.aborted).toBe(true);

    const resend = vi.fn(() => Promise.resolve());
    const remounted = renderHook(() => useOfflineQueue<Sale>("sales", resend));
    await waitFor(() => {
      expect(remounted.result.current.items).toEqual([]);
    });
    expect(resend).toHaveBeenCalledWith({ sku: "tea", quantity: 1 }, expect.anything());
  });

  it("sends nothing more after unmounting, even when the send in progress resolves anyway", async () => {
    setOnline(true);
    const { send, calls } = controlledSend({ ignoreAbort: true });
    const { result, unmount } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
      result.current.enqueue({ sku: "cake", quantity: 1 });
    });
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });

    unmount();
    await resolveNth(calls, 0);

    expect(send).toHaveBeenCalledTimes(1);
    const remounted = renderHook(() => useOfflineQueue<Sale>("sales", vi.fn()));
    expect(remounted.result.current.items.map((item) => item.payload.sku)).toEqual(["cake"]);
  });

  it("aborts the send in progress when the connection drops, and sends it again on reconnect", async () => {
    setOnline(true);
    const { send, calls } = controlledSend();
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });

    changeOnline(false);
    expect(nth(calls, 0).signal.aborted).toBe(true);
    await waitFor(() => {
      expect(result.current.status).toBe("paused");
    });
    expect(result.current.error).toBeUndefined();
    expect(result.current.items).toHaveLength(1);

    changeOnline(true);
    await waitFor(() => {
      expect(calls).toHaveLength(2);
    });
    await resolveNth(calls, 1);
    await waitFor(() => {
      expect(result.current.status).toBe("idle");
    });
    expect(result.current.items).toEqual([]);
  });

  it("keeps sending through the other hook when the one sending unmounts", async () => {
    setOnline(true);
    const a = controlledSend();
    const b = controlledSend();
    const first = renderHook(() => useOfflineQueue<Sale>("sales", a.send));
    const second = renderHook(() => useOfflineQueue<Sale>("sales", b.send));
    act(() => {
      first.result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await waitFor(() => {
      expect(a.calls.length + b.calls.length).toBe(1);
    });
    const [sending, other] = a.calls.length === 1 ? [first, b] : [second, a];
    const kept = sending === first ? second : first;

    sending.unmount();

    await waitFor(() => {
      expect(other.calls).toHaveLength(1);
    });
    await resolveNth(other.calls, 0);
    await waitFor(() => {
      expect(kept.result.current.items).toEqual([]);
    });
  });

  it("sends an item enqueued while another is being sent, after it", async () => {
    setOnline(true);
    const { send, calls } = controlledSend();
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });

    act(() => {
      result.current.enqueue({ sku: "cake", quantity: 1 });
    });
    await resolveNth(calls, 0);
    await waitFor(() => {
      expect(calls.map((call) => call.payload.sku)).toEqual(["tea", "cake"]);
    });
  });

  it("shows and sends items another tab added to the queue", async () => {
    setOnline(false);
    const send = vi.fn(() => Promise.resolve());
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    const fromOtherTab = JSON.stringify([
      { id: "other-1", payload: { sku: "tea", quantity: 3 }, addedAt: 1 },
    ]);

    act(() => {
      localStorage.setItem("sales", fromOtherTab);
      window.dispatchEvent(new StorageEvent("storage", { key: "sales", newValue: fromOtherTab }));
    });
    expect(result.current.items.map((item) => item.id)).toEqual(["other-1"]);

    changeOnline(true);
    await waitFor(() => {
      expect(result.current.items).toEqual([]);
    });
    expect(send).toHaveBeenCalledWith(
      { sku: "tea", quantity: 3 },
      expect.objectContaining({ id: "other-1" }),
    );
  });

  it("doubles the wait after each failure in a row, up to maxDelayMs", async () => {
    vi.useFakeTimers();
    setOnline(true);
    const send = vi.fn(() => Promise.reject(new Error("Server error")));
    const { result } = renderHook(() =>
      useOfflineQueue<Sale>("sales", send, { retry: { delayMs: 1000, maxDelayMs: 3000 } }),
    );
    act(() => {
      result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await advance();
    expect(send).toHaveBeenCalledTimes(1);

    await advance(1000);
    expect(send).toHaveBeenCalledTimes(2);
    await advance(1999);
    expect(send).toHaveBeenCalledTimes(2);
    await advance(1);
    expect(send).toHaveBeenCalledTimes(3);
    await advance(2999);
    expect(send).toHaveBeenCalledTimes(3);
    await advance(1);
    expect(send).toHaveBeenCalledTimes(4);
  });

  it.each([0, -1, Number.NaN, Infinity])(
    "with a retry delay of %s, retries only on reconnect, not on a timer",
    async (delayMs) => {
      vi.useFakeTimers();
      setOnline(true);
      const send = vi
        .fn<(payload: Sale) => Promise<void>>()
        .mockRejectedValueOnce(new Error("Server error"))
        .mockResolvedValue(undefined);
      const { result } = renderHook(() =>
        useOfflineQueue<Sale>("sales", send, { retry: { delayMs } }),
      );
      act(() => {
        result.current.enqueue({ sku: "tea", quantity: 1 });
      });
      await advance();

      await advance(60 * 60 * 1000);
      expect(send).toHaveBeenCalledTimes(1);

      changeOnline(false);
      changeOnline(true);
      await advance();
      expect(send).toHaveBeenCalledTimes(2);
      expect(result.current.items).toEqual([]);
    },
  );

  it.each([Number.NaN, 0, -5, Infinity])(
    "caps the wait at the default 60 seconds when maxDelayMs is %s",
    async (maxDelayMs) => {
      vi.useFakeTimers();
      setOnline(true);
      const send = vi.fn(() => Promise.reject(new Error("Server error")));
      const { result } = renderHook(() =>
        useOfflineQueue<Sale>("sales", send, { retry: { delayMs: 40_000, maxDelayMs } }),
      );
      act(() => {
        result.current.enqueue({ sku: "tea", quantity: 1 });
      });
      await advance();
      await advance(40_000);
      expect(send).toHaveBeenCalledTimes(2);

      await advance(59_999);
      expect(send).toHaveBeenCalledTimes(2);
      await advance(1);
      expect(send).toHaveBeenCalledTimes(3);
    },
  );

  it("aborts the send in progress when its item, the last one, is removed", async () => {
    setOnline(true);
    const { send, calls } = controlledSend();
    const { result } = renderHook(() => useOfflineQueue<Sale>("sales", send));
    let id = "";
    act(() => {
      id = result.current.enqueue({ sku: "tea", quantity: 1 });
    });
    await waitFor(() => {
      expect(calls).toHaveLength(1);
    });

    act(() => {
      result.current.remove(id);
    });

    expect(nth(calls, 0).signal.aborted).toBe(true);
    await waitFor(() => {
      expect(result.current.status).toBe("idle");
    });
    expect(result.current.error).toBeUndefined();
  });
});
