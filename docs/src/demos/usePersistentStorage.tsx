import { useState } from "react";
import { usePersistentStorage } from "@luffyts/react-honey-hooks";
import { Button, Pill, Readout } from "../components/demo";

function megabytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** The "offline mode" settings of a field-service app, which needs its data kept on the device. */
export default function UsePersistentStorageDemo() {
  const { supported, persisted, usage, quota, request } = usePersistentStorage();
  const [refused, setRefused] = useState(false);

  if (!supported) {
    return (
      <div className="demo-stack">
        <Readout label="Offline data">
          <Pill tone="danger">Not supported</Pill>
        </Readout>
        <p>This browser can't keep data on the device for sure.</p>
      </div>
    );
  }

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Offline data">
          {persisted === null ? (
            <Pill>Checking…</Pill>
          ) : persisted ? (
            <Pill tone="success">Kept on this device</Pill>
          ) : (
            <Pill tone="warning">May be cleared when space runs low</Pill>
          )}
        </Readout>
        <Readout label="Storage used">
          {usage === null || quota === null
            ? "Checking…"
            : `${megabytes(usage)} of ${megabytes(quota)}`}
        </Readout>
      </div>
      {persisted === false && (
        <Button
          variant="primary"
          onClick={() => {
            void request().then((granted) => {
              setRefused(!granted);
            });
          }}
        >
          Keep offline data on this device
        </Button>
      )}
      {refused && (
        <div className="demo-callout">
          <p>
            The browser said no for now. Browsers decide by how much a site is used, or whether it's
            installed.
          </p>
        </div>
      )}
    </div>
  );
}
