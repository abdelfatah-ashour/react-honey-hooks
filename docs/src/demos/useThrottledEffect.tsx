import { useState } from "react";
import { useThrottledEffect } from "@luffyts/react-honey-hooks";
import { Field, Hint, Readout } from "../components/demo";

/** A volume setting saved at most once a second while you move the slider. */
export default function UseThrottledEffectDemo() {
  const [volume, setVolume] = useState(50);
  const [saves, setSaves] = useState<{ count: number; last: number | null }>({
    count: 0,
    last: null,
  });

  // Stands in for a request to your server.
  useThrottledEffect(
    () => {
      setSaves((current) => ({ count: current.count + 1, last: volume }));
    },
    [volume],
    1000,
  );

  return (
    <div className="demo-stack">
      <Field label="Volume">
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(event) => {
            setVolume(Number(event.target.value));
          }}
        />
      </Field>
      <div className="demo-row">
        <Readout label="Volume now">{volume}</Readout>
        <Readout label="Last saved">{saves.last ?? "Nothing yet"}</Readout>
        <Readout label="Saves">{saves.count}</Readout>
      </div>
      <Hint>
        Drag the slider or use the arrow keys: the first change saves at once, then the latest value
        saves at most once a second.
      </Hint>
    </div>
  );
}
