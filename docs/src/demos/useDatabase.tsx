import { useEffect, useState } from "react";
import { useDatabase } from "react-honey-hooks";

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
    return <p role="alert">This browser can't store jobs: {db.error?.message}</p>;
  }

  return (
    <div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!customer.trim()) return;
          void db.jobs
            .put({ id: Date.now(), customer: customer.trim(), status: "open" })
            .then(reload);
          setCustomer("");
        }}
      >
        <label>
          Customer{" "}
          <input
            value={customer}
            onChange={(event) => {
              setCustomer(event.target.value);
            }}
          />
        </label>{" "}
        <button type="submit" className="button button--primary button--sm">
          Add job
        </button>
      </form>
      <p role="status" className="margin-top--sm">
        {db.status === "open"
          ? `${String(open.length)} open, ${String(done)} done`
          : "Opening the job list…"}
      </p>
      <ul aria-label="Open jobs">
        {open.map((job) => (
          <li key={job.id}>
            {job.customer}{" "}
            <button
              type="button"
              className="button button--link"
              onClick={() => void db.jobs.put({ ...job, status: "done" }).then(reload)}
            >
              Mark {job.customer} done
            </button>
          </li>
        ))}
      </ul>
      <p>Jobs are kept in IndexedDB: reload the page and they're still here.</p>
    </div>
  );
}
