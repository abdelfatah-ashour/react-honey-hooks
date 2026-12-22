import { useEffect, useState } from "react";
import { useDatabase } from "@luffyts/react-honey-hooks";
import { Button, Field, Hint, List, Readout } from "../components/demo";

interface Job {
  id: number;
  customer: string;
  status: "open" | "done";
}

/** A field engineer's job list, stored on the device so it works with no signal. */
export default function UseDatabaseDemo() {
  const db = useDatabase<{ jobs: Job }>({
    name: "demo-field-jobs",
    version: 1,
    tables: { jobs: { key: "id", indexes: ["status"] } },
  });
  const [customer, setCustomer] = useState("");
  const [open, setOpen] = useState<Job[]>([]);
  const [done, setDone] = useState(0);

  /** Bumped after each write, to read the jobs again. */
  const [version, setVersion] = useState(0);
  const reload = () => {
    setVersion((count) => count + 1);
  };

  useEffect(() => {
    if (db.status !== "open") return;
    void db.jobs.where("status").equals("open").toArray().then(setOpen);
    void db.jobs.where("status").equals("done").count().then(setDone);
  }, [db, version]);

  if (db.status === "error") {
    return (
      <div className="demo-stack">
        <div role="alert" className="demo-callout">
          <p>This browser can't store jobs: {db.error?.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="demo-stack">
      <form
        className="demo-row demo-row--end"
        onSubmit={(event) => {
          event.preventDefault();
          if (!customer.trim()) return;
          void db.jobs
            .put({ id: Date.now(), customer: customer.trim(), status: "open" })
            .then(reload);
          setCustomer("");
        }}
      >
        <Field label="Customer">
          <input
            value={customer}
            onChange={(event) => {
              setCustomer(event.target.value);
            }}
          />
        </Field>
        <Button type="submit" variant="primary">
          Add job
        </Button>
      </form>
      <Readout label="Jobs">
        {db.status === "open"
          ? `${String(open.length)} open, ${String(done)} done`
          : "Opening the job list…"}
      </Readout>
      <List label="Open jobs" empty="No open jobs">
        {open.map((job) => (
          <li key={job.id}>
            {job.customer}
            <span className="demo-list__actions">
              <Button
                variant="outline"
                aria-label={`Mark ${job.customer} done`}
                onClick={() => void db.jobs.put({ ...job, status: "done" }).then(reload)}
              >
                Done
              </Button>
            </span>
          </li>
        ))}
      </List>
      <Hint>Jobs are kept in IndexedDB: reload the page and they're still here.</Hint>
    </div>
  );
}
