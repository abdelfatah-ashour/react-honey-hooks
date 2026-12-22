import { useServiceWorker } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";

function AppVersion() {
  const { supported, offlineReady, updateAvailable, update } = useServiceWorker();
  return (
    <div>
      <p>Supported: {String(supported)}</p>
      <p>{offlineReady ? "Ready to work offline" : "Not cached for offline use"}</p>
      <p>{updateAvailable ? "Update available" : "Up to date"}</p>
      <button onClick={update}>Update</button>
    </div>
  );
}

describe("useServiceWorker in a real browser", () => {
  it("finds the browser's service workers and reports a page without one as not ready", async () => {
    const screen = await render(<AppVersion />);

    await expect.element(screen.getByText("Supported: true")).toBeVisible();
    await expect.element(screen.getByText("Not cached for offline use")).toBeVisible();
    await expect.element(screen.getByText("Up to date")).toBeVisible();

    await screen.getByRole("button", { name: "Update" }).click();
    await expect.element(screen.getByText("Up to date")).toBeVisible();
  });
});
