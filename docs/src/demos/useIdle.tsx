import { useIdle } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/** Asks "are you still there?" after 3 seconds without any mouse, keyboard or touch activity. */
export default function UseIdleDemo() {
  const idle = useIdle(3000);

  return (
    <div className="demo-stack">
      <Readout label="Presence">
        <Pill tone={idle ? "neutral" : "success"}>{idle ? "Away" : "Active"}</Pill>
      </Readout>
      {idle ? (
        <div className="demo-callout">
          <p>
            <strong>Are you still there?</strong> Move the mouse or press a key.
          </p>
        </div>
      ) : (
        <Hint>Keep your hands off the mouse and keyboard for 3 seconds.</Hint>
      )}
    </div>
  );
}
