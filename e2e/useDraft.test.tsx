import { useDraft } from "@luffyts/react-honey-hooks";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { cleanup, render } from "vitest-browser-react";

function VisitReport({ saveDelayMs }: { saveDelayMs?: number }) {
  const [report, setReport, { restored, savedAt, clear }] = useDraft(
    "e2e-visit-report",
    "",
    saveDelayMs === undefined ? {} : { saveDelayMs },
  );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        clear();
      }}
    >
      {restored && <p role="status">Restored your unsent report</p>}
      <label>
        Report
        <textarea
          value={report}
          onChange={(event) => {
            setReport(event.target.value);
          }}
        />
      </label>
      <p>{savedAt === null ? "Not saved" : "Saved"}</p>
      <button type="submit">Send</button>
    </form>
  );
}

afterEach(async () => {
  // Unmount first: unmounting saves pending drafts, which must not leak into the next test.
  await cleanup();
  localStorage.clear();
});

describe("useDraft in a real browser", () => {
  it("saves typing once it pauses and brings the draft back after a remount", async () => {
    const first = await render(<VisitReport saveDelayMs={300} />);
    await userEvent.type(first.getByRole("textbox", { name: "Report" }), "Fridge needs a part");
    await expect.element(first.getByText("Saved")).toBeVisible();
    await first.unmount();

    const second = await render(<VisitReport saveDelayMs={300} />);
    await expect
      .element(second.getByRole("textbox", { name: "Report" }))
      .toHaveValue("Fridge needs a part");
    await expect
      .element(second.getByRole("status"))
      .toHaveTextContent("Restored your unsent report");

    await userEvent.type(second.getByRole("textbox", { name: "Report" }), ", ordered");
    await expect.element(second.getByRole("status")).not.toBeInTheDocument();
  });

  it("saves a draft that is still waiting to be saved when it unmounts", async () => {
    const first = await render(<VisitReport saveDelayMs={60_000} />);
    await userEvent.type(first.getByRole("textbox", { name: "Report" }), "Half a sentence");
    await expect.element(first.getByText("Not saved")).toBeVisible();
    await first.unmount();

    const second = await render(<VisitReport />);
    await expect
      .element(second.getByRole("textbox", { name: "Report" }))
      .toHaveValue("Half a sentence");
  });

  it("forgets the draft once the form is sent", async () => {
    const first = await render(<VisitReport saveDelayMs={300} />);
    await userEvent.type(first.getByRole("textbox", { name: "Report" }), "All fixed");
    await first.getByRole("button", { name: "Send" }).click();
    await expect.element(first.getByRole("textbox", { name: "Report" })).toHaveValue("");
    await first.unmount();

    const second = await render(<VisitReport saveDelayMs={300} />);
    await expect.element(second.getByRole("textbox", { name: "Report" })).toHaveValue("");
    await expect.element(second.getByText("Not saved")).toBeVisible();
  });
});
