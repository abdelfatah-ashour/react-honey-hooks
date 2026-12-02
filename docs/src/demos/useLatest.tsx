import { useEffect, useRef, useState } from "react";
import { useLatest } from "react-honey-hooks";

/** "Undo send" style messaging: the message is read when the delay ends, so late edits go out. */
export default function UseLatestDemo() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("Nothing sent yet.");
  const latestMessage = useLatest(message);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  return (
    <div>
      <label htmlFor="use-latest-message">Message</label>
      <input
        id="use-latest-message"
        className="margin-left--sm"
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
        }}
      />
      <div className="margin-top--sm">
        <button
          type="button"
          className="button button--primary button--sm"
          onClick={() => {
            clearTimeout(timer.current);
            setStatus("Sending soon… keep editing.");
            timer.current = setTimeout(() => {
              setStatus(`Sent: ${latestMessage.current}`);
            }, 2000);
          }}
        >
          Send in 2 seconds
        </button>
      </div>
      <p role="status" className="margin-top--sm">
        {status}
      </p>
    </div>
  );
}
