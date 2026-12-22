import { useState } from "react";
import { useFavicon } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** Creates a favicon with the current unread message count. */
function getNotificationFavicon(unread: number): string {
  const count = unread > 9 ? "9+" : String(unread);
  const fontSize = count.length > 1 ? "11" : "14";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect x="5" y="12" width="54" height="44" rx="9" fill="#2563eb"/>
      <path d="m8 17 24 19 24-19" fill="none"
        stroke="#fff" stroke-width="4"
        stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="49" cy="15" r="13" fill="#ef4444"/>
      <text x="49" y="20"
        text-anchor="middle"
        font-family="Arial, sans-serif"
        font-size="${fontSize}"
        font-weight="bold"
        fill="#fff">${count}</text>
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** An inbox that shows its unread count in the browser tab's favicon. */
export default function UseFaviconDemo() {
  const [unread, setUnread] = useState(2);
  const [showingUnread, setShowingUnread] = useState(false);

  useFavicon(showingUnread && unread > 0 ? getNotificationFavicon(unread) : null);

  return (
    <div className="demo-stack">
      <Readout label="Inbox">
        {unread} unread {unread === 1 ? "message" : "messages"}
      </Readout>
      <div className="demo-row">
        <Button
          onClick={() => {
            setUnread((current) => current + 1);
          }}
        >
          New message
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setUnread(0);
          }}
        >
          Mark all read
        </Button>
      </div>
      <label className="demo-check">
        <input
          type="checkbox"
          checked={showingUnread}
          onChange={(event) => {
            setShowingUnread(event.target.checked);
          }}
        />
        Show unread in tab
      </label>
      <Hint>Switch it on, then look at this tab&apos;s icon.</Hint>
    </div>
  );
}
