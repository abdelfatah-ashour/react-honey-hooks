import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { List } from ".";

describe("List", () => {
  it("is a list named by its label", async () => {
    const screen = await render(
      <List label="Waiting" empty="The queue is empty.">
        <li>Report.pdf</li>
        <li>Photo.jpg</li>
      </List>,
    );

    const list = screen.getByRole("list", { name: "Waiting" });
    await expect.element(list).toHaveTextContent("Report.pdfPhoto.jpg");
    expect(screen.getByText("The queue is empty.").query()).toBeNull();
  });

  it("says it is empty in place of the list", async () => {
    const items: string[] = [];
    const screen = await render(
      <List label="Waiting" empty="The queue is empty.">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </List>,
    );

    await expect.element(screen.getByText("The queue is empty.")).toBeVisible();
    expect(screen.getByRole("list", { name: "Waiting" }).query()).toBeNull();
  });
});
