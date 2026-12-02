import { useState } from "react";
import { type EventEmitter, useEventEmitter } from "react-honey-hooks";

/** A dashboard widget that refreshes whenever the toolbar asks, while it is shown. */
function Widget({ title, refresh }: { title: string; refresh: EventEmitter<void> }) {
  const [count, setCount] = useState(0);
  refresh.useSubscription(() => {
    setCount((current) => current + 1);
  });

  return (
    <section aria-label={title} className="card padding--sm" style={{ flex: 1 }}>
      <strong>{title}</strong>
      <p role="status" className="margin-bottom--none">
        Refreshed {count} {count === 1 ? "time" : "times"}
      </p>
    </section>
  );
}

/** A toolbar button that refreshes every widget, without lifting their state into the page. */
export default function UseEventEmitterDemo() {
  const refresh = useEventEmitter();
  const [showNews, setShowNews] = useState(true);

  return (
    <div>
      <button
        type="button"
        className="button button--primary button--sm margin-right--md"
        onClick={() => {
          refresh.emit();
        }}
      >
        Refresh all
      </button>
      <label>
        <input
          type="checkbox"
          checked={showNews}
          onChange={(event) => {
            setShowNews(event.target.checked);
          }}
        />{" "}
        Show news
      </label>
      <div className="margin-top--sm" style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <Widget title="Weather" refresh={refresh} />
        {showNews && <Widget title="News" refresh={refresh} />}
      </div>
    </div>
  );
}
