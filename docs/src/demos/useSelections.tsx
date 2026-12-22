import { useSelections } from "@luffyts/react-honey-hooks";
import { List, Readout } from "../components/demo";

const emails = [
  { id: 1, subject: "Your invoice" },
  { id: 2, subject: "Lunch on Friday?" },
  { id: 3, subject: "Release notes" },
];

/** An inbox with a checkbox per email and a select-all box that is partly checked in between. */
export default function UseSelectionsDemo() {
  const { selected, isSelected, toggle, toggleAll, allSelected, partiallySelected } = useSelections(
    emails,
    { getKey: (email) => email.id },
  );

  return (
    <div className="demo-stack">
      <label className="demo-check">
        <input
          type="checkbox"
          checked={allSelected}
          ref={(box) => {
            if (box) box.indeterminate = partiallySelected;
          }}
          onChange={toggleAll}
        />
        <strong>Select all</strong>
      </label>
      <List label="Inbox" empty="No emails">
        {emails.map((email) => (
          <li key={email.id}>
            <label className="demo-check">
              <input
                type="checkbox"
                checked={isSelected(email)}
                onChange={() => {
                  toggle(email);
                }}
              />
              {email.subject}
            </label>
          </li>
        ))}
      </List>
      <Readout label="Selected">
        {selected.length === 0 ? "None" : `${String(selected.length)} of ${String(emails.length)}`}
      </Readout>
    </div>
  );
}
