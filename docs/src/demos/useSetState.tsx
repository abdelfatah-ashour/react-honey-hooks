import { useSetState } from "@luffyts/react-honey-hooks";
import { Button, Field, Readout } from "../components/demo";

/** A contact form whose fields each update their own key and leave the rest alone. */
export default function UseSetStateDemo() {
  const [contact, setContact] = useSetState({ name: "", email: "" });

  return (
    <div className="demo-stack">
      <div className="demo-row demo-row--end">
        <Field label="Name">
          <input
            value={contact.name}
            onChange={(event) => {
              setContact({ name: event.target.value });
            }}
          />
        </Field>
        <Field label="Email">
          <input
            value={contact.email}
            onChange={(event) => {
              setContact({ email: event.target.value });
            }}
          />
        </Field>
        <Button
          variant="outline"
          onClick={() => {
            setContact({ email: "" });
          }}
        >
          Clear email
        </Button>
      </div>
      <Readout label="Contact card">
        {contact.name || "No name"} · {contact.email || "no email"}
      </Readout>
    </div>
  );
}
