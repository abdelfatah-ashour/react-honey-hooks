import { useState } from "react";
import { useWebSocket } from "react-honey-hooks";
import { Button, Field, Hint, Pill, Readout } from "../components/demo";

/** A small WebSocket client that connects, sends a message, and shows the server's reply. */
export default function UseWebSocketDemo() {
  const [endpoint, setEndpoint] = useState("wss://echo.websocket.events");
  const [url, setUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const { readyState, lastMessage, send, disconnect } = useWebSocket(url, {
    reconnect: { attempts: 3, intervalMs: 1000 },
  });

  const connected = readyState === "open";
  const reply =
    typeof lastMessage?.data === "string"
      ? lastMessage.data
      : lastMessage
        ? "Received a non-text message"
        : "No messages yet";

  function connect() {
    const trimmed = endpoint.trim();
    if (trimmed) setUrl(trimmed);
  }

  function sendMessage() {
    if (send(draft)) setDraft("");
  }

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Connection">
          <Pill tone={connected ? "success" : readyState === "connecting" ? "warning" : "neutral"}>
            {readyState}
          </Pill>
        </Readout>
        {connected ? (
          <Button variant="danger" onClick={disconnect}>
            Disconnect
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={connect}
            disabled={!endpoint.trim() || readyState === "connecting"}
          >
            Connect
          </Button>
        )}
      </div>

      <Field label="WebSocket URL">
        <input
          type="url"
          value={endpoint}
          onChange={(event) => {
            setEndpoint(event.target.value);
          }}
          disabled={connected || readyState === "connecting"}
          placeholder="wss://example.com"
        />
      </Field>

      <div className="demo-row demo-row--end">
        <Field label="Message">
          <input
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && connected && draft.trim()) sendMessage();
            }}
            disabled={!connected}
            placeholder="Type a message to echo"
          />
        </Field>
        <Button variant="primary" onClick={sendMessage} disabled={!connected || !draft.trim()}>
          Send
        </Button>
      </div>

      <Readout label="Last message received">{reply}</Readout>
      <Hint>
        The demo starts with a public echo endpoint. Send a message to see the server reply. If the
        connection drops unexpectedly, the hook tries to reconnect up to three times.
      </Hint>
    </div>
  );
}
