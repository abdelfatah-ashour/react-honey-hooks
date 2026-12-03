import { type ReactNode, type Ref, useId } from "react";

interface PanelProps {
  /** The panel's heading, which also names it for screen readers. */
  title: string;
  children: ReactNode;
  /** Passed to the panel's `<section>`, for hooks that watch an element. */
  ref?: Ref<HTMLElement>;
}

/** A titled card inside a demo, such as one widget of a dashboard or one browser tab. */
export function Panel({ title, children, ref }: PanelProps) {
  const titleId = useId();
  return (
    <section ref={ref} aria-labelledby={titleId} className="demo-panel">
      <h3 id={titleId} className="demo-panel__title">
        {title}
      </h3>
      {children}
    </section>
  );
}
