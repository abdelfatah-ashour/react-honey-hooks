import { useLocalStorage } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Readout } from "../components/demo";

/** A greeting that remembers your name after a reload, and in other tabs, until you clear it. */
export default function UseLocalStorageDemo() {
  const [name, setName, forget] = useLocalStorage("react-honey-hooks-docs:name", "");

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Field label="Your name">
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </Field>
        <Button variant="outline" onClick={forget}>
          Forget me
        </Button>
      </div>
      <Readout label="Greeting">Hello, {name || "stranger"}!</Readout>
      <Hint>Reload the page or open it in another tab: your name stays.</Hint>
    </div>
  );
}
