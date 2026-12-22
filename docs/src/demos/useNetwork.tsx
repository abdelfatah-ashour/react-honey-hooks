import { useNetwork } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/** A connection panel, such as an app could show before uploading a large video. */
export default function UseNetworkDemo() {
  const { online, since, effectiveType, downlink, rtt, saveData, type } = useNetwork();
  const notReported = "Not reported by this browser";

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Connection">
          <Pill tone={online ? "success" : "danger"}>{online ? "Online" : "Offline"}</Pill>
        </Readout>
        <Readout label="Last change">
          {since ? since.toLocaleTimeString([], { hour12: false }) : "None yet"}
        </Readout>
      </div>
      <dl className="demo-facts">
        <dt>Speed class</dt>
        <dd>{effectiveType ?? notReported}</dd>
        <dt>Bandwidth</dt>
        <dd>{downlink === undefined ? notReported : `${String(downlink)} Mb/s`}</dd>
        <dt>Round trip</dt>
        <dd>{rtt === undefined ? notReported : `${String(rtt)} ms`}</dd>
        <dt>Data saver</dt>
        <dd>{saveData === undefined ? notReported : saveData ? "On" : "Off"}</dd>
        <dt>Connection type</dt>
        <dd>{type ?? notReported}</dd>
      </dl>
      <Hint>
        Turn off your Wi-Fi, or go offline in your browser&apos;s dev tools, to see it change.
      </Hint>
    </div>
  );
}
