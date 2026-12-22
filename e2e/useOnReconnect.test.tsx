import { useState } from "react";
import { useOnReconnect } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { commands } from "vitest/browser";
import { render } from "vitest-browser-react";

function ReconnectLog() {
  const [outages, setOutages] = useState<number[]>([]);
  useOnReconnect((offlineMs) => {
    setOutages((previous) => [...previous, offlineMs]);
  });
  return (
    <ul aria-label="Reconnections">
      {outages.map((offlineMs, index) => (
        <li key={index}>{offlineMs >= 1000 ? "Back after a second or more" : "Back quickly"}</li>
      ))}
    </ul>
  );
}

describe("useOnReconnect in a real browser", () => {
  it("calls back once with the outage length when the network comes back", async () => {
    const screen = await render(<ReconnectLog />);
    const log = screen.getByRole("list", { name: "Reconnections" });
    await expect.element(log).toBeInTheDocument();
    expect(screen.getByRole("listitem").elements()).toHaveLength(0);

    void commands.goOfflineFor(1500);

    await expect
      .element(screen.getByText("Back after a second or more"), { timeout: 5000 })
      .toBeVisible();
    expect(screen.getByRole("listitem").elements()).toHaveLength(1);
  });
});
