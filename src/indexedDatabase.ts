/**
 * The IndexedDB engine behind `useDatabase`: opening and upgrading a database from its schema,
 * and the typed methods of each table. Internal: not exported from the package.
 */

/** The JavaScript values IndexedDB accepts as keys. */
export type Key = string | number | Date;

/** The fields of `T` whose values can be IndexedDB keys. */
export type KeyOf<T> = {
  [P in keyof T & string]: T[P] extends Key ? P : never;
}[keyof T & string];

/** One table's primary key and indexes: fields of its record type holding keys. */
export interface TableSchema<T> {
  readonly key: KeyOf<T>;
  readonly indexes?: readonly KeyOf<T>[];
}

/** A database's name, version and tables, for records of the types in `R`, by table. */
export interface DatabaseSchema<R> {
  /** The IndexedDB database name. */
  readonly name: string;
  /** Raise it whenever `tables` changes, so the browser adds the new tables and indexes. */
  readonly version: number;
  readonly tables: { readonly [N in keyof R]: TableSchema<R[N]> };
}

/** Records matching a `where` condition. */
export interface TableQuery<T> {
  /** The matching records, in the order of the field queried, then of primary key. */
  readonly toArray: () => Promise<T[]>;
  /** How many records match. */
  readonly count: () => Promise<number>;
}

/** The conditions on one field, from `where(field)`. */
export interface TableWhere<T, V> {
  /** Records whose field equals `value`. */
  readonly equals: (value: V) => TableQuery<T>;
  /** Records whose field is from `lower` to `upper`, both included. */
  readonly between: (lower: V, upper: V) => TableQuery<T>;
}

/** The typed methods of one table. */
export interface Table<T> {
  /** The record with this primary key, or `undefined`. */
  readonly get: (key: T[KeyOf<T>]) => Promise<T | undefined>;
  /** Every record, in primary key order. */
  readonly getAll: () => Promise<T[]>;
  /** How many records there are. */
  readonly count: () => Promise<number>;
  /** Adds the record, or replaces the one with its primary key; resolves to the key. */
  readonly put: (record: T) => Promise<T[KeyOf<T>]>;
  /** Removes the record with this primary key, if any. */
  readonly delete: (key: T[KeyOf<T>]) => Promise<void>;
  /** Removes every record. */
  readonly clear: () => Promise<void>;
  /**
   * Finds records by the primary key or an index; rejects when queried if `field` is neither.
   */
  readonly where: <F extends KeyOf<T>>(field: F) => TableWhere<T, T[F]>;
}

/** The tables of a database, by name. */
export type Tables<R> = { readonly [N in keyof R]: Table<R[N]> };

/** An open-on-demand connection to one database, shared by every hook using it. */
export interface Connection<R> {
  readonly tables: Tables<R>;
  /** Opens the database, once; a failed open is tried again on the next call. */
  readonly open: () => Promise<IDBDatabase>;
  /** Whether opening waits for other tabs to close an older version. */
  readonly isBlocked: () => boolean;
  /** Calls `onChange` when `isBlocked` changes, until the returned function. */
  readonly subscribeBlocked: (onChange: () => void) => () => void;
}

/** Resolves once `transaction` commits, or rejects if it fails or is aborted. */
function committed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => {
      resolve();
    };
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("IndexedDB transaction failed"));
    };
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("IndexedDB transaction was aborted"));
    };
  });
}

function promised<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error ?? new Error("IndexedDB request failed"));
    };
  });
}

/** Any schema's tables, untyped. */
type AnyTables = Readonly<Record<string, { key: string; indexes?: readonly string[] }>>;

/** Creates the stores and indexes the schema has and the database doesn't yet. */
function upgrade(database: IDBDatabase, transaction: IDBTransaction, tables: AnyTables) {
  for (const [name, schema] of Object.entries(tables)) {
    const store = database.objectStoreNames.contains(name)
      ? transaction.objectStore(name)
      : database.createObjectStore(name, { keyPath: schema.key });
    for (const index of schema.indexes ?? []) {
      if (!store.indexNames.contains(index)) store.createIndex(index, index);
    }
  }
}

function createConnection<R>(schema: DatabaseSchema<R>): Connection<R> {
  const tablesSchema = schema.tables as unknown as AnyTables;
  let connection: Promise<IDBDatabase> | undefined;
  let blocked = false;
  const blockedListeners = new Set<() => void>();
  const setBlocked = (next: boolean) => {
    if (blocked === next) return;
    blocked = next;
    for (const listener of [...blockedListeners]) listener();
  };

  const open = (): Promise<IDBDatabase> => {
    if (connection) return connection;
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB is not available"));
        return;
      }
      const request = indexedDB.open(schema.name, schema.version);
      request.onblocked = () => {
        setBlocked(true);
      };
      request.onupgradeneeded = () => {
        if (request.transaction) upgrade(request.result, request.transaction, tablesSchema);
      };
      request.onsuccess = () => {
        setBlocked(false);
        const database = request.result;
        // Let a newer version, in another tab or a new deploy, upgrade instead of being blocked.
        database.onversionchange = () => {
          database.close();
          connection = undefined;
        };
        resolve(database);
      };
      request.onerror = () => {
        setBlocked(false);
        reject(request.error ?? new Error(`Could not open ${schema.name}`));
      };
    });
    connection = opening;
    // A failed open isn't kept, so the next call tries again.
    opening.catch(() => {
      if (connection === opening) connection = undefined;
    });
    return opening;
  };

  const run = async <T>(
    name: string,
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> => {
    const database = await open();
    const transaction = database.transaction(name, mode);
    const result = promised(action(transaction.objectStore(name)));
    // A write counts once it is committed.
    if (mode === "readwrite") await committed(transaction);
    return result;
  };

  /**
   * Records in `name` whose `field` is in the range `range()` makes, from the store or the
   * field's index. The range is made when the query runs, so building a query never throws,
   * even where there is no IndexedDB.
   */
  const query = (name: string, field: string, range: () => IDBKeyRange) => {
    const source = (store: IDBObjectStore) =>
      field === tablesSchema[name]?.key ? store : findIndex(name, store, field);
    return {
      toArray: () => run(name, "readonly", (store) => source(store).getAll(range())),
      count: () => run(name, "readonly", (store) => source(store).count(range())),
    };
  };

  const findIndex = (name: string, store: IDBObjectStore, field: string) => {
    if (!store.indexNames.contains(field)) {
      throw new Error(`The ${name} table has no index on ${field}; add it to its indexes`);
    }
    return store.index(field);
  };

  // Built untyped; `Tables<R>` gives each table its types.
  const tables: Record<string, Record<string, (...args: never[]) => unknown>> = {};
  for (const name of Object.keys(tablesSchema)) {
    tables[name] = {
      get: (key: IDBValidKey) => run(name, "readonly", (store) => store.get(key)),
      getAll: () => run(name, "readonly", (store) => store.getAll()),
      count: () => run(name, "readonly", (store) => store.count()),
      put: (record: unknown) => run(name, "readwrite", (store) => store.put(record)),
      delete: async (key: IDBValidKey) => {
        await run(name, "readwrite", (store) => store.delete(key));
      },
      clear: async () => {
        await run(name, "readwrite", (store) => store.clear());
      },
      where: (field: string) => ({
        equals: (value: IDBValidKey) => query(name, field, () => IDBKeyRange.only(value)),
        between: (lower: IDBValidKey, upper: IDBValidKey) =>
          query(name, field, () => IDBKeyRange.bound(lower, upper)),
      }),
    };
  }

  return {
    tables: tables as unknown as Tables<R>,
    open,
    isBlocked: () => blocked,
    subscribeBlocked: (onChange) => {
      blockedListeners.add(onChange);
      return () => {
        blockedListeners.delete(onChange);
      };
    },
  };
}

/** One connection per database name and version, shared by every hook using it. */
const connections = /* @__PURE__ */ new Map<string, Connection<unknown>>();

/**
 * The connection for `schema`'s name and version, made on first use. The schema of the first
 * call wins, so an inline schema object on every render opens nothing new.
 */
export function connect<R>(schema: DatabaseSchema<R>): Connection<R> {
  const id = `${schema.name}\u0000${String(schema.version)}`;
  let connection = connections.get(id) as Connection<R> | undefined;
  if (!connection) {
    connection = createConnection(schema);
    connections.set(id, connection);
  }
  return connection;
}
