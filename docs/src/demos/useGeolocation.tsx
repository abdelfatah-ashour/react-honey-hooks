import { useState } from "react";
import { useGeolocation } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

/** A "near me" search that asks for your position only when you click. */
export default function UseGeolocationDemo() {
  const [enabled, setEnabled] = useState(false);
  const { status, position, error } = useGeolocation({ enabled });

  let location: string;
  if (status === "unsupported") location = "This browser can't share it";
  else if (position) {
    const { latitude, longitude } = position.coords;
    location = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
  } else if (status === "error") {
    location = error?.code === 1 ? "You chose not to share it" : "Couldn't find it";
  } else if (status === "pending") location = "Finding you…";
  else location = "Not asked yet";

  return (
    <div className="demo-stack">
      <Readout label="Your location">{location}</Readout>
      <Button
        variant="primary"
        disabled={enabled}
        onClick={() => {
          setEnabled(true);
        }}
      >
        Show my location
      </Button>
      <Hint>Your browser asks first, and nothing leaves this page.</Hint>
    </div>
  );
}
