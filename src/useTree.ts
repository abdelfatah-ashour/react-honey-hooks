import { useState } from "react";
import { useListState } from "./listState";

/** A node in a `useTree` tree. Its `id` must be unique in the whole tree. */
export interface TreeNode<T> {
  readonly id: string;
  readonly data: T;
  readonly children: readonly TreeNode<T>[];
}

/** What `useTree` returns. */
export interface Tree<T> {
  /** The top-level nodes. */
  readonly roots: readonly TreeNode<T>[];
  /** The node `id` in this render's tree; `undefined` if there is none. */
  readonly find: (id: string) => TreeNode<T> | undefined;
  /** The ids from a root down to the node `id`, both included; empty if there is no such node. */
  readonly pathTo: (id: string) => readonly string[];
  /**
   * Adds `node`, with its children, under `parentId` (`null` for the roots) before `index`, or
   * at the end. Ignored if the parent is missing, an id is already in the tree or the index
   * isn't a whole number from 0 to the number of children.
   */
  readonly add: (parentId: string | null, node: TreeNode<T>, index?: number) => void;
  /** Replaces the data of the node `id`, keeping its children. */
  readonly update: (id: string, data: T) => void;
  /** Removes the node `id` and its children. */
  readonly remove: (id: string) => void;
  /**
   * Moves the node `id`, with its children, under `parentId` (`null` for the roots) before
   * `index`, counted once the node is out of its old place, or at the end. Ignored if either is
   * missing, the parent is the node or inside it, or the index is out of range.
   */
  readonly move: (id: string, parentId: string | null, index?: number) => void;
  /** Goes back to the roots from the first render. */
  readonly reset: () => void;
}

/** The node `id` in `nodes` or their children. */
function findIn<T>(nodes: readonly TreeNode<T>[], id: string): TreeNode<T> | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findIn(node.children, id);
    if (found) return found;
  }
  return undefined;
}

/** The ids from a root down to the node `id`; empty when it isn't in `nodes`. */
function pathIn<T>(nodes: readonly TreeNode<T>[], id: string): readonly string[] {
  for (const node of nodes) {
    if (node.id === id) return [id];
    const rest = pathIn(node.children, id);
    if (rest.length > 0) return [node.id, ...rest];
  }
  return [];
}

/** Where a node is: its parent's id (`null` at the root), its siblings and its index. */
interface Place<T> {
  readonly parentId: string | null;
  readonly siblings: readonly TreeNode<T>[];
  readonly index: number;
}

/** Where the node `id` is in `nodes` or their children, whose parent is `parentId`. */
function locate<T>(
  nodes: readonly TreeNode<T>[],
  id: string,
  parentId: string | null = null,
): Place<T> | undefined {
  for (const [index, node] of nodes.entries()) {
    if (node.id === id) return { parentId, siblings: nodes, index };
    const place = locate(node.children, id, node.id);
    if (place) return place;
  }
  return undefined;
}

/** Adds the id of every node in `nodes`, and their children, to `ids`; false on a repeat. */
function collectIds<T>(nodes: readonly TreeNode<T>[], ids: Set<string>): boolean {
  for (const node of nodes) {
    if (ids.has(node.id)) return false;
    ids.add(node.id);
    if (!collectIds(node.children, ids)) return false;
  }
  return true;
}

/** Whether `index` is a whole number from 0 up to and including `length`. */
function isInsertIndex(index: number, length: number): boolean {
  return Number.isInteger(index) && index >= 0 && index <= length;
}

/**
 * `nodes` with the node `id` replaced by what `change` returns for it: none to remove it, or one
 * or more. Branches without that node are kept as the same objects, and so is `nodes` if
 * nothing changed.
 */
function replaceNode<T>(
  nodes: readonly TreeNode<T>[],
  id: string,
  change: (node: TreeNode<T>) => readonly TreeNode<T>[],
): readonly TreeNode<T>[] {
  let changed = false;
  const next: TreeNode<T>[] = [];
  for (const node of nodes) {
    if (node.id === id) {
      const replaced = change(node);
      if (replaced.length !== 1 || replaced[0] !== node) changed = true;
      next.push(...replaced);
      continue;
    }
    const children = replaceNode(node.children, id, change);
    if (children !== node.children) changed = true;
    next.push(children === node.children ? node : { ...node, children });
  }
  return changed ? next : nodes;
}

/** `nodes` with `change` applied to the children of `parentId`, or to `nodes` itself for `null`. */
function editChildren<T>(
  nodes: readonly TreeNode<T>[],
  parentId: string | null,
  change: (children: readonly TreeNode<T>[]) => readonly TreeNode<T>[],
): readonly TreeNode<T>[] {
  if (parentId === null) return change(nodes);
  return replaceNode(nodes, parentId, (node) => {
    const children = change(node.children);
    return children === node.children ? [node] : [{ ...node, children }];
  });
}

/**
 * `nodes` with `node` inserted among the children of `parentId` (the roots for `null`) at
 * `index`, or at the end without one. The same `nodes` when the parent is missing or the index
 * isn't a whole number within its children.
 */
function insert<T>(
  nodes: readonly TreeNode<T>[],
  parentId: string | null,
  node: TreeNode<T>,
  index: number | undefined,
): readonly TreeNode<T>[] {
  return editChildren(nodes, parentId, (children) => {
    const at = index ?? children.length;
    if (!isInsertIndex(at, children.length)) return children;
    const copy = [...children];
    copy.splice(at, 0, node);
    return copy;
  });
}

/**
 * A tree held in state, for file explorers, nested menus or comment threads. Returns `{ roots,
 * find, pathTo, add, update, remove, move, reset }`, where each node is `{ id, data, children
 * }`. The tree is never changed in place: a change copies only the nodes on the way to the one
 * it changes, so the other branches stay the same objects for memoised rows. An action that
 * changes nothing, or is ignored as invalid, keeps the same roots and doesn't re-render. Actions
 * in one event apply in turn, so a node added in an event can be moved in it. `reset` goes back
 * to the first render's roots. The actions never change; `find` and `pathTo` read the tree of
 * the render they come from.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useTree
 */
export function useTree<T>(initial?: readonly TreeNode<T>[]): Tree<T> {
  const [roots, list] = useListState(initial);
  const [actions] = useState(() => {
    /** Sets the roots `edit` returns, unless it returns the same ones. */
    const apply = (edit: (current: readonly TreeNode<T>[]) => readonly TreeNode<T>[]) => {
      const current = list.get();
      const next = edit(current);
      if (next !== current) list.set(next);
    };
    return {
      add: (parentId: string | null, node: TreeNode<T>, index?: number) => {
        apply((current) => {
          const ids = new Set<string>();
          if (!collectIds(current, ids) || !collectIds([node], ids)) return current;
          return insert(current, parentId, node, index);
        });
      },
      update: (id: string, data: T) => {
        apply((current) =>
          replaceNode(current, id, (node) =>
            Object.is(node.data, data) ? [node] : [{ ...node, data }],
          ),
        );
      },
      remove: (id: string) => {
        apply((current) => replaceNode(current, id, () => []));
      },
      move: (id: string, parentId: string | null, index?: number) => {
        apply((current) => {
          const place = locate(current, id);
          if (!place) return current;
          const node = place.siblings[place.index] as TreeNode<T>;
          const lastIndex = place.siblings.length - 1;
          if (place.parentId === parentId && (index ?? lastIndex) === place.index) return current;
          const without = replaceNode(current, id, () => []);
          const moved = insert(without, parentId, node, index);
          return moved === without ? current : moved;
        });
      },
      reset: list.reset,
    };
  });
  const find = (id: string) => findIn(roots, id);
  const pathTo = (id: string) => pathIn(roots, id);
  return { roots, find, pathTo, ...actions };
}
