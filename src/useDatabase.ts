import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { connect, type DatabaseSchema, type Tables } from "./indexedDatabase";
import { toError } from "./run";

export type DatabaseStatus = "opening" | "open" | "blocked" | "error";

export interface DatabaseState {
  readonly status: DatabaseStatus;
  /** Why the database couldn't open, when `status` is `"error"`. */
  readonly error: Error | undefined;
}

/**
 * The record type of each table, by table name. `status` and `error` are the hook's own fields,
 * so they can't name a table.
 */
export type DatabaseRecords = Record<string, object> & {
  readonly status?: never;
  readonly error?: never;
};

/** The typed tables of the database, by name, with its status. */
export type DatabaseHandle<R> = Tables<R> & DatabaseState;

interface Settled {
  connection: object;
  status: "open" | "error";
  error?: Error;
}

function getServerBlocked(): boolean {
  return false;
}

/**
 * A typed IndexedDB database in one hook, for offline data such as catalogs, orders or visits:
 * pass the record type of each table and the schema, and it opens (and creates or upgrades) the
 * database and returns its tables with `status` and `error`.
 *
 * ```ts
 * const shop = useDatabase<{ products: Product }>({
 *   name: "shop",
 *   version: 1,
 *   tables: { products: { key: "id", indexes: ["category"] } },
 * });
 * await shop.products.where("category").equals("tea").toArray();
 * ```
 *
 * Each table has `get`, `getAll`, `count`, `put`, `delete`, `clear`, and `where(field)` with
 * `equals` and `between` (inclusive) on the primary key or an index; a query on any other field
 * rejects, saying which index to add. Writes resolve once committed. The key and indexes must
 * be fields of the record type holding strings, numbers or `Date`s, and `status` and `error`
 * can't name a table.
 *
 * `status` is `"opening"`, then `"open"`, or `"error"` with the reason, such as where there is
 * no IndexedDB, where every table call rejects with that error instead of throwing.
 * `"blocked"` means a new version waits for another tab, running older code, to close the
 * database. Raise `version` whenever the tables change: new tables and indexes are added,
 * keeping the data, and an older connection closes itself so it doesn't block the upgrade.
 *
 * Every component using the same name and version shares one connection and the same table
 * objects, and the schema is read once, so passing an inline object each render is fine.
 * Tables can be used before the database is open: calls wait for it. During server rendering
 * `status` is `"opening"`.
 *
 * @see https://abdelfatah-ashour.github.io/react-honey-hooks/docs/hooks/useDatabase
 */
export function useDatabase<R extends DatabaseRecords>(
  schema: DatabaseSchema<R>,
): DatabaseHandle<R> {
  const connection = connect(schema);
  const [settled, setSettled] = useState<Settled | null>(null);
  const blocked = useSyncExternalStore(
    connection.subscribeBlocked,
    connection.isBlocked,
    getServerBlocked,
  );

  useEffect(() => {
    let current = true;
    connection.open().then(
      () => {
        if (current) setSettled({ connection, status: "open" });
      },
      (thrown: unknown) => {
        if (current) setSettled({ connection, status: "error", error: toError(thrown) });
      },
    );
    return () => {
      current = false;
    };
  }, [connection]);

  const result = settled?.connection === connection ? settled : null;
  const status = result?.status ?? (blocked ? "blocked" : "opening");
  const error = result?.error;
  return useMemo(() => ({ ...connection.tables, status, error }), [connection, status, error]);
}
