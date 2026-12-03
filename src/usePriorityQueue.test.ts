import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { usePriorityQueue } from "./usePriorityQueue";

const byNumber = (a: number, b: number) => a - b;

describe("usePriorityQueue", () => {
  it("pops the item that sorts first, returning each one even in one event", () => {
    const { result } = renderHook(() => usePriorityQueue(byNumber));

    act(() => {
      result.current.push(5, 1, 3);
    });
    expect(result.current).toMatchObject({ items: [1, 3, 5], size: 3, peek: 1 });

    const popped: (number | undefined)[] = [];
    act(() => {
      popped.push(result.current.pop(), result.current.pop());
    });
    expect(popped).toEqual([1, 3]);
    expect(result.current.items).toEqual([5]);
  });

  it("gives items that compare equal in the order they were pushed", () => {
    interface Job {
      name: string;
      priority: number;
    }
    const { result } = renderHook(() =>
      usePriorityQueue((a: Job, b: Job) => a.priority - b.priority),
    );

    act(() => {
      result.current.push({ name: "b", priority: 2 }, { name: "a", priority: 1 });
      result.current.push({ name: "c", priority: 2 }, { name: "d", priority: 1 });
    });
    expect(result.current.items.map((job) => job.name)).toEqual(["a", "d", "b", "c"]);

    const popped: (string | undefined)[] = [];
    act(() => {
      while (result.current.size > popped.length) popped.push(result.current.pop()?.name);
    });
    expect(popped).toEqual(["a", "d", "b", "c"]);
  });

  it("orders by the latest compare, both in items and in what pop returns", () => {
    const { result, rerender } = renderHook(({ compare }) => usePriorityQueue(compare, [2, 3, 1]), {
      initialProps: { compare: byNumber },
    });
    expect(result.current.items).toEqual([1, 2, 3]);

    rerender({ compare: (a: number, b: number) => b - a });
    expect(result.current).toMatchObject({ items: [3, 2, 1], peek: 3 });

    let popped: number | undefined;
    act(() => {
      popped = result.current.pop();
    });
    expect(popped).toBe(3);
  });

  it("returns undefined from an empty queue and keeps the same items, without re-rendering", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return usePriorityQueue(byNumber);
    });
    const empty = result.current.items;
    const rendersBefore = renders;

    let popped: number | undefined = 0;
    act(() => {
      popped = result.current.pop();
      result.current.push();
      result.current.clear();
    });
    expect(popped).toBeUndefined();
    expect(result.current).toMatchObject({ items: [], size: 0, peek: undefined });
    expect(renders).toBe(rendersBefore);
    expect(result.current.items).toEqual(empty);
  });

  it("resets to the first render's items, even from a one-shot iterator, with stable functions", () => {
    function* numbers() {
      yield 3;
      yield 1;
    }
    const { result, rerender } = renderHook(({ initial }) => usePriorityQueue(byNumber, initial), {
      initialProps: { initial: numbers() as Iterable<number> },
    });
    const { push, pop, clear, reset } = result.current;

    rerender({ initial: [9] });
    act(() => {
      result.current.pop();
      result.current.push(2);
    });
    expect(result.current.items).toEqual([2, 3]);

    act(() => {
      result.current.reset();
    });
    expect(result.current.items).toEqual([1, 3]);
    expect(result.current).toMatchObject({ push, pop, clear, reset });
  });

  it("keeps items the same array across renders while the order is unchanged, with an inline compare", () => {
    const { result, rerender } = renderHook(() =>
      usePriorityQueue((a: number, b: number) => a - b, [2, 1]),
    );
    const before = result.current.items;

    rerender();
    expect(result.current.items).toBe(before);

    act(() => {
      result.current.push(0);
    });
    expect(result.current.items).toEqual([0, 1, 2]);
    expect(before).toEqual([1, 2]);
  });

  it("renders on the server, where window and document don't exist, with the initial items", () => {
    function Probe() {
      const { items, peek } = usePriorityQueue(byNumber, [3, 1, 2]);
      return `${items.join(",")} peek=${String(peek)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("1,2,3 peek=1");
  });
});
