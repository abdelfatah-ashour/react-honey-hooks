import { useRef } from "react";
import { useFocusWithin } from "@luffyts/react-honey-hooks";
import { Field, Hint, List, Panel } from "../components/demo";

/** A sign-up form that shows the password rules only while you are in a password field. */
export default function UseFocusWithinDemo() {
  const passwordsRef = useRef<HTMLElement>(null);
  const focused = useFocusWithin(passwordsRef);

  return (
    <form
      className="demo-stack"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <Field label="Email">
        <input type="email" autoComplete="off" />
      </Field>
      <div className="demo-wide">
        <Panel ref={passwordsRef} title="Choose a password">
          <div className="demo-row">
            <Field label="Password">
              <input type="password" autoComplete="new-password" />
            </Field>
            <Field label="Confirm password">
              <input type="password" autoComplete="new-password" />
            </Field>
          </div>
          {focused && (
            <List label="Password rules" empty="">
              <li>At least 12 characters</li>
              <li>Not the same as your email</li>
            </List>
          )}
        </Panel>
      </div>
      <Hint>Click a password field, then Tab to the other one: the rules stay.</Hint>
    </form>
  );
}
