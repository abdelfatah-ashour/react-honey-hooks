import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { installIndexedDB } from "./testing/installIndexedDB";
import { renderOnServer } from "./testing/renderOnServer";
import { useDatabase } from "./useDatabase";

interface Product {
  id: string;
  name: string;
  category: string;
  cents: number;
}

const tea: Product = { id: "p1", name: "Green tea", category: "drinks", cents: 250 };
const cake: Product = { id: "p2", name: "Carrot cake", category: "food", cents: 450 };
const coffee: Product = { id: "p3", name: "Flat white", category: "drinks", cents: 380 };

let databases = 0;
/** A database name of its own for each test: connections are shared by name. */
function freshName() {
  databases += 1;
  return `shop-${String(databases)}`;
}

function shopSchema(name: string) {
  return {
    name,
    version: 1,
    tables: { products: { key: "id", indexes: ["category", "cents"] } },
  } as const;
}

describe("useDatabase", () => {
  it("opens the database and stores and reads records through its typed tables", async () => {
    installIndexedDB();
    const name = freshName();
    const { result } = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));
    expect(result.current.status).toBe("opening");

    await waitFor(() => {
      expect(result.current.status).toBe("open");
    });
    await result.current.products.put(tea);

    await expect(result.current.products.get("p1")).resolves.toEqual(tea);
    await expect(result.current.products.get("missing")).resolves.toBeUndefined();
    expect(result.current.error).toBeUndefined();
  });

  it("lists, counts, finds by index, deletes and clears records", async () => {
    installIndexedDB();
    const name = freshName();
    const { result } = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));
    const { products } = result.current;
    for (const product of [coffee, tea, cake]) await products.put(product);

    await expect(products.getAll()).resolves.toEqual([tea, cake, coffee]);
    await expect(products.count()).resolves.toBe(3);
    await expect(products.where("category").equals("drinks").toArray()).resolves.toEqual([
      tea,
      coffee,
    ]);
    await expect(products.where("cents").between(250, 380).count()).resolves.toBe(2);
    await expect(products.where("id").between("p2", "p9").count()).resolves.toBe(2);

    await products.delete("p2");
    await expect(products.count()).resolves.toBe(2);
    await products.clear();
    await expect(products.getAll()).resolves.toEqual([]);
  });

  it("rejects a query on a field that isn't the key or an index, saying what to add", async () => {
    installIndexedDB();
    const name = freshName();
    const { result } = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));

    await expect(
      result.current.products.where("name").equals("Green tea").toArray(),
    ).rejects.toThrow("The products table has no index on name; add it to its indexes");
  });

  it("reports an error, without throwing, where there is no IndexedDB", async () => {
    const name = freshName();
    const { result } = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });
    expect(result.current.error).toEqual(new Error("IndexedDB is not available"));
    await expect(result.current.products.count()).rejects.toThrow("IndexedDB is not available");
  });

  it("reports blocked while an old tab keeps the previous version open, then open", async () => {
    const factory = installIndexedDB();
    const name = freshName();
    // An old tab whose code doesn't close its connection when a new version arrives.
    const oldTab = await new Promise<IDBDatabase>((resolve) => {
      const request = factory.open(name, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("products", { keyPath: "id" });
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
    });

    const { result } = renderHook(() =>
      useDatabase<{ products: Product }>({ ...shopSchema(name), version: 2 }),
    );
    await waitFor(() => {
      expect(result.current.status).toBe("blocked");
    });

    oldTab.close();
    await waitFor(() => {
      expect(result.current.status).toBe("open");
    });
    await expect(result.current.products.where("category").equals("drinks").count()).resolves.toBe(
      0,
    );
  });

  it("adds the new tables and indexes when the version goes up, keeping the data", async () => {
    installIndexedDB();
    const name = freshName();
    const v1 = renderHook(() =>
      useDatabase<{ products: Product }>({
        name,
        version: 1,
        tables: { products: { key: "id", indexes: ["category"] } },
      }),
    );
    await v1.result.current.products.put(tea);

    const v2 = renderHook(() =>
      useDatabase<{ products: Product; orders: { id: number; status: string } }>({
        name,
        version: 2,
        tables: {
          products: { key: "id", indexes: ["category", "cents"] },
          orders: { key: "id", indexes: ["status"] },
        },
      }),
    );
    const { products, orders } = v2.result.current;

    await expect(products.where("cents").equals(250).toArray()).resolves.toEqual([tea]);
    await orders.put({ id: 1, status: "open" });
    await expect(orders.where("status").equals("open").count()).resolves.toBe(1);
  });

  it("opens the database once for an inline schema, and keeps the tables the same", async () => {
    const factory = installIndexedDB();
    const open = vi.spyOn(factory, "open");
    const name = freshName();
    const { result, rerender } = renderHook(() =>
      useDatabase<{ products: Product }>({
        name,
        version: 1,
        tables: { products: { key: "id", indexes: ["category"] } },
      }),
    );
    const products = result.current.products;

    await waitFor(() => {
      expect(result.current.status).toBe("open");
    });
    rerender();
    rerender();

    expect(open).toHaveBeenCalledTimes(1);
    expect(result.current.products).toBe(products);
  });

  it("shares one connection between components using the same database", async () => {
    const factory = installIndexedDB();
    const open = vi.spyOn(factory, "open");
    const name = freshName();
    const first = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));
    const second = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));

    await first.result.current.products.put(tea);

    await expect(second.result.current.products.get("p1")).resolves.toEqual(tea);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it("opens the other database when the name changes", async () => {
    installIndexedDB();
    const shop = freshName();
    const cafe = freshName();
    const { result, rerender } = renderHook(
      ({ name }) => useDatabase<{ products: Product }>(shopSchema(name)),
      { initialProps: { name: shop } },
    );
    await result.current.products.put(tea);
    await waitFor(() => {
      expect(result.current.status).toBe("open");
    });

    rerender({ name: cafe });
    expect(result.current.status).toBe("opening");
    await waitFor(() => {
      expect(result.current.status).toBe("open");
    });
    await expect(result.current.products.count()).resolves.toBe(0);
  });

  it("unmounts while opening without errors", async () => {
    installIndexedDB();
    const consoleError = vi.spyOn(console, "error");
    const { unmount } = renderHook(() =>
      useDatabase<{ products: Product }>(shopSchema(freshName())),
    );

    unmount();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(consoleError).not.toHaveBeenCalled();
  });

  it("renders on the server as opening", () => {
    const name = freshName();
    function Probe() {
      return useDatabase<{ products: Product }>(shopSchema(name)).status;
    }

    expect(renderOnServer(createElement(Probe))).toBe("opening");
  });

  it("types the tables from the record types, and rejects mistakes at compile time", () => {
    const name = freshName();
    const { result } = renderHook(() => useDatabase<{ products: Product }>(shopSchema(name)));
    const { products } = result.current;

    expectTypeOf(products.get).returns.resolves.toEqualTypeOf<Product | undefined>();
    expectTypeOf(products.getAll).returns.resolves.toEqualTypeOf<Product[]>();
    expectTypeOf(products.put).parameter(0).toEqualTypeOf<Product>();
    expectTypeOf(products.where("cents").equals).parameter(0).toEqualTypeOf<number>();
    expectTypeOf(
      products.where("category").equals("drinks").toArray,
    ).returns.resolves.toEqualTypeOf<Product[]>();
    expectTypeOf(result.current).not.toHaveProperty("orders");

    // Type-checked, never run: each line must be a compile error.
    const useMistakes = () => {
      useDatabase<{ products: Product }>({
        name,
        version: 1,
        // @ts-expect-error -- "sku" is not a field of Product.
        tables: { products: { key: "sku" } },
      });
      useDatabase<{ products: Product }>({
        name,
        version: 1,
        // @ts-expect-error -- "colour" is not a field of Product.
        tables: { products: { key: "id", indexes: ["colour"] } },
      });
      useDatabase<{ notes: { id: string; tags: string[] } }>({
        name,
        version: 1,
        // @ts-expect-error -- an array field can't be a key.
        tables: { notes: { key: "tags" } },
      });
      // @ts-expect-error -- the schema needs every table.
      useDatabase<{ products: Product }>({ name, version: 1, tables: {} });
      // @ts-expect-error -- "status" is the hook's own field, so it can't name a table.
      useDatabase<{ status: Product }>({ name, version: 1, tables: { status: { key: "id" } } });
      // @ts-expect-error -- "error" is the hook's own field, so it can't name a table.
      useDatabase<{ error: Product }>({ name, version: 1, tables: { error: { key: "id" } } });
      // @ts-expect-error -- cents is a number.
      products.where("cents").equals("cheap");
      // @ts-expect-error -- a record needs every field.
      void products.put({ id: "p9" });
    };
    expect(useMistakes).toBeTypeOf("function");
  });
});
