import { act, cleanup, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { changeVisibility } from "./testing/pageState";
import { renderOnServer } from "./testing/renderOnServer";
import { useDraft } from "./useDraft";

interface Note {
  customer: string;
  body: string;
}

const empty: Note = { customer: "", body: "" };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  // Unmount first: unmounting saves pending drafts, which must not leak into the next test.
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

describe("useDraft", () => {
  it("updates the draft at once and saves it once typing pauses for saveDelayMs", () => {
    const { result } = renderHook(() => useDraft("note", empty));

    for (const body of ["H", "He", "Hel"]) {
      act(() => {
        result.current[1]({ customer: "ACME", body });
      });
      act(() => {
        vi.advanceTimersByTime(300);
      });
    }
    expect(result.current[0]).toEqual({ customer: "ACME", body: "Hel" });
    expect(result.current[2].savedAt).toBeNull();

    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(result.current[2].savedAt).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current[2].savedAt).toBe(Date.now());

    const reloaded = renderHook(() => useDraft("note", empty));
    expect(reloaded.result.current[0]).toEqual({ customer: "ACME", body: "Hel" });
  });

  it("reports a draft saved on an earlier visit as restored, until it is edited", () => {
    localStorage.setItem(
      "note",
      JSON.stringify({ value: { customer: "ACME", body: "Call back" }, savedAt: 1_000 }),
    );
    const { result } = renderHook(() => useDraft("note", empty));

    expect(result.current[0]).toEqual({ customer: "ACME", body: "Call back" });
    expect(result.current[2]).toMatchObject({ restored: true, savedAt: 1_000 });

    act(() => {
      result.current[1]((note) => ({ ...note, body: "Call back on Monday" }));
    });
    expect(result.current[0]).toEqual({ customer: "ACME", body: "Call back on Monday" });
    expect(result.current[2].restored).toBe(false);
  });

  it("is not restored when nothing was saved", () => {
    const { result } = renderHook(() => useDraft("note", empty));

    expect(result.current[0]).toBe(empty);
    expect(result.current[2]).toMatchObject({ restored: false, savedAt: null });
  });

  it("clears the saved draft and a pending save, going back to the initial value", () => {
    const { result } = renderHook(() => useDraft("note", empty));
    act(() => {
      result.current[1]({ customer: "ACME", body: "Saved" });
      vi.advanceTimersByTime(500);
    });
    act(() => {
      result.current[1]({ customer: "ACME", body: "Saved, then more" });
    });

    act(() => {
      result.current[2].clear();
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(result.current[0]).toBe(empty);
    expect(result.current[2]).toMatchObject({ restored: false, savedAt: null });
    const reloaded = renderHook(() => useDraft("note", empty));
    expect(reloaded.result.current[0]).toBe(empty);
    expect(reloaded.result.current[2].restored).toBe(false);
  });

  it("saves a pending draft straight away when it unmounts", () => {
    const { result, unmount } = renderHook(() => useDraft("note", empty));
    act(() => {
      result.current[1]({ customer: "ACME", body: "Half-typed" });
    });

    unmount();

    const reloaded = renderHook(() => useDraft("note", empty));
    expect(reloaded.result.current[0]).toEqual({ customer: "ACME", body: "Half-typed" });
  });

  it("saves a pending draft straight away when the page is being left", () => {
    const { result } = renderHook(() => useDraft("note", empty));
    act(() => {
      result.current[1]({ customer: "ACME", body: "Half-typed" });
    });

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    expect(result.current[2].savedAt).toBe(Date.now());
  });

  it("applies functional updates in a row to the latest draft", () => {
    const { result } = renderHook(() => useDraft("note", empty));

    act(() => {
      result.current[1]((note) => ({ ...note, body: `${note.body}a` }));
      result.current[1]((note) => ({ ...note, body: `${note.body}b` }));
    });

    expect(result.current[0].body).toBe("ab");
  });

  it("keeps setDraft and clear the same across renders", () => {
    const { result, rerender } = renderHook(() => useDraft("note", empty));
    const [, setDraft, { clear }] = result.current;

    act(() => {
      setDraft({ customer: "ACME", body: "x" });
    });
    rerender();

    expect(result.current[1]).toBe(setDraft);
    expect(result.current[2].clear).toBe(clear);
  });

  it("saves a pending draft straight away when the tab is hidden", () => {
    const { result } = renderHook(() => useDraft("note", empty));
    act(() => {
      result.current[1]({ customer: "ACME", body: "Half-typed" });
    });

    changeVisibility("hidden");

    expect(result.current[2].savedAt).toBe(Date.now());
  });

  it("saves the old key's pending draft when the key changes, and shows the new key's", () => {
    localStorage.setItem(
      "note:globex",
      JSON.stringify({ value: { customer: "Globex", body: "Renewal" }, savedAt: 1 }),
    );
    const { result, rerender } = renderHook(({ key }) => useDraft(key, empty), {
      initialProps: { key: "note:acme" },
    });
    act(() => {
      result.current[1]({ customer: "ACME", body: "Invoice" });
    });

    rerender({ key: "note:globex" });
    expect(result.current[0]).toEqual({ customer: "Globex", body: "Renewal" });
    expect(result.current[2].restored).toBe(true);
    act(() => {
      result.current[1]((note) => ({ ...note, body: "Renewal in May" }));
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    expect(renderHook(() => useDraft("note:acme", empty)).result.current[0]).toEqual({
      customer: "ACME",
      body: "Invoice",
    });
    expect(renderHook(() => useDraft("note:globex", empty)).result.current[0]).toEqual({
      customer: "Globex",
      body: "Renewal in May",
    });
  });

  it.each([
    ["text that is not JSON", "{not json"],
    ["JSON without a value", '{"savedAt":1}'],
    ["JSON without a time", '{"value":{}}'],
    ["JSON that is not an object", '"text"'],
  ])("treats %s as no saved draft", (_name, stored) => {
    localStorage.setItem("note", stored);

    const { result } = renderHook(() => useDraft("note", empty));

    expect(result.current[0]).toBe(empty);
    expect(result.current[2]).toMatchObject({ restored: false, savedAt: null });
  });

  it.each([0, -1, Number.NaN])(
    "with saveDelayMs %s, saves once the current task ends",
    (saveDelayMs) => {
      const { result } = renderHook(() => useDraft("note", empty, { saveDelayMs }));

      act(() => {
        result.current[1]({ customer: "ACME", body: "a" });
        result.current[1]({ customer: "ACME", body: "ab" });
      });
      expect(result.current[2].savedAt).toBeNull();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(result.current[2].savedAt).toBe(Date.now());
    },
  );

  it("with saveDelayMs Infinity, saves only when the page is left or it unmounts", () => {
    const { result } = renderHook(() => useDraft("note", empty, { saveDelayMs: Infinity }));
    act(() => {
      result.current[1]({ customer: "ACME", body: "a" });
    });

    act(() => {
      vi.advanceTimersByTime(60 * 60 * 1000);
    });
    expect(result.current[2].savedAt).toBeNull();

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(result.current[2].savedAt).toBe(Date.now());
  });

  it("renders the initial value on the server", () => {
    function Probe() {
      const [note, , { restored }] = useDraft("note", { customer: "", body: "empty" });
      return `${note.body}:${String(restored)}`;
    }

    expect(renderOnServer(createElement(Probe))).toBe("empty:false");
  });

  it("keeps saving the other draft on page hide when one of two unmounts", () => {
    const kept = renderHook(() => useDraft("note:kept", empty));
    const removed = renderHook(() => useDraft("note:removed", empty));
    removed.unmount();
    act(() => {
      kept.result.current[1]({ customer: "ACME", body: "Kept" });
    });

    changeVisibility("hidden");

    expect(kept.result.current[2].savedAt).toBe(Date.now());
  });

  it("shows a draft another tab saved, while this one has no edits", () => {
    const { result } = renderHook(() => useDraft("note", empty));
    const fromOtherTab = JSON.stringify({
      value: { customer: "ACME", body: "Other tab" },
      savedAt: 5,
    });

    act(() => {
      localStorage.setItem("note", fromOtherTab);
      window.dispatchEvent(new StorageEvent("storage", { key: "note", newValue: fromOtherTab }));
    });

    expect(result.current[0]).toEqual({ customer: "ACME", body: "Other tab" });
    expect(result.current[2].savedAt).toBe(5);
  });

  it("uses the latest saveDelayMs for the next save", () => {
    const { result, rerender } = renderHook(
      ({ ms }) => useDraft("note", empty, { saveDelayMs: ms }),
      {
        initialProps: { ms: 500 },
      },
    );

    rerender({ ms: 2000 });
    act(() => {
      result.current[1]({ customer: "ACME", body: "x" });
      vi.advanceTimersByTime(1999);
    });
    expect(result.current[2].savedAt).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current[2].savedAt).toBe(Date.now());
  });
});
