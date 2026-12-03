import { useState } from "react";
import { type TreeNode, useTree } from "react-honey-hooks";

/** A file explorer: select a folder to add files to it, and move or delete what you select. */
export default function UseTreeDemo() {
  const { roots, find, pathTo, add, remove, move } = useTree<string>([
    {
      id: "src",
      data: "src",
      children: [
        { id: "components", data: "components", children: [] },
        { id: "index.ts", data: "index.ts", children: [] },
      ],
    },
    { id: "README.md", data: "README.md", children: [] },
  ]);
  const [selected, setSelected] = useState("components");
  const [count, setCount] = useState(1);
  const selectedNode = find(selected);

  const renderNode = (node: TreeNode<string>) => (
    <li key={node.id}>
      <button
        type="button"
        className={`button button--sm ${node.id === selected ? "button--primary" : "button--link"}`}
        aria-pressed={node.id === selected}
        onClick={() => {
          setSelected(node.id);
        }}
      >
        {node.data}
      </button>
      {node.children.length > 0 && <ul>{node.children.map(renderNode)}</ul>}
    </li>
  );

  return (
    <div>
      <ul aria-label="Files">{roots.map(renderNode)}</ul>
      <p role="status">
        {selectedNode ? `Selected: ${pathTo(selected).join("/")}` : "Nothing selected"}
      </p>
      <div className="button-group">
        <button
          type="button"
          className="button button--sm button--secondary"
          disabled={!selectedNode}
          onClick={() => {
            const name = `new-${String(count)}.ts`;
            add(selected, { id: name, data: name, children: [] });
            setCount(count + 1);
          }}
        >
          New file inside
        </button>
        <button
          type="button"
          className="button button--sm button--secondary"
          disabled={!selectedNode}
          onClick={() => {
            move(selected, null);
          }}
        >
          Move to top level
        </button>
        <button
          type="button"
          className="button button--sm button--outline button--danger"
          disabled={!selectedNode}
          onClick={() => {
            remove(selected);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
