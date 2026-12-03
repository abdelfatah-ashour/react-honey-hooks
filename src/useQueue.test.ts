import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { useQueue } from "./useQueue";

describe("useQueue", () => {
  it("dequeues items in the order they were enqueued, returning each one", () => {
    const { result } = renderHook(() => useQueue<string>());

    act(() => {
      result.current.enqueue("a");
      result.current.enqueue("b", "c");
    });
    expect(result.current.items).toEqual(["a", "b", "c"]);

    let removed: string | undefined;
    act(() => {
      removed = result.current.dequeue();
    });
    expect(removed).toBe("a");
    expect(result.current.items).toEqual(["b", "c"]);
  });

  it("returns successive items from several dequeues in one event, and undefined once empty", () => {
    const { result } = renderHook(() => useQueue(["a", "b"]));

    const removed: (string | undefined)[] = [];
    act(() => {
      removed.push(result.current.dequeue(), result.current.dequeue(), result.current.dequeue());
    });
    expect(removed).toEqual(["a", "b", undefined]);
    expect(result.current.items).toEqual([]);
  });

  it("keeps the same items, without re-rendering, when an action changes nothing", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useQueue<number>();
    });
    const empty = result.current.items;
    const rendersBefore = renders;

    act(() => {
      result.current.dequeue();
      result.current.enqueue();
      result.current.clear();
    });
    expect(result.current.items).toBe(empty);
    expect(renders).toBe(rendersBefore);
  });

  it("reports its size and the items at the front and back", () => {
    const { result } = renderHook(() => useQueue<number | undefined>());
    expect(result.current).toMatchObject({ size: 0, first: undefined, last: undefined });

    act(() => {
      result.current.enqueue(1, 2, 3);
    });
    expect(result.current).toMatchObject({ size: 3, first: 1, last: 3 });

    // `undefined` is an item like any other: it counts and can be dequeued.
    act(() => {
      result.current.clear();
      result.current.enqueue(undefined);
    });
    expect(result.current.size).toBe(1);
    act(() => {
      result.current.dequeue();
    });
    expect(result.current.size).toBe(0);
  });

  it("resets to the first render's items, even from a one-shot iterator or given new ones", () => {
    function* letters() {
      yield "a";
      yield "b";
    }
    const { result, rerender } = renderHook(({ initial }) => useQueue(initial), {
      initialProps: { initial: letters() as Iterable<string> },
    });
    const { enqueue, dequeue, clear, reset } = result.current;

    rerender({ initial: ["z"] });
    act(() => {
      result.current.dequeue();
      result.current.enqueue("c");
    });
    expect(result.current.items).toEqual(["b", "c"]);

    act(() => {
      result.current.reset();
    });
    expect(result.current.items).toEqual(["a", "b"]);
    expect(result.current).toMatchObject({ enqueue, dequeue, clear, reset });
  });

  it("never changes items in place, so an earlier array keeps its items", () => {
    const initial = ["a"];
    const { result } = renderHook(() => useQueue(initial));
    const before = result.current.items;

    act(() => {
      result.current.enqueue("b");
    });
    act(() => {
      result.current.reset();
      result.current.enqueue("c");
    });
    expect(before).toEqual(["a"]);
    expect(initial).toEqual(["a"]);
    expect(result.current.items).toEqual(["a", "c"]);
  });

  it("renders on the server, where window and document don't exist, with the initial items", () => {
    function Probe() {
      const { items, first } = useQueue(["a", "b"]);
      return `${items.join(",")} first=${String(first)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("a,b first=a");
  });
});
