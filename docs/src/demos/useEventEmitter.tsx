import { useState } from "react";
import { type EventEmitter, useEventEmitter } from "@luffyts/react-honey-hooks";
import { Button, Panel, Readout } from "../components/demo";

/** A dashboard widget that refreshes whenever the toolbar asks, while it is shown. */
function Widget({ title, refresh }: { title: string; refresh: EventEmitter<void> }) {
  const [count, setCount] = useState(0);
  refresh.useSubscription(() => {
    setCount((current) => current + 1);
  });

  return (
    <Panel title={title}>
      <Readout label="Refreshed">
        {count} {count === 1 ? "time" : "times"}
      </Readout>
    </Panel>
  );
}

/** A toolbar button that refreshes every widget, without lifting their state into the page. */
export default function UseEventEmitterDemo() {
  const refresh = useEventEmitter();
  const [showNews, setShowNews] = useState(true);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button
          variant="primary"
          onClick={() => {
            refresh.emit();
          }}
        >
          Refresh all
        </Button>
        <label className="demo-check">
          <input
            type="checkbox"
            checked={showNews}
            onChange={(event) => {
              setShowNews(event.target.checked);
            }}
          />
          Show news
        </label>
      </div>
      <div className="demo-row demo-wide">
        <Widget title="Weather" refresh={refresh} />
        {showNews && <Widget title="News" refresh={refresh} />}
      </div>
    </div>
  );
}
