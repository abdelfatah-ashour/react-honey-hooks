import { memo, useEffect, useRef, useState } from "react";
import { useStableCallback } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Panel, Readout } from "../components/demo";

/** A memoised button, like an expensive child: it re-renders only when its props change. */
const SendButton = memo(function SendButton({ onSend }: { onSend: () => void }) {
  const renders = useRef(0);
  const count = useRef<HTMLSpanElement>(null);
  // Shown straight on the page: keeping the count in state would render the button again.
  useEffect(() => {
    renders.current += 1;
    if (count.current) count.current.textContent = String(renders.current);
  });

  return (
    <div className="demo-row">
      <Button variant="primary" onClick={onSend}>
        Send
      </Button>
      <Readout label="Button renders">
        <span ref={count}>0</span>
      </Readout>
    </div>
  );
});

/** A chat box whose memoised Send button keeps its props as you type, yet sends the latest text. */
export default function UseStableCallbackDemo() {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  // The same function on every render, so `SendButton` skips the re-render on each keystroke.
  const send = useStableCallback(() => {
    setSent(message);
  });

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Message">
          <input
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
            }}
          />
        </Field>
      </div>
      <Panel title="Memoised button">
        <SendButton onSend={send} />
      </Panel>
      <Readout label="Last sent">{sent ?? "Nothing yet"}</Readout>
      <Hint>Type a message: the button doesn't re-render, yet Send reads what you typed.</Hint>
    </div>
  );
}
