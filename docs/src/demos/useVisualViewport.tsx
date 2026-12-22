import { useVisualViewport } from "@luffyts/react-honey-hooks";
import { Field, Hint, Pill, Readout } from "../components/demo";

/** Shows the part of the page in view; pinch-zoom on a phone, or resize the window, to watch. */
export default function UseVisualViewportDemo() {
  const { width, height, offsetTop, offsetLeft, scale } = useVisualViewport();
  const zoomed = scale > 1;

  return (
    <div className="demo-stack">
      <Pill tone={zoomed ? "warning" : "neutral"}>
        {zoomed ? `Zoomed ${scale.toFixed(1)}×` : "Not zoomed"}
      </Pill>
      <div className="demo-row">
        <Readout label="Visible area">
          {Math.round(width)} × {Math.round(height)} px
        </Readout>
        <Readout label="Offset">
          {Math.round(offsetLeft)}, {Math.round(offsetTop)} px
        </Readout>
      </div>
      <Field label="Type here">
        <input type="text" placeholder="Tap to open the keyboard" />
      </Field>
      <Hint>
        Resize your browser window, or on a phone pinch to zoom, pan, or tap the field to open the
        keyboard.
      </Hint>
    </div>
  );
}
