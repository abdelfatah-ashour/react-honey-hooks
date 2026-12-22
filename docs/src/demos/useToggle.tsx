import { useToggle } from "@luffyts/react-honey-hooks";
import { Button } from "../components/demo";

/** A FAQ answer that opens with its question and closes with a button. */
export default function UseToggleDemo() {
  const [open, { toggle, setFalse }] = useToggle();

  return (
    <div className="demo-stack">
      <Button variant="outline" aria-expanded={open} onClick={toggle}>
        <span aria-hidden="true">{open ? "−" : "+"}</span> Do you ship abroad?
      </Button>
      {open && (
        <div className="demo-callout demo-row">
          <p>Yes, to over 40 countries.</p>
          <Button onClick={setFalse}>Close</Button>
        </div>
      )}
    </div>
  );
}
