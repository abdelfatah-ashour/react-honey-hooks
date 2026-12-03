import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { useStack } from "./useStack";

describe("useStack", () => {
  it("pops items from the top, last pushed first, returning each one even in one event", () => {
    const { result } = renderHook(() => useStack(["a"]));

    act(() => {
      result.current.push("b", "c");
    });
    expect(result.current.items).toEqual(["a", "b", "c"]);

    const popped: (string | undefined)[] = [];
    act(() => {
      popped.push(result.current.pop(), result.current.pop());
    });
    expect(popped).toEqual(["c", "b"]);
    expect(result.current.items).toEqual(["a"]);
  });

  it("returns undefined from an empty stack and keeps the same items, without re-rendering", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useStack<number>();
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
    expect(result.current.items).toBe(empty);
    expect(renders).toBe(rendersBefore);
  });

  it("reports its size and top item, counting undefined as an item", () => {
    const { result } = renderHook(() => useStack<number | undefined>([1]));
    expect(result.current).toMatchObject({ size: 1, top: 1 });

    act(() => {
      result.current.push(2, undefined);
    });
    expect(result.current).toMatchObject({ size: 3, top: undefined });

    act(() => {
      result.current.pop();
    });
    expect(result.current).toMatchObject({ size: 2, top: 2 });
  });

  it("resets to the first render's items, even from a one-shot iterator or given new ones", () => {
    function* letters() {
      yield "a";
      yield "b";
    }
    const { result, rerender } = renderHook(({ initial }) => useStack(initial), {
      initialProps: { initial: letters() as Iterable<string> },
    });
    const { push, pop, clear, reset } = result.current;
    const before = result.current.items;

    rerender({ initial: ["z"] });
    act(() => {
      result.current.pop();
      result.current.push("c");
    });
    expect(result.current.items).toEqual(["a", "c"]);
    expect(before).toEqual(["a", "b"]);

    act(() => {
      result.current.reset();
    });
    expect(result.current.items).toEqual(["a", "b"]);
    expect(result.current).toMatchObject({ push, pop, clear, reset });
  });

  it("renders on the server, where window and document don't exist, with the initial items", () => {
    function Probe() {
      const { items, top } = useStack(["a", "b"]);
      return `${items.join(",")} top=${String(top)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("a,b top=b");
  });
});
