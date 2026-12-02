import { useScreenOrientation } from "react-honey-hooks";

/** Shows the screen's orientation type and angle; turn a phone to watch them change. */
export default function UseScreenOrientationDemo() {
  const { type, angle } = useScreenOrientation();

  return (
    <div>
      <span className="badge badge--primary">
        {type.startsWith("portrait") ? "Portrait" : "Landscape"}
      </span>
      <dl className="margin-top--sm">
        <dt>Type</dt>
        <dd data-testid="type">{type}</dd>
        <dt>Angle</dt>
        <dd data-testid="angle">{angle}°</dd>
      </dl>
      <p>
        Rotate your phone or tablet to see it update. On a computer, open your browser's devtools,
        turn on device mode and rotate the emulated device.
      </p>
    </div>
  );
}
