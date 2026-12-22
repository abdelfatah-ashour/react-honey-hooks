# `useDraft`

```ts
function useDraft<T>(
  key: string,
  initialValue: T,
  options?: DraftOptions,
): readonly [T, SetDraft<T>, DraftState];

type SetDraft<T> = (value: T | ((previous: T) => T)) => void;

interface DraftOptions {
  saveDelayMs?: number; // default 500
}

interface DraftState {
  readonly restored: boolean;
  readonly savedAt: number | null; // milliseconds since the epoch
  readonly clear: () => void;
}
```

Autosaves a form draft so a reload, a crash or a closed tab doesn't lose it. Like `useState`, it
returns the draft and a setter, and saves the draft as JSON in `localStorage` under `key` once
changes pause for `saveDelayMs`. A pending save happens straight away when the page is left or
hidden, when `key` changes (under the key it was typed for) and when the component unmounts.

On mount, a draft saved earlier comes back, with `restored` true until it is edited; `savedAt`
says when the draft was last saved. Call `clear()` after submitting to drop the draft and any
pending save and go back to `initialValue`. `saveDelayMs` follows the rate-limit delay rule: 0 or
less (or `NaN`) saves once the current task ends, and `Infinity` saves only when the page is left
or hidden, `key` changes or the component unmounts. Invalid saved text counts as no draft.
`setDraft` and `clear` keep their identity. During server rendering the draft is `initialValue`
and not restored.

## Example

```tsx
import { useDraft } from "@luffyts/react-honey-hooks";

function VisitReport({ visitId, onSend }: { visitId: string; onSend: (report: string) => void }) {
  const [report, setReport, { restored, clear }] = useDraft(`visit-report:${visitId}`, "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend(report);
        clear();
      }}
    >
      {restored && <p>We restored the report you hadn't sent.</p>}
      <textarea
        value={report}
        onChange={(event) => {
          setReport(event.target.value);
        }}
      />
      <button type="submit">Send report</button>
    </form>
  );
}
```
