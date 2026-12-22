# `useDatabase`

```ts
function useDatabase<R extends DatabaseRecords>(schema: DatabaseSchema<R>): DatabaseHandle<R>;

interface DatabaseSchema<R> {
  readonly name: string;
  readonly version: number; // raise it whenever the tables change
  readonly tables: { readonly [N in keyof R]: TableSchema<R[N]> };
}

interface TableSchema<T> {
  readonly key: KeyOf<T>; // a field holding a string, number or Date
  readonly indexes?: readonly KeyOf<T>[];
}

type DatabaseHandle<R> = { readonly [N in keyof R]: Table<R[N]> } & {
  readonly status: "opening" | "open" | "blocked" | "error";
  readonly error: Error | undefined;
};

interface Table<T> {
  readonly get: (key: T[KeyOf<T>]) => Promise<T | undefined>;
  readonly getAll: () => Promise<T[]>;
  readonly count: () => Promise<number>;
  readonly put: (record: T) => Promise<T[KeyOf<T>]>;
  readonly delete: (key: T[KeyOf<T>]) => Promise<void>;
  readonly clear: () => Promise<void>;
  readonly where: <F extends KeyOf<T>>(field: F) => TableWhere<T, T[F]>;
}

interface TableWhere<T, V> {
  readonly equals: (value: V) => TableQuery<T>;
  readonly between: (lower: V, upper: V) => TableQuery<T>; // both included
}

interface TableQuery<T> {
  readonly toArray: () => Promise<T[]>;
  readonly count: () => Promise<number>;
}
```

A typed IndexedDB database in one hook, for offline data such as catalogs, orders or visits. Pass
the record type of each table and the schema: it opens the database, creating or upgrading it,
and returns its tables with `status` and `error`. The key and indexes must be fields of the record
type holding strings, numbers or `Date`s, and `status` and `error` can't name a table.

Each table has `get`, `getAll`, `count`, `put`, `delete`, `clear`, and `where(field)` with `equals`
and `between` on the primary key or an index. A query on any other field rejects, saying which
index to add. Writes resolve once committed. Tables can be used before the database is open:
calls wait for it.

`status` is `"opening"`, then `"open"`, or `"error"` with the reason, such as where there is no
IndexedDB, where every table call rejects with that error instead of throwing. `"blocked"` means a
new version waits for another tab, running older code, to close the database. Raise `version`
whenever the tables change: new tables and indexes are added, keeping the data, and an older
connection closes itself so it doesn't block the upgrade. Every component using the same name and
version shares one connection and the same table objects, and the schema is read once, so an
inline object each render is fine. During server rendering `status` is `"opening"`.

## Example

```tsx
import { useEffect, useState } from "react";
import { useDatabase } from "@luffyts/react-honey-hooks";

interface Job {
  id: number;
  customer: string;
  status: "open" | "done";
}

function OpenJobs() {
  const db = useDatabase<{ jobs: Job }>({
    name: "field-service",
    version: 1,
    tables: { jobs: { key: "id", indexes: ["status"] } },
  });
  const [jobs, setJobs] = useState<Job[]>([]);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (db.status === "open") void db.jobs.where("status").equals("open").toArray().then(setJobs);
  }, [db, version]);

  const finish = async (job: Job) => {
    await db.jobs.put({ ...job, status: "done" });
    setVersion((count) => count + 1);
  };

  if (db.status === "error") return <p>Can't store jobs on this device: {db.error?.message}</p>;
  return (
    <ul>
      {jobs.map((job) => (
        <li key={job.id}>
          {job.customer} <button onClick={() => void finish(job)}>Done</button>
        </li>
      ))}
    </ul>
  );
}
```
