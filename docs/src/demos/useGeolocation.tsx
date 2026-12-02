import { useState } from "react";
import { useGeolocation } from "react-honey-hooks";

/** A "near me" search that asks for your position only when you click. */
export default function UseGeolocationDemo() {
  const [enabled, setEnabled] = useState(false);
  const { status, position, error } = useGeolocation({ enabled });

  let message: string;
  if (status === "unsupported") message = "This browser can't share your location.";
  else if (position) {
    const { latitude, longitude } = position.coords;
    message = `You're at ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } else if (status === "error") {
    message =
      error?.code === 1 ? "You chose not to share your location." : "Couldn't find your location.";
  } else if (status === "pending") message = "Finding you…";
  else message = "Not asked yet";

  return (
    <div>
      <p role="status">{message}</p>
      <button
        type="button"
        className="button button--primary button--sm"
        disabled={enabled}
        onClick={() => {
          setEnabled(true);
        }}
      >
        Show my location
      </button>
      <p className="margin-top--sm">Your browser asks first, and nothing leaves this page.</p>
    </div>
  );
}
