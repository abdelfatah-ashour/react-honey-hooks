import { useRef, useState } from "react";
import { useLongPress } from "@luffyts/react-honey-hooks";
import { Button, Hint, Readout } from "../components/demo";

type Status = "idle" | "tooSoon" | "deleted";

/** Hold-to-delete: a quick click only explains, so a slip can't delete the draft. */
export default function UseLongPressDemo() {
  const [status, setStatus] = useState<Status>("idle");
  const buttonRef = useRef<HTMLButtonElement>(null);
  useLongPress(
    buttonRef,
    () => {
      setStatus("deleted");
    },
    { delayMs: 600, enabled: status !== "deleted" },
  );

  return (
    <div className="demo-stack">
      <Readout label="Draft">{status === "deleted" ? "Deleted" : "Saved"}</Readout>
      <div className="demo-row">
        <Button
          ref={buttonRef}
          variant="danger"
          disabled={status === "deleted"}
          onClick={() => {
            setStatus("tooSoon");
          }}
        >
          Hold to delete
        </Button>
        <Button
          variant="outline"
          disabled={status !== "deleted"}
          onClick={() => {
            setStatus("idle");
          }}
        >
          Restore
        </Button>
      </div>
      {status === "tooSoon" && (
        <p role="alert" className="demo-callout">
          Keep holding to delete.
        </p>
      )}
      <Hint>Hold the button down to delete the draft. A quick click won't.</Hint>
    </div>
  );
}
