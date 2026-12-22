import { useState } from "react";
import { usePersistentStorage } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { server } from "vitest/browser";
import { render } from "vitest-browser-react";

function StorageSettings() {
  const storage = usePersistentStorage();
  const [answer, setAnswer] = useState<string>("not asked");
  return (
    <div>
      <p>Supported: {String(storage.supported)}</p>
      <p>Persisted: {String(storage.persisted)}</p>
      <p>Quota known: {String(storage.quota !== null && storage.quota > 0)}</p>
      <p>Usage known: {String(storage.usage !== null && storage.usage >= 0)}</p>
      <button
        onClick={() => {
          void storage.request().then((granted) => {
            setAnswer(String(granted));
          });
        }}
      >
        Keep data on this device
      </button>
      <p>Answer: {answer}</p>
    </div>
  );
}

describe("usePersistentStorage in a real browser", () => {
  it("reads whether storage is persistent and the site's usage and quota", async () => {
    const screen = await render(<StorageSettings />);

    await expect.element(screen.getByText("Supported: true")).toBeVisible();
    await expect.element(screen.getByText(/^Persisted: (true|false)$/)).toBeVisible();
    await expect.element(screen.getByText("Quota known: true")).toBeVisible();
    await expect.element(screen.getByText("Usage known: true")).toBeVisible();
  });

  // Firefox asks the user, and the request settles once they answer, which no test can do.
  it.skipIf(server.browser === "firefox")(
    "settles a request with the browser's answer, and reports it as persisted",
    async () => {
      const screen = await render(<StorageSettings />);
      await expect.element(screen.getByText(/^Persisted: (true|false)$/)).toBeVisible();

      await screen.getByRole("button", { name: "Keep data on this device" }).click();

      await expect.element(screen.getByText(/^Answer: (true|false)$/)).toBeVisible();
      const answer = screen.getByText(/^Answer: /).element().textContent;
      const persisted = screen.getByText(/^Persisted: /).element().textContent;
      expect(persisted.replace("Persisted: ", "")).toBe(answer.replace("Answer: ", ""));
    },
  );
});
