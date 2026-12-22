import { useRef, useState } from "react";
import { useMutationObserver } from "@luffyts/react-honey-hooks";
import { Button, Hint, Panel, Readout } from "../components/demo";

/**
 * A chat widget whose messages are added with plain DOM calls, as a third-party script would.
 * React never renders them, but the observer counts each one as it arrives.
 */
export default function UseMutationObserverDemo() {
  const widget = useRef<HTMLDivElement>(null);
  const received = useRef(0);
  const [unread, setUnread] = useState(0);

  useMutationObserver(widget, (mutations) => {
    const added = mutations.reduce((count, mutation) => count + mutation.addedNodes.length, 0);
    setUnread((count) => count + added);
  });

  /** What the third-party script does when a message comes in. */
  function receiveMessage() {
    received.current += 1;
    const message = document.createElement("p");
    message.textContent = `Message ${String(received.current)} from support`;
    message.className = "demo-chat__message";
    widget.current?.append(message);
  }

  return (
    <div className="demo-stack">
      <Readout label="Unread messages">{unread}</Readout>
      <div className="demo-row demo-wide">
        <Panel title="Support chat">
          <div ref={widget} role="log" aria-label="Support chat" className="demo-chat" />
        </Panel>
      </div>
      <div className="demo-row">
        <Button variant="primary" onClick={receiveMessage}>
          Receive a message
        </Button>
        <Button
          variant="outline"
          disabled={unread === 0}
          onClick={() => {
            setUnread(0);
          }}
        >
          Mark as read
        </Button>
      </div>
      <Hint>Receive a few messages: React never renders them, yet the count keeps up.</Hint>
    </div>
  );
}
