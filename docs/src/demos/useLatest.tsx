import { useEffect, useRef, useState } from "react";
import { useLatest } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Pill, Readout } from "../components/demo";

const phases = {
  draft: { label: "Draft", tone: "neutral" },
  sending: { label: "Sending soon", tone: "warning" },
  sent: { label: "Sent", tone: "success" },
} as const;

/** "Undo send" style messaging: the message is read when the delay ends, so late edits go out. */
export default function UseLatestDemo() {
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<keyof typeof phases>("draft");
  const [sent, setSent] = useState<string | null>(null);
  const latestMessage = useLatest(message);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Message">
          <input
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
              if (phase === "sent") setPhase("draft");
            }}
          />
        </Field>
      </div>
      <div className="demo-row">
        <Button
          variant="primary"
          onClick={() => {
            clearTimeout(timer.current);
            setPhase("sending");
            timer.current = setTimeout(() => {
              setSent(latestMessage.current);
              setPhase("sent");
            }, 2000);
          }}
        >
          Send in 2 seconds
        </Button>
        <Pill tone={phases[phase].tone}>{phases[phase].label}</Pill>
      </div>
      <Readout label="Last sent">{sent ?? "Nothing yet"}</Readout>
      <Hint>Press Send, then keep typing: the message is read when the 2 seconds end.</Hint>
    </div>
  );
}
