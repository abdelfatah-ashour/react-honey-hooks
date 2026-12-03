import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";
import Demo from "./useDatabase";

afterEach(async () => {
  await cleanup();
  // The demo's connection closes itself when the database is deleted.
  await new Promise((resolve) => {
    const request = indexedDB.deleteDatabase("demo-field-jobs");
    request.onsuccess = resolve;
    request.onerror = resolve;
  });
});

describe("useDatabase demo", () => {
  it("adds jobs, marks one done, and still has them after a remount", async () => {
    const first = await render(<Demo />);
    const jobs = first.getByRole("status", { name: "Jobs" });
    await expect.element(jobs).toHaveTextContent("0 open, 0 done");
    await expect.element(first.getByText("No open jobs")).toBeVisible();

    await userEvent.type(first.getByRole("textbox", { name: "Customer" }), "ACME");
    await first.getByRole("button", { name: "Add job" }).click();
    await userEvent.type(first.getByRole("textbox", { name: "Customer" }), "Globex");
    await first.getByRole("button", { name: "Add job" }).click();
    await expect.element(jobs).toHaveTextContent("2 open, 0 done");
    await expect
      .element(first.getByRole("list", { name: "Open jobs" }))
      .toHaveTextContent("ACMEDoneGlobexDone");

    await first.getByRole("button", { name: "Mark ACME done" }).click();
    await expect.element(jobs).toHaveTextContent("1 open, 1 done");
    await first.unmount();

    const second = await render(<Demo />);
    await expect
      .element(second.getByRole("status", { name: "Jobs" }))
      .toHaveTextContent("1 open, 1 done");
    await expect.element(second.getByRole("button", { name: "Mark Globex done" })).toBeVisible();
  });
});
