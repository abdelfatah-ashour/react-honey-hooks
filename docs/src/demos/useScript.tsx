import { useState } from "react";
import { type ScriptStatus, useScript } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Pill, Readout } from "../components/demo";

declare global {
  interface Window {
    /** Set by the demo's chat widget script once it has run. */
    honeyDocsChatWidget?: { greeting: string };
  }
}

/** A stand-in for a third-party chat SDK: a real script that sets a global when it runs. */
const CHAT_WIDGET_SCRIPT = `data:text/javascript,${encodeURIComponent(
  'window.honeyDocsChatWidget = { greeting: "Hi! How can we help with your hooks?" };',
)}`;

const tones = {
  idle: "neutral",
  loading: "info",
  ready: "success",
  error: "danger",
} as const satisfies Record<ScriptStatus, string>;

/** A support chat whose script loads only once the reader asks for the widget. */
export default function UseScriptDemo() {
  const [wanted, setWanted] = useState(false);
  const status = useScript(wanted ? CHAT_WIDGET_SCRIPT : null);

  return (
    <div className="demo-stack">
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={wanted}
          onClick={() => {
            setWanted(true);
          }}
        >
          Load widget
        </Button>
        <Readout label="Script">
          <Pill tone={tones[status]}>{status}</Pill>
        </Readout>
      </div>
      {status === "ready" && (
        <Panel title="Support chat">
          <p>{window.honeyDocsChatWidget?.greeting ?? "The widget didn't start."}</p>
        </Panel>
      )}
      {status === "error" && <p>The chat couldn't load.</p>}
      <Hint>
        Nothing is downloaded until you press Load widget. The script then stays on the page, so it
        loads once however often the widget is shown.
      </Hint>
    </div>
  );
}
