import { useState } from "react";
import { useFavicon } from "react-honey-hooks";

const NOTIFICATION_FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="14" fill="#2563eb"/><path d="M15 23h34v24H15z" fill="#fff"/><path d="m16 24 16 13 16-13" fill="none" stroke="#2563eb" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="49" cy="15" r="10" fill="#ef4444"/><path d="M49 10v6m0 4v.01" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>',
)}`;

/** Demonstrates changing the browser tab icon for unread notifications. */
export default function UseFaviconDemo() {
  const [enabled, setEnabled] = useState(false);

  useFavicon(enabled ? NOTIFICATION_FAVICON : null);

  return (
    <div>
      <p role="status">
        {enabled ? "Notification favicon is active!" : "Your original page favicon is showing."}
      </p>

      <button
        type="button"
        className="button button--secondary"
        aria-pressed={enabled}
        onClick={() => {
          setEnabled((current) => !current);
        }}
      >
        {enabled ? "Restore original favicon" : "Show notification favicon"}
      </button>
    </div>
  );
}
