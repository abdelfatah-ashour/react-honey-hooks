import { useEffect, useState } from "react";
import { usePageVisibility } from "@luffyts/react-honey-hooks";
import { Hint, Pill, Readout } from "../components/demo";

/** A video that pauses while you're on another tab, so its watch time only counts while seen. */
export default function UsePageVisibilityDemo() {
  const visible = usePageVisibility();
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const id = setInterval(() => {
      setSeconds((count) => count + 1);
    }, 1000);
    return () => {
      clearInterval(id);
    };
  }, [visible]);

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Readout label="Video">
          <Pill tone={visible ? "success" : "neutral"}>{visible ? "Playing" : "Paused"}</Pill>
        </Readout>
        <Readout label="Watched for" role="timer">
          {seconds}s
        </Readout>
      </div>
      <Hint>
        Switch to another tab for a while, then come back: the count paused while you were away.
      </Hint>
    </div>
  );
}
