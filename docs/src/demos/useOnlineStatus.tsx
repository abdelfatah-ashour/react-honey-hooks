import { useOnlineStatus } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill, Readout } from "../components/demo";

/** An editor toolbar that warns you and holds off saving while the connection is down. */
export default function UseOnlineStatusDemo() {
  const online = useOnlineStatus();

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Connection">
          <Pill tone={online ? "success" : "danger"}>{online ? "Online" : "Offline"}</Pill>
        </Readout>
        <Button variant="primary" disabled={!online}>
          Save
        </Button>
      </div>
      {!online && (
        <div role="alert" className="demo-callout">
          <p>You&apos;re offline. Your changes will be saved when you reconnect.</p>
        </div>
      )}
      <Hint>Turn off your Wi-Fi, or go offline in your browser&apos;s dev tools.</Hint>
    </div>
  );
}
