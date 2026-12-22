import { useState } from "react";
import { useWebSocket } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, List, Readout } from "../components/demo";

/** A chat with an echo server over a WebSocket, connected only when you ask. */
export default function UseWebSocketDemo() {
  const [server, setServer] = useState("wss://echo.websocket.org");
  const [url, setUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const { readyState, send, connect, disconnect } = useWebSocket(url, {
    onMessage: (event) => {
      const text = typeof event.data === "string" ? event.data : "(binary message)";
      setLog((lines) => [...lines, `Echo: ${text}`]);
    },
    // Try again sooner than the default 3 s, so a dropped connection comes back quickly.
    reconnect: { attempts: 3, intervalMs: 1000 },
  });
  const open = readyState === "open";
  const closed = readyState === "closed";

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Server">
          <input
            type="url"
            value={server}
            onChange={(event) => {
              setServer(event.target.value);
            }}
          />
        </Field>
      </div>
      <div className="demo-row">
        <Button
          variant="primary"
          disabled={!closed}
          onClick={() => {
            // The same url again needs `connect`; a new one connects as the url changes.
            if (server === url) connect();
            else setUrl(server);
          }}
        >
          Connect
        </Button>
        <Button variant="outline" disabled={closed} onClick={disconnect}>
          Disconnect
        </Button>
        <Readout label="Connection">{readyState}</Readout>
      </div>
      <form
        className="demo-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (send(draft)) setDraft("");
        }}
      >
        <Field label="Message">
          <input
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </Field>
        <Button type="submit" disabled={!open}>
          Send
        </Button>
      </form>
      <List label="Messages" empty="No messages yet.">
        {log.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </List>
      <Hint>
        Nothing connects until you press Connect. The default server is a public echo server that
        sends back each message; point the field at your own server to try it there.
      </Hint>
    </div>
  );
}
