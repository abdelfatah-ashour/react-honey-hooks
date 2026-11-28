import { useState } from "react";
import { useDraft } from "react-honey-hooks";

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
      onSubmit={(event) => {
        event.preventDefault();
        setSent(ticket.subject || "(no subject)");
        clear();
      }}
    >
      {restored && (
        <div role="status" className="alert alert--info margin-bottom--sm">
          We restored the ticket you hadn't sent.{" "}
          <button type="button" className="button button--link" onClick={clear}>
            Discard it
          </button>
        </div>
      )}
      <label style={{ display: "block" }}>
        Subject
        <input
          className="margin-left--sm"
          value={ticket.subject}
          onChange={(event) => {
            setTicket((previous) => ({ ...previous, subject: event.target.value }));
          }}
        />
      </label>
      <label style={{ display: "block" }} className="margin-top--sm">
        Details
        <textarea
          className="margin-left--sm"
          value={ticket.details}
          onChange={(event) => {
            setTicket((previous) => ({ ...previous, details: event.target.value }));
          }}
        />
      </label>
      <p className="margin-top--sm">
        {savedAt === null
          ? "Draft not saved"
          : `Draft saved at ${new Date(savedAt).toLocaleTimeString()}`}
      </p>
      <button type="submit" className="button button--primary button--sm">
        Send ticket
      </button>
      {sent !== null && <p>Sent “{sent}”.</p>}
      <p className="margin-top--sm">Type something, then reload the page.</p>
    </form>
  );
}
