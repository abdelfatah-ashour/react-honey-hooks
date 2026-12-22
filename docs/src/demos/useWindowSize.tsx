import { useWindowSize } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/** Shows the window's size and orientation; resize the window to watch them change. */
export default function UseWindowSizeDemo() {
  const { width, height } = useWindowSize();

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Window size">
          {width} × {height} px
        </Readout>
        <Pill tone="info">{width >= height ? "Landscape" : "Portrait"}</Pill>
      </div>
      <Hint>Resize your browser window to see the size update.</Hint>
    </div>
  );
}
