import { useRef, useState } from "react";
import { useEventListener } from "@luffyts/react-honey-hooks";
import { Button, Hint, Pill } from "../components/demo";

const sections = ["Using the hooks", "Your content", "Honey", "Changes to these terms", "Contact"];

/** Terms of service whose Accept button turns on once you have scrolled to the end. */
export default function UseEventListenerDemo() {
  const [readToEnd, setReadToEnd] = useState(false);
  const termsRef = useRef<HTMLDivElement>(null);
  useEventListener(
    "scroll",
    () => {
      const terms = termsRef.current;
      if (terms && terms.scrollTop + terms.clientHeight >= terms.scrollHeight - 1) {
        setReadToEnd(true);
      }
    },
    { target: termsRef, passive: true, enabled: !readToEnd },
  );

  return (
    <div className="demo-stack">
      <div
        ref={termsRef}
        role="region"
        aria-label="Terms of service"
        tabIndex={0}
        className="demo-scroll"
      >
        {sections.map((heading, index) => (
          <p key={heading}>
            <strong>{`${String(index + 1)}. ${heading}.`}</strong> These terms are only a demo, so
            there is nothing to agree to here.
          </p>
        ))}
      </div>
      <div className="demo-row">
        <Button variant="primary" disabled={!readToEnd}>
          Accept
        </Button>
        <Pill tone={readToEnd ? "success" : "warning"}>
          {readToEnd ? "Read to the end" : "Not read yet"}
        </Pill>
      </div>
      <Hint>Scroll the terms to the end to turn on Accept.</Hint>
    </div>
  );
}
