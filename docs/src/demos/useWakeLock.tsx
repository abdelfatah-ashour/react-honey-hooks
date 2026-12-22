import { useWakeLock } from "@luffyts/react-honey-hooks";
import { Hint, List, Panel, Pill, Readout } from "../components/demo";

const steps = [
  "Melt 100 g butter with 3 tbsp honey.",
  "Stir in 200 g oats and a pinch of salt.",
  "Press into a tin and bake for 20 minutes at 180 °C.",
];

/** A recipe that can keep the screen from dimming while you cook from it. */
export default function UseWakeLockDemo() {
  const { active, supported, error, request, release } = useWakeLock();

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Panel title="Honey flapjacks">
          <List label="Steps" empty="No steps." ordered>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </List>
        </Panel>
      </div>
      {supported ? (
        <div className="demo-row">
          <label className="demo-check">
            <input
              type="checkbox"
              checked={active}
              onChange={() => void (active ? release() : request())}
            />
            Keep the screen on while cooking
          </label>
          <Readout label="Screen">
            <Pill tone={active ? "success" : "neutral"}>{active ? "Stays on" : "May sleep"}</Pill>
          </Readout>
        </div>
      ) : (
        <div className="demo-callout">
          <p>This browser can't keep the screen on.</p>
        </div>
      )}
      {error && (
        <div role="alert" className="demo-callout">
          <p>The browser refused to keep the screen on ({error.name}).</p>
        </div>
      )}
      <Hint>Tick the box, then leave this tab alone: the screen won't dim while it is ticked.</Hint>
    </div>
  );
}
