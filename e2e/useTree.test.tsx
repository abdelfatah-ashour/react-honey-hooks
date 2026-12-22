import { memo, Profiler, type ProfilerOnRenderCallback } from "react";
import { type TreeNode, useTree } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";

/** How many times each node's row has rendered, by id, to check untouched branches don't. */
const renders = new Map<string, number>();
const countRender: ProfilerOnRenderCallback = (id) => {
  renders.set(id, (renders.get(id) ?? 0) + 1);
};

const Row = memo(function TreeRow({ node }: { node: TreeNode<string> }) {
  return (
    <li>
      <Profiler id={node.id} onRender={countRender}>
        <span>{node.data}</span>
      </Profiler>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <Row key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
});

function Menu() {
  const { roots, pathTo, add, update, move } = useTree([
    { id: "file", data: "File", children: [{ id: "open", data: "Open", children: [] }] },
    { id: "edit", data: "Edit", children: [] },
  ]);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          add("file", { id: "save", data: "Save", children: [] });
        }}
      >
        Add save
      </button>
      <button
        type="button"
        onClick={() => {
          update("open", "Open…");
        }}
      >
        Rename open
      </button>
      <button
        type="button"
        onClick={() => {
          move("save", "edit");
        }}
      >
        Move save
      </button>
      <ul>
        {roots.map((node) => (
          <Row key={node.id} node={node} />
        ))}
      </ul>
      <p>Path: {pathTo("save").join("/") || "none"}</p>
    </>
  );
}

describe("useTree in a real browser", () => {
  it("adds, renames and moves menu items, re-rendering only the changed branches", async () => {
    renders.clear();
    const screen = await render(<Menu />);
    const rendersOf = (id: string) => () => renders.get(id);

    await userEvent.click(screen.getByRole("button", { name: "Add save" }));
    await expect.element(screen.getByText("Path: file/save")).toBeVisible();
    await expect.element(screen.getByText("Save", { exact: true })).toBeVisible();
    await expect.poll(rendersOf("file")).toBe(2);
    await expect.poll(rendersOf("open")).toBe(1);
    await expect.poll(rendersOf("edit")).toBe(1);

    await userEvent.click(screen.getByRole("button", { name: "Rename open" }));
    await expect.element(screen.getByText("Open…")).toBeVisible();
    await expect.poll(rendersOf("open")).toBe(2);
    await expect.poll(rendersOf("save")).toBe(1);
    await expect.poll(rendersOf("edit")).toBe(1);

    await userEvent.click(screen.getByRole("button", { name: "Move save" }));
    await expect.element(screen.getByText("Path: edit/save")).toBeVisible();
    await expect.poll(rendersOf("edit")).toBe(2);
    await expect.poll(rendersOf("open")).toBe(2);

    // Adding a repeated id is ignored.
    await userEvent.click(screen.getByRole("button", { name: "Add save" }));
    await expect.element(screen.getByText("Path: edit/save")).toBeVisible();
  });
});
