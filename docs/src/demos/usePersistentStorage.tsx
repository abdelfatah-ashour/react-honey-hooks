import { useState } from "react";
import { usePersistentStorage } from "react-honey-hooks";

function megabytes(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** The "offline mode" settings of a field-service app, which needs its data kept on the device. */
export default function UsePersistentStorageDemo() {
  const { supported, persisted, usage, quota, request } = usePersistentStorage();
  const [refused, setRefused] = useState(false);

  if (!supported) return <p role="status">This browser can't keep data on the device for sure.</p>;

  return (
    <div>
      <p role="status">
        {persisted === null
          ? "Checking storage…"
          : persisted
            ? "Offline data is kept on this device"
            : "The browser may clear offline data when space runs low"}
      </p>
      {usage !== null && quota !== null && (
        <p>
          Using {megabytes(usage)} of {megabytes(quota)}
        </p>
      )}
      {persisted === false && (
        <button
          type="button"
          className="button button--primary button--sm"
          onClick={() => {
            void request().then((granted) => {
              setRefused(!granted);
            });
          }}
        >
          Keep offline data on this device
        </button>
      )}
      {refused && (
        <p className="margin-top--sm">
          The browser said no for now. Browsers decide by how much a site is used, or whether it's
          installed.
        </p>
      )}
    </div>
  );
}
