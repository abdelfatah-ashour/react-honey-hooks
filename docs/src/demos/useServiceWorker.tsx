import { useServiceWorker } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill, Readout } from "../components/demo";

/** The banner an offline-first app shows about its service worker. */
export default function UseServiceWorkerDemo() {
  const { supported, offlineReady, updateAvailable, update } = useServiceWorker();

  if (!supported) {
    return (
      <div className="demo-stack">
        <Readout label="Offline use">
          <Pill tone="danger">Not supported</Pill>
        </Readout>
        <p>This browser has no service workers, so the app needs the network.</p>
      </div>
    );
  }

  return (
    <div className="demo-stack">
      <Readout label="Offline use">
        {offlineReady ? (
          <Pill tone="success">Ready to work offline</Pill>
        ) : (
          <Pill tone="warning">Not cached</Pill>
        )}
      </Readout>
      {!offlineReady && <p>This page has no service worker, so it isn't cached for offline use.</p>}
      {updateAvailable && (
        <div role="alert" className="demo-callout demo-row">
          <p>A new version is available.</p>
          <Button variant="primary" onClick={update}>
            Reload to update
          </Button>
        </div>
      )}
      <Hint>
        In an app with a service worker, this shows when its files are cached, and offers the new
        version after each deploy.
      </Hint>
    </div>
  );
}
