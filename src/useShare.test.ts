import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { installShare } from "./testing/installShare";
import { renderOnServer } from "./testing/renderOnServer";
import { useShare } from "./useShare";

describe("useShare", () => {
  it("is supported where the browser has navigator.share", () => {
    installShare();
    const { result } = renderHook(() => useShare());

    expect(result.current.isSupported).toBe(true);
  });

  it("is unsupported without navigator.share, and share resolves false with an error", async () => {
    const { result } = renderHook(() => useShare());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.share({ text: "hello" });
    });

    expect(result.current.isSupported).toBe(false);
    expect(ok).toBe(false);
    expect(result.current.error).toBeInstanceOf(Error);
  });

  it("shares the data, resolves true and reports no error", async () => {
    const { share } = installShare();
    const { result } = renderHook(() => useShare());
    const data = { title: "react-honey-hooks", url: "https://example.com/" };

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.share(data);
    });

    expect(ok).toBe(true);
    expect(share).toHaveBeenCalledWith(data);
    expect(result.current.error).toBeNull();
  });

  it("resolves false with the browser's error when the share is refused", async () => {
    const refused = new DOMException("Must be handling a user gesture.", "NotAllowedError");
    const { share } = installShare();
    share.mockRejectedValueOnce(refused);
    const { result } = renderHook(() => useShare());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.share({ text: "hello" });
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBe(refused);
  });

  it("resolves false and reports no error when the user cancels the share sheet", async () => {
    const { share } = installShare();
    share.mockRejectedValueOnce(new DOMException("Share canceled.", "AbortError"));
    const { result } = renderHook(() => useShare());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.share({ text: "hello" });
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("resolves false with the error when share throws instead of returning a promise", async () => {
    const invalid = new TypeError("Invalid share data.");
    const { share } = installShare();
    share.mockImplementationOnce(() => {
      throw invalid;
    });
    const { result } = renderHook(() => useShare());

    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.share({ url: "not a url" });
    });

    expect(ok).toBe(false);
    expect(result.current.error).toBe(invalid);
  });

  it("asks the browser whether it can share the data", () => {
    const { canShare } = installShare();
    canShare.mockImplementation((data) => data?.files === undefined);
    const { result } = renderHook(() => useShare());
    const files = [new File(["x"], "x.txt", { type: "text/plain" })];

    expect(result.current.canShare({ url: "https://example.com/" })).toBe(true);
    expect(result.current.canShare({ files })).toBe(false);
    expect(canShare).toHaveBeenCalledWith({ files });
  });

  it("can't share where the browser has no navigator.canShare", () => {
    installShare({ canShare: false });
    const { result } = renderHook(() => useShare());

    expect(result.current.canShare({ text: "hello" })).toBe(false);
  });

  it("can't share where the browser has no Web Share API", () => {
    const { result } = renderHook(() => useShare());

    expect(result.current.canShare({ text: "hello" })).toBe(false);
  });

  it("clears an earlier error after a successful share", async () => {
    const { share } = installShare();
    share.mockRejectedValueOnce(new Error("busy"));
    const { result } = renderHook(() => useShare());

    await act(() => result.current.share({ text: "a" }));
    expect(result.current.error).not.toBeNull();

    await act(() => result.current.share({ text: "a" }));
    expect(result.current.error).toBeNull();
  });

  it("clears an earlier error when the user cancels the next share", async () => {
    const { share } = installShare();
    share
      .mockRejectedValueOnce(new Error("busy"))
      .mockRejectedValueOnce(new DOMException("Share canceled.", "AbortError"));
    const { result } = renderHook(() => useShare());

    await act(() => result.current.share({ text: "a" }));
    expect(result.current.error).not.toBeNull();

    await act(() => result.current.share({ text: "a" }));
    expect(result.current.error).toBeNull();
  });

  it("keeps share and canShare's identity across renders", async () => {
    installShare();
    const { result } = renderHook(() => useShare());
    const { share, canShare } = result.current;

    await act(() => share({ text: "a" }));

    expect(result.current.share).toBe(share);
    expect(result.current.canShare).toBe(canShare);
  });

  it("settles a share that finishes after unmounting without errors", async () => {
    const consoleError = vi.spyOn(console, "error");
    const pending = installShare().hold();
    const { result, unmount } = renderHook(() => useShare());

    let shared: Promise<boolean> | undefined;
    act(() => {
      shared = result.current.share({ text: "a" });
    });
    unmount();
    pending.reject(new Error("too late"));

    await expect(shared).resolves.toBe(false);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("renders on the server as supported, with no error", () => {
    function Probe() {
      const { isSupported, error } = useShare();
      return `supported: ${String(isSupported)}, error: ${String(error)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("supported: true, error: null");
  });
});
