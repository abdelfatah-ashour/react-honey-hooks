import { useState } from "react";
import { useFavicon } from "react-honey-hooks";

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
    <div>
      <p role="status">
        {unread} unread {unread === 1 ? "message" : "messages"}
      </p>

      <div className="button-group">
        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => {
            setUnread((current) => current + 1);
          }}
        >
          New message
        </button>

        <button
          type="button"
          className="button button--secondary button--sm"
          onClick={() => {
            setUnread(0);
          }}
        >
          Mark all read
        </button>

        <button
          type="button"
          className={`button button--outline button--primary button--sm${showingUnread ? " button--active" : ""}`}
          aria-pressed={showingUnread}
          onClick={() => {
            setShowingUnread((current) => !current);
          }}
        >
          Show unread in tab
        </button>
      </div>
    </div>
  );
}
