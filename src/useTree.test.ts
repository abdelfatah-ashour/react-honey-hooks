import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderOnServer } from "./testing/renderOnServer";
import { type TreeNode, useTree } from "./useTree";

/** A node with no children. */
function leaf(id: string, data = id): TreeNode<string> {
  return { id, data, children: [] };
}

describe("useTree", () => {
  it("adds nodes at the root and under a parent, and finds them by id", () => {
    const { result } = renderHook(() => useTree<string>());

    act(() => {
      result.current.add(null, leaf("src"));
      result.current.add("src", leaf("index.ts"));
    });
    expect(result.current.roots).toEqual([{ ...leaf("src"), children: [leaf("index.ts")] }]);
    expect(result.current.find("index.ts")).toEqual(leaf("index.ts"));
    expect(result.current.find("missing")).toBeUndefined();
  });

  it("adds at an index, keeping the branches it doesn't touch as the same objects", () => {
    const docs = leaf("docs");
    const src: TreeNode<string> = { ...leaf("src"), children: [leaf("a"), leaf("c")] };
    const { result } = renderHook(() => useTree([docs, src]));

    act(() => {
      result.current.add("src", leaf("b"), 1);
      result.current.add(null, leaf("README"), 0);
    });
    const [readme, sameDocs, newSrc] = result.current.roots;
    expect(readme?.id).toBe("README");
    expect(sameDocs).toBe(docs);
    expect(newSrc?.children.map((node) => node.id)).toEqual(["a", "b", "c"]);
    expect(newSrc?.children[0]).toBe(src.children[0]);
    expect(src.children.map((node) => node.id)).toEqual(["a", "c"]);
  });

  it("ignores an add with a missing parent, a repeated id or an index outside the children", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useTree([{ ...leaf("src"), children: [leaf("a")] }]);
    });
    const before = result.current.roots;
    const rendersBefore = renders;

    act(() => {
      result.current.add("missing", leaf("x"));
      result.current.add(null, leaf("a"));
      result.current.add("src", { ...leaf("x"), children: [leaf("a")] });
      result.current.add("src", { ...leaf("y"), children: [leaf("z"), leaf("z")] });
      for (const index of [-1, 2, 0.5, Number.NaN, Number.POSITIVE_INFINITY]) {
        result.current.add("src", leaf("x"), index);
      }
    });
    expect(result.current.roots).toBe(before);
    expect(renders).toBe(rendersBefore);
  });

  it("updates a node's data, keeping its children and the other branches", () => {
    const docs = leaf("docs");
    const a = leaf("a");
    const { result } = renderHook(() => useTree([docs, { ...leaf("src"), children: [a] }]));

    act(() => {
      result.current.update("src", "Source");
    });
    const [sameDocs, src] = result.current.roots;
    expect(sameDocs).toBe(docs);
    expect(src).toMatchObject({ id: "src", data: "Source" });
    expect(src?.children[0]).toBe(a);
  });

  it("keeps the same roots, without re-rendering, when an update finds nothing to change", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useTree([leaf("a")]);
    });
    const before = result.current.roots;
    const rendersBefore = renders;

    act(() => {
      result.current.update("missing", "x");
      result.current.update("a", "a");
    });
    expect(result.current.roots).toBe(before);
    expect(renders).toBe(rendersBefore);
  });

  it("removes a node with its children, and ignores a missing id", () => {
    const docs = leaf("docs");
    const { result } = renderHook(() =>
      useTree([{ ...leaf("src"), children: [{ ...leaf("lib"), children: [leaf("a")] }] }, docs]),
    );

    act(() => {
      result.current.remove("missing");
      result.current.remove("lib");
    });
    expect(result.current.roots).toEqual([leaf("src"), docs]);
    expect(result.current.roots[1]).toBe(docs);
    expect(result.current.find("a")).toBeUndefined();

    // Its ids are free to use again.
    act(() => {
      result.current.add("src", leaf("a"));
    });
    expect(result.current.find("a")).toEqual(leaf("a"));
  });

  it("moves a node with its children to another parent, the root or a new index", () => {
    const lib: TreeNode<string> = { ...leaf("lib"), children: [leaf("a")] };
    const { result } = renderHook(() =>
      useTree([{ ...leaf("src"), children: [lib, leaf("b"), leaf("c")] }, leaf("docs")]),
    );
    const ids = (nodes: readonly TreeNode<string>[]): string[] => nodes.map((node) => node.id);

    act(() => {
      result.current.move("lib", "docs");
    });
    expect(result.current.find("docs")?.children).toEqual([lib]);
    expect(result.current.find("lib")).toBe(lib);

    act(() => {
      result.current.move("c", "src", 0);
      result.current.move("lib", null, 0);
    });
    expect(ids(result.current.roots)).toEqual(["lib", "src", "docs"]);
    expect(ids(result.current.find("src")?.children ?? [])).toEqual(["c", "b"]);

    // The index counts positions once the node is out of its old place.
    act(() => {
      result.current.move("lib", null, 2);
    });
    expect(ids(result.current.roots)).toEqual(["src", "docs", "lib"]);
  });

  it("ignores a move to a missing parent, into the node's own subtree, a bad index or where it is", () => {
    let renders = 0;
    const { result } = renderHook(() => {
      renders += 1;
      return useTree([
        { ...leaf("src"), children: [{ ...leaf("lib"), children: [leaf("a")] }, leaf("b")] },
      ]);
    });
    const before = result.current.roots;
    const rendersBefore = renders;

    act(() => {
      result.current.move("missing", null);
      result.current.move("lib", "missing");
      result.current.move("lib", "lib");
      result.current.move("src", "a");
      result.current.move("lib", "src", 2);
      result.current.move("lib", "src", -1);
      result.current.move("lib", "src", 0);
      result.current.move("b", "src");
    });
    expect(result.current.roots).toBe(before);
    expect(renders).toBe(rendersBefore);
  });

  it("gives the path of ids from the root down to a node, or none for a missing id", () => {
    const { result } = renderHook(() =>
      useTree([
        leaf("docs"),
        { ...leaf("src"), children: [{ ...leaf("lib"), children: [leaf("a")] }] },
      ]),
    );

    expect(result.current.pathTo("a")).toEqual(["src", "lib", "a"]);
    expect(result.current.pathTo("docs")).toEqual(["docs"]);
    expect(result.current.pathTo("missing")).toEqual([]);

    act(() => {
      result.current.move("a", null);
    });
    expect(result.current.pathTo("a")).toEqual(["a"]);
  });

  it("applies several actions in one event in turn, and resets to the first render's roots", () => {
    const first = [leaf("src")];
    const { result, rerender } = renderHook(({ roots }) => useTree(roots), {
      initialProps: { roots: first },
    });
    const { add, update, remove, move, reset } = result.current;

    rerender({ roots: [leaf("other")] });
    act(() => {
      result.current.add(null, leaf("docs"));
      result.current.move("src", "docs");
      result.current.update("src", "Source");
    });
    expect(result.current.roots).toEqual([{ ...leaf("docs"), children: [leaf("src", "Source")] }]);

    act(() => {
      result.current.reset();
    });
    expect(result.current.roots).toEqual([leaf("src")]);
    expect(result.current).toMatchObject({ add, update, remove, move, reset });
  });

  it("renders on the server, where window and document don't exist, with the initial roots", () => {
    function Probe() {
      const { roots, pathTo } = useTree([{ ...leaf("src"), children: [leaf("a")] }]);
      return `${roots.map((node) => node.id).join(",")} ${pathTo("a").join("/")}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("src src/a");
  });
});
