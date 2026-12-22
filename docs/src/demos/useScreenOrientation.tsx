import { useScreenOrientation } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/** Shows the screen's orientation type and angle; turn a phone to watch them change. */
export default function UseScreenOrientationDemo() {
  const { type, angle } = useScreenOrientation();

  return (
    <div className="demo-stack">
      <Pill tone="info">{type.startsWith("portrait") ? "Portrait" : "Landscape"}</Pill>
      <div className="demo-row">
        <Readout label="Type">{type}</Readout>
        <Readout label="Angle">{angle}°</Readout>
      </div>
      <Hint>
        Rotate your phone or tablet to see it update. On a computer, open your browser's devtools,
        turn on device mode and rotate the emulated device.
      </Hint>
    </div>
  );
}
