import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useQueue";

describe("useQueue demo", () => {
  it("prints jobs in the order they were sent, and cancels the rest", async () => {
    const screen = await render(<Demo />);
    const waiting = screen.getByRole("list", { name: "Waiting" });
    const nextUp = screen.getByRole("status", { name: "Next up" });
    const printed = screen.getByRole("status", { name: "Last printed" });
    await expect.element(nextUp).toHaveTextContent("Report.pdf");
    await expect.element(printed).toHaveTextContent("Nothing yet");

    await userEvent.click(screen.getByRole("button", { name: "Send photo" }));
    await userEvent.click(screen.getByRole("button", { name: "Send photo" }));
    await expect.element(waiting).toHaveTextContent("Report.pdfPhoto-1.jpgPhoto-2.jpg");

    await userEvent.click(screen.getByRole("button", { name: "Print next" }));
    await expect.element(printed).toHaveTextContent("Report.pdf");
    await userEvent.click(screen.getByRole("button", { name: "Print next" }));
    await expect.element(printed).toHaveTextContent("Photo-1.jpg");
    await expect.element(waiting).toHaveTextContent("Photo-2.jpg");
    await expect.element(nextUp).toHaveTextContent("Photo-2.jpg");

    await userEvent.click(screen.getByRole("button", { name: "Cancel all" }));
    await expect.element(screen.getByText("The queue is empty.")).toBeVisible();
    await expect.element(nextUp).toHaveTextContent("Nothing");
    await expect.element(screen.getByRole("button", { name: "Print next" })).toBeDisabled();
  });
});
