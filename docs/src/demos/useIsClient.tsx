import { useIsClient } from "react-honey-hooks";

/**
 * Shows your time zone, which only the browser knows. The server's HTML shows a placeholder, so
 * the first client render matches it before the real value appears.
 */
export default function UseIsClientDemo() {
  const isClient = useIsClient();

  return (
    <div>
      <p role="status">
        {isClient
          ? `Your time zone is ${Intl.DateTimeFormat().resolvedOptions().timeZone}`
          : "Checking your time zone…"}
      </p>
      <p>
        This page was rendered on the server first. View its source to see the placeholder that was
        sent.
      </p>
    </div>
  );
}
