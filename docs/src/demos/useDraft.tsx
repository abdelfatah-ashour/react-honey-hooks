import { useState } from "react";
import { useDraft } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, Pill } from "../components/demo";

interface Ticket {
  subject: string;
  details: string;
}

const blank: Ticket = { subject: "", details: "" };

/** A support ticket form that keeps its draft through reloads, until it is sent. */
export default function UseDraftDemo() {
  const [ticket, setTicket, { restored, savedAt, clear }] = useDraft("demo-support-ticket", blank);
  const [sent, setSent] = useState<string | null>(null);

  return (
    <form
      className="demo-stack"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(ticket.subject || "(no subject)");
        clear();
      }}
    >
      {restored && (
        <div role="status" className="demo-callout demo-row">
          <p>We restored the ticket you hadn't sent.</p>
          <Button variant="outline" onClick={clear}>
            Discard it
          </Button>
        </div>
      )}
      <Field label="Subject">
        <input
          value={ticket.subject}
          onChange={(event) => {
            setTicket((previous) => ({ ...previous, subject: event.target.value }));
          }}
        />
      </Field>
      <div className="demo-wide">
        <Field label="Details">
          <textarea
            rows={3}
            value={ticket.details}
            onChange={(event) => {
              setTicket((previous) => ({ ...previous, details: event.target.value }));
            }}
          />
        </Field>
      </div>
      <div className="demo-row">
        <Button type="submit" variant="primary">
          Send ticket
        </Button>
        <Pill tone={savedAt === null ? "neutral" : "success"}>
          {savedAt === null
            ? "Draft not saved"
            : `Draft saved at ${new Date(savedAt).toLocaleTimeString()}`}
        </Pill>
      </div>
      {sent !== null && (
        <div className="demo-callout">
          <p>Sent “{sent}”.</p>
        </div>
      )}
      <Hint>Type something, then reload the page.</Hint>
    </form>
  );
}
