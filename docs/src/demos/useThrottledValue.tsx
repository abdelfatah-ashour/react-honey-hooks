import { useState } from "react";
import { useThrottledValue } from "@luffyts/react-honey-hooks";
import { Field, Hint, Readout } from "../components/demo";

/** A live preview that redraws at most twice a second, however fast you type. */
export default function UseThrottledValueDemo() {
  const [message, setMessage] = useState("");
  const preview = useThrottledValue(message, 500);

  return (
    <div className="demo-stack">
      <div className="demo-wide">
        <Field label="Message">
          <textarea
            rows={3}
            value={message}
            onChange={(event) => {
              setMessage(event.target.value);
            }}
          />
        </Field>
      </div>
      <Readout label="Preview">{preview || "Nothing to preview"}</Readout>
      <Hint>Type fast: the preview updates at most every 0.5 s.</Hint>
    </div>
  );
}
