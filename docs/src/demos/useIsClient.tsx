import { useIsClient } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/**
 * Shows your time zone, which only the browser knows. The server's HTML shows a placeholder, so
 * the first client render matches it before the real value appears.
 */
export default function UseIsClientDemo() {
  const isClient = useIsClient();

  return (
    <div className="demo-stack">
      <Pill tone={isClient ? "success" : "neutral"}>
        {isClient ? "Rendered in the browser" : "Server HTML"}
      </Pill>
      <Readout label="Your time zone">
        {isClient ? Intl.DateTimeFormat().resolvedOptions().timeZone : "Checking…"}
      </Readout>
      <Hint>
        This page was rendered on the server first. View its source to see the placeholder that was
        sent.
      </Hint>
    </div>
  );
}
