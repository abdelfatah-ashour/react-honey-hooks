import { useRef, useState } from "react";
import { useMutationObserver } from "react-honey-hooks";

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
    message.style.margin = "0.25rem 0";
    widget.current?.append(message);
  }

  return (
    <div>
      <span role="status" className="badge badge--primary">
        {unread} new {unread === 1 ? "message" : "messages"}
      </span>
      <div
        ref={widget}
        role="log"
        aria-label="Support chat"
        style={{
          minHeight: 48,
          maxHeight: 160,
          overflow: "auto",
          margin: "0.5rem 0",
          padding: "0.25rem 0.75rem",
          border: "1px solid var(--ifm-color-emphasis-300)",
          borderRadius: "var(--ifm-global-radius)",
        }}
      />
      <div className="button-group">
        <button
          type="button"
          className="button button--primary button--sm"
          onClick={receiveMessage}
        >
          Receive a message
        </button>
        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => {
            setUnread(0);
          }}
        >
          Mark as read
        </button>
      </div>
    </div>
  );
}
