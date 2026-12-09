import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { hydrateFromServer } from "./testing/hydrateFromServer";
import { renderOnServer } from "./testing/renderOnServer";
import { useIsClient } from "./useIsClient";

function Probe() {
  return useIsClient() ? "client" : "server";
}

describe("useIsClient", () => {
  it("is true from the very first render in an app without server rendering", () => {
    const rendered: boolean[] = [];

    renderHook(() => {
      rendered.push(useIsClient());
    });

    expect(rendered).toEqual([true]);
  });

  it("renders on the server as false", () => {
    expect(renderOnServer(createElement(Probe))).toBe("server");
  });

  it("is false while hydrating, so it matches the server, then true", async () => {
    /** What each render in the browser returned; the server render is left out. */
    const rendered: string[] = [];
    function Recorder() {
      const text = useIsClient() ? "client" : "server";
      if (typeof window !== "undefined") rendered.push(text);
      return text;
    }

    const { container, recoverableErrors, unmount } = await hydrateFromServer(
      createElement(Recorder),
    );

    expect(rendered[0]).toBe("server");
    expect(container.textContent).toBe("client");
    expect(recoverableErrors).toEqual([]);
    unmount();
  });
});
