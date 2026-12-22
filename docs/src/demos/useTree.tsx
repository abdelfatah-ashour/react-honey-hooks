import { useState } from "react";
import { type TreeNode, useTree } from "@luffyts/react-honey-hooks";
import { Button, Readout } from "../components/demo";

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
        className="demo-tree__node"
        aria-pressed={node.id === selected}
        onClick={() => {
          setSelected(node.id);
        }}
      >
        <span aria-hidden="true">{node.data.includes(".") ? "📄" : "📁"}</span>
        {node.data}
      </button>
      {node.children.length > 0 && <ul>{node.children.map(renderNode)}</ul>}
    </li>
  );

  return (
    <div className="demo-stack">
      <ul aria-label="Files" className="demo-tree">
        {roots.map(renderNode)}
      </ul>
      <Readout label="Selected">{selectedNode ? pathTo(selected).join("/") : "Nothing"}</Readout>
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={!selectedNode}
          onClick={() => {
            const name = `new-${String(count)}.ts`;
            add(selected, { id: name, data: name, children: [] });
            setCount(count + 1);
          }}
        >
          New file inside
        </Button>
        <Button
          disabled={!selectedNode}
          onClick={() => {
            move(selected, null);
          }}
        >
          Move to top level
        </Button>
        <Button
          variant="danger"
          disabled={!selectedNode}
          onClick={() => {
            remove(selected);
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
