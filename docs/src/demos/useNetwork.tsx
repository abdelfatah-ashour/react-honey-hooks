import { useNetwork } from "react-honey-hooks";

/** A connection panel, such as an app could show before uploading a large video. */
export default function UseNetworkDemo() {
  const { online, since, effectiveType, downlink, rtt, saveData, type } = useNetwork();
  const notReported = "Not reported by this browser";

  return (
    <div>
      <span role="status" className={`badge ${online ? "badge--success" : "badge--danger"}`}>
        {online ? "Online" : "Offline"}
      </span>
      <p data-testid="since" className="margin-top--sm">
        {since
          ? `Changed at ${since.toLocaleTimeString([], { hour12: false })}`
          : "No change since you opened this page"}
      </p>
      <dl>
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
      <p>Turn off your Wi-Fi, or go offline in your browser's dev tools, to see it change.</p>
    </div>
  );
}
