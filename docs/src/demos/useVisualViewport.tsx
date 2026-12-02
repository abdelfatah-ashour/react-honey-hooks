import { useVisualViewport } from "react-honey-hooks";

/** Shows the part of the page in view; pinch-zoom on a phone, or resize the window, to watch. */
export default function UseVisualViewportDemo() {
  const { width, height, offsetTop, offsetLeft, scale } = useVisualViewport();
  const zoomed = scale > 1;

  return (
    <div>
      <span className={`badge ${zoomed ? "badge--warning" : "badge--primary"}`}>
        {zoomed ? `Zoomed ${scale.toFixed(1)}×` : "Not zoomed"}
      </span>
      <dl className="margin-top--sm">
        <dt>Visible area</dt>
        <dd role="status">
          {Math.round(width)} × {Math.round(height)} px
        </dd>
        <dt>Offset from the layout viewport</dt>
        <dd>
          {Math.round(offsetLeft)}, {Math.round(offsetTop)} px
        </dd>
      </dl>
      <p>
        Resize your browser window, or on a phone pinch to zoom, pan, or tap a text field to open
        the keyboard.
      </p>
      <input type="text" aria-label="Type here" placeholder="Tap to open the keyboard" />
    </div>
  );
}
