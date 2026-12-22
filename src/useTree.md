# `useTree`

```ts
function useTree<T>(initial?: readonly TreeNode<T>[]): Tree<T>;

interface TreeNode<T> {
  readonly id: string; // unique in the whole tree
  readonly data: T;
  readonly children: readonly TreeNode<T>[];
}

interface Tree<T> {
  readonly roots: readonly TreeNode<T>[];
  readonly find: (id: string) => TreeNode<T> | undefined;
  readonly pathTo: (id: string) => readonly string[];
  readonly add: (parentId: string | null, node: TreeNode<T>, index?: number) => void;
  readonly update: (id: string, data: T) => void;
  readonly remove: (id: string) => void;
  readonly move: (id: string, parentId: string | null, index?: number) => void;
  readonly reset: () => void;
}
```

A tree held in state, for file explorers, nested menus, org charts or comment threads. Each node
is `{ id, data, children }`, and its `id` must be unique in the whole tree. A `parentId` of
`null` means the top level.

- `add` puts a node, with any children it has, under a parent before `index`, or at the end.
- `update` replaces a node's data and keeps its children.
- `remove` takes a node out along with its children.
- `move` puts a node, with its children, under a new parent before `index`, or at the end. The
  index counts positions once the node is out of its old place, so moving the first of three
  siblings to index 2 makes it the last.
- `find` returns a node by id, and `pathTo` the ids from the top level down to it, for
  breadcrumbs or to expand the branches above a search result.

An action that would break the tree is ignored: adding under a missing parent, adding an id
that is already in the tree, moving a node into itself or one of its own children, or an index
that isn't a whole number from 0 to the number of children.

The tree is never changed in place. A change copies only the nodes on the way to the one it
changes, so the other branches stay the same objects, and rows wrapped in `memo` don't
re-render. An action that changes nothing, or is ignored, keeps the same roots and doesn't
re-render. Actions in one event apply in turn, so you can add a node and move it in the same
event. `reset` goes back to the first render's roots; later `initial` values are ignored. The
actions never change, while `find` and `pathTo` read the tree from the render they come from.

## Example

```tsx
import { type TreeNode, useTree } from "@luffyts/react-honey-hooks";

function Folder({ node, onAdd }: { node: TreeNode<string>; onAdd: (id: string) => void }) {
  return (
    <li>
      {node.data}{" "}
      <button
        onClick={() => {
          onAdd(node.id);
        }}
      >
        New file
      </button>
      <ul>
        {node.children.map((child) => (
          <Folder key={child.id} node={child} onAdd={onAdd} />
        ))}
      </ul>
    </li>
  );
}

function Explorer() {
  const { roots, add } = useTree([{ id: "src", data: "src", children: [] }]);

  const addFile = (parentId: string) => {
    const id = crypto.randomUUID();
    add(parentId, { id, data: "untitled.ts", children: [] });
  };

  return (
    <ul>
      {roots.map((node) => (
        <Folder key={node.id} node={node} onAdd={addFile} />
      ))}
    </ul>
  );
}
```
