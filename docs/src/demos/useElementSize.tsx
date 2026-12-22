import { useRef, useState } from "react";
import { useElementSize } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout, Surface } from "../components/demo";

/** A box that reports its own size; drag its corner or use the buttons to resize it. */
export default function UseElementSizeDemo() {
  const [boxWidth, setBoxWidth] = useState(240);
  const ref = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(ref, { box: "border-box" });

  /** Sets the box's width, dropping any size the reader gave it by dragging its corner. */
  const resizeTo = (next: number) => {
    ref.current?.style.removeProperty("width");
    ref.current?.style.removeProperty("height");
    setBoxWidth(next);
  };

  return (
    <div className="demo-stack">
      <Surface
        ref={ref}
        label="Resizable box"
        className="demo-resizable"
        style={{ "--demo-box-width": `${String(boxWidth)}px` }}
      >
        <Readout label="Size">
          {Math.round(width)} × {Math.round(height)} px
        </Readout>
      </Surface>
      <div className="demo-row">
        <Button
          disabled={boxWidth <= 120}
          onClick={() => {
            resizeTo(boxWidth - 120);
          }}
        >
          Narrower
        </Button>
        <Button
          disabled={boxWidth >= 360}
          onClick={() => {
            resizeTo(boxWidth + 120);
          }}
        >
          Wider
        </Button>
      </div>
      <Hint>Drag the box's bottom-right corner to resize it freely.</Hint>
    </div>
  );
}
