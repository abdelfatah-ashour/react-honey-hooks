import { useState } from "react";
import { useShare } from "@luffyts/react-honey-hooks";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { hideShare, stubShare } from "./testing/share";

const ARTICLE = { title: "react-honey-hooks", url: "https://example.com/react-honey-hooks" };

function ShareButton() {
  const { share, isSupported, error } = useShare();
  const [result, setResult] = useState<string | null>(null);
  return (
    <>
      <p>{isSupported ? "Sharing is supported" : "Sharing isn't supported"}</p>
      <button
        type="button"
        onClick={() => {
          void share(ARTICLE).then((ok) => {
            setResult(ok ? "Shared" : "Not shared");
          });
        }}
      >
        Share
      </button>
      {result && <p>{result}</p>}
      {error && <p role="alert">{error.message}</p>}
    </>
  );
}

describe("useShare in a real browser", () => {
  it("shares the data after a real click", async () => {
    const calls = stubShare("share");
    const screen = await render(<ShareButton />);
    await expect.element(screen.getByText("Sharing is supported")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Share" }));

    await expect.element(screen.getByText("Shared", { exact: true })).toBeVisible();
    expect(calls).toEqual([ARTICLE]);
    expect(screen.getByRole("alert").query()).toBeNull();
  });

  it("resolves false with no error when the user closes the share sheet", async () => {
    stubShare("cancel");
    const screen = await render(<ShareButton />);

    await userEvent.click(screen.getByRole("button", { name: "Share" }));

    await expect.element(screen.getByText("Not shared")).toBeVisible();
    expect(screen.getByRole("alert").query()).toBeNull();
  });

  it("reports the browser can't share, and a share resolves false with an error", async () => {
    hideShare();
    const screen = await render(<ShareButton />);
    await expect.element(screen.getByText("Sharing isn't supported")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Share" }));

    await expect.element(screen.getByText("Not shared")).toBeVisible();
    await expect.element(screen.getByRole("alert")).toBeVisible();
  });
});
