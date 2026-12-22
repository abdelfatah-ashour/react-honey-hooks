import { useEffect, useState } from "react";
import { useDatabase } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "vitest-browser-react";

interface Job {
  id: number;
  site: string;
  day: number;
}

const names: string[] = [];

/** A database name of its own for each test, deleted afterwards: real IndexedDB persists. */
function freshName() {
  const name = `e2e-jobs-${String(Math.random()).slice(2)}`;
  names.push(name);
  return name;
}

afterEach(async () => {
  await cleanup();
  await Promise.all(
    names.splice(0).map(
      (name) =>
        new Promise((resolve) => {
          // Open connections close themselves when the database is deleted.
          const request = indexedDB.deleteDatabase(name);
          request.onsuccess = resolve;
          request.onerror = resolve;
        }),
    ),
  );
});

function JobList({ name, version = 1 }: { name: string; version?: number }) {
  const db = useDatabase<{ jobs: Job }>({
    name,
    version,
    tables: { jobs: { key: "id", indexes: version > 1 ? ["site", "day"] : ["site"] } },
  });
  const [depot, setDepot] = useState<string>("…");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (db.status !== "open") return;
    void db.jobs
      .where("site")
      .equals("depot")
      .toArray()
      .then((jobs) => {
        setDepot(jobs.map((job) => String(job.id)).join(",") || "none");
      });
  }, [db, refresh]);
  return (
    <div>
      <p>Database: {db.status}</p>
      <p>Depot jobs: {depot}</p>
      <button
        onClick={() => {
          void db.jobs.put({ id: Date.now() % 1000, site: "depot", day: 1 }).then(() => {
            setRefresh((count) => count + 1);
          });
        }}
      >
        Add depot job
      </button>
    </div>
  );
}

describe("useDatabase in a real browser", () => {
  it("opens the database, and stores and finds records in real IndexedDB", async () => {
    const name = freshName();
    const screen = await render(<JobList name={name} />);
    await expect.element(screen.getByText("Database: open")).toBeVisible();
    await expect.element(screen.getByText("Depot jobs: none")).toBeVisible();

    await screen.getByRole("button", { name: "Add depot job" }).click();

    await expect.element(screen.getByText(/^Depot jobs: \d+$/)).toBeVisible();
  });

  it("keeps the data across a remount and an upgrade that adds an index", async () => {
    const name = freshName();
    const first = await render(<JobList name={name} />);
    await expect.element(first.getByText("Depot jobs: none")).toBeVisible();
    await first.getByRole("button", { name: "Add depot job" }).click();
    await expect.element(first.getByText(/^Depot jobs: \d+$/)).toBeVisible();
    await first.unmount();

    const second = await render(<JobList name={name} version={2} />);
    await expect.element(second.getByText("Database: open")).toBeVisible();
    await expect.element(second.getByText(/^Depot jobs: \d+$/)).toBeVisible();
  });
});
