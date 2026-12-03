import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { useRingBuffer } from "./useRingBuffer";

describe("useRingBuffer", () => {
  it("keeps only the newest items up to its capacity, dropping the oldest first", () => {
    const { result } = renderHook(() => useRingBuffer<number>(3));

    act(() => {
      result.current.push(1, 2);
    });
    expect(result.current).toMatchObject({ items: [1, 2], size: 2, isFull: false });

    act(() => {
      result.current.push(3);
      result.current.push(4, 5);
    });
    expect(result.current).toMatchObject({ items: [3, 4, 5], size: 3, isFull: true });
  });

  it.each([0, -1, Number.NaN, Number.NEGATIVE_INFINITY])(
    "keeps nothing with a capacity of %s",
    (capacity) => {
      const { result } = renderHook(() => useRingBuffer(capacity, [1]));
      expect(result.current.items).toEqual([]);

      act(() => {
        result.current.push(2, 3);
      });
      expect(result.current).toMatchObject({ items: [], size: 0, isFull: true });
    },
  );

  it("rounds a fractional capacity down, and keeps everything with an infinite one", () => {
    const fraction = renderHook(() => useRingBuffer(2.9, [1, 2, 3]));
    expect(fraction.result.current.items).toEqual([2, 3]);

    const infinite = renderHook(() => useRingBuffer(Number.POSITIVE_INFINITY, [1, 2]));
    act(() => {
      infinite.result.current.push(3, 4, 5);
    });
    expect(infinite.result.current).toMatchObject({ items: [1, 2, 3, 4, 5], isFull: false });
  });

  it("drops the oldest items when the capacity shrinks, and doesn't bring them back when it grows", () => {
    const { result, rerender } = renderHook(
      ({ capacity }) => useRingBuffer(capacity, [1, 2, 3, 4]),
      {
        initialProps: { capacity: 4 },
      },
    );

    rerender({ capacity: 2 });
    expect(result.current).toMatchObject({ items: [3, 4], isFull: true });

    rerender({ capacity: 5 });
    expect(result.current).toMatchObject({ items: [3, 4], isFull: false });

    act(() => {
      result.current.push(5, 6, 7, 8);
    });
    expect(result.current.items).toEqual([4, 5, 6, 7, 8]);
  });

  it("keeps the same items, without re-rendering, when an action changes nothing", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useRingBuffer(3, [1]);
    });
    const before = result.current.items;
    const rendersBefore = renders;

    act(() => {
      result.current.push();
    });
    expect(result.current.items).toBe(before);

    act(() => {
      result.current.clear();
    });
    const empty = result.current.items;
    act(() => {
      result.current.clear();
    });
    expect(result.current.items).toBe(empty);
    expect(renders).toBe(rendersBefore + 1);
  });

  it("resets to the first render's items, kept to the current capacity, with stable functions", () => {
    const { result, rerender } = renderHook(
      ({ capacity, initial }) => useRingBuffer(capacity, initial),
      { initialProps: { capacity: 3, initial: [1, 2, 3] } },
    );
    const { push, clear, reset } = result.current;

    rerender({ capacity: 2, initial: [9] });
    act(() => {
      result.current.push(4);
    });
    expect(result.current.items).toEqual([3, 4]);

    act(() => {
      result.current.reset();
    });
    expect(result.current.items).toEqual([2, 3]);
    expect(result.current).toMatchObject({ push, clear, reset });
  });

  it("renders on the server, where window and document don't exist, with the initial items", () => {
    function Probe() {
      const { items, isFull } = useRingBuffer(2, ["a", "b", "c"]);
      return `${items.join(",")} full=${String(isFull)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("b,c full=true");
  });
});
