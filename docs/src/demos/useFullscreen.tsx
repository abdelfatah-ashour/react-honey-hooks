import { useRef } from "react";
import { useFullscreen } from "react-honey-hooks";

/** A slide you can present fullscreen; press Escape or the button to leave. */
export default function UseFullscreenDemo() {
  const ref = useRef<HTMLElement>(null);
  const { isFullscreen, supported, toggle } = useFullscreen(ref);

  return (
    <section
      ref={ref}
      aria-label="Slide"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "0.75rem",
        padding: "1.5rem",
        borderRadius: "var(--ifm-global-radius)",
        background: "var(--ifm-background-surface-color)",
        border: "1px solid var(--ifm-color-emphasis-300)",
      }}
    >
      <h3 style={{ margin: 0 }}>Q3 results</h3>
      <p style={{ margin: 0 }}>Revenue is up 24% on last quarter.</p>
      <div>
        <span role="status" className="badge badge--secondary margin-right--sm">
          {isFullscreen ? "Fullscreen" : "Windowed"}
        </span>
        {supported ? (
          <button
            type="button"
            className="button button--primary button--sm"
            onClick={() => void toggle()}
          >
            {isFullscreen ? "Exit fullscreen" : "Present fullscreen"}
          </button>
        ) : (
          <span>This browser can't show this slide fullscreen.</span>
        )}
      </div>
    </section>
  );
}
