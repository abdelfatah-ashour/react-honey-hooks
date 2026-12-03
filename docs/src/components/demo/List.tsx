import type { ReactNode } from "react";

interface ListProps {
  /** Names the list for screen readers. */
  label: string;
  /** Shown in place of the list while it has no items. */
  empty: string;
  /** Numbers the items, for lists whose order matters. */
  ordered?: boolean;
  /** The first item's number in an ordered list, such as 6 on a list's second page of 5. */
  start?: number;
  /** The `<li>` items. */
  children?: ReactNode;
}

/** A demo's list of items, which says so when it is empty. */
export function List({ label, empty, ordered = false, start = 1, children }: ListProps) {
  const Tag = ordered ? "ol" : "ul";
  const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children);
  if (!hasItems) return <p className="demo-empty">{empty}</p>;
  return (
    <Tag
      aria-label={label}
      className="demo-list"
      {...(ordered && { start, style: { "--demo-list-start": start - 1 } })}
    >
      {children}
    </Tag>
  );
}
