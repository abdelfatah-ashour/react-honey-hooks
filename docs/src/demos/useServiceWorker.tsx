import { useServiceWorker } from "react-honey-hooks";

/** The banner an offline-first app shows about its service worker. */
export default function UseServiceWorkerDemo() {
  const { supported, offlineReady, updateAvailable, update } = useServiceWorker();

  if (!supported) {
    return <p role="status">This browser has no service workers, so the app needs the network.</p>;
  }

  return (
    <div>
      <p role="status">
        {offlineReady
          ? "Ready to work offline"
          : "This page has no service worker, so it isn't cached for offline use"}
      </p>
      {updateAvailable && (
        <div role="alert" className="alert alert--info">
          A new version is available.{" "}
          <button type="button" className="button button--primary button--sm" onClick={update}>
            Reload to update
          </button>
        </div>
      )}
      <p className="margin-top--sm">
        In an app with a service worker, this shows when its files are cached, and offers the new
        version after each deploy.
      </p>
    </div>
  );
}
