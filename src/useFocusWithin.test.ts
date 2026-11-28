import { act, render, renderHook } from "@testing-library/react";
import { createElement, useRef, useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { renderOnServer } from "./testing/renderOnServer";
import { useFocusWithin } from "./useFocusWithin";

let form: HTMLFormElement;
let field: HTMLInputElement;
let outside: HTMLButtonElement;

beforeEach(() => {
  form = document.createElement("form");
  field = document.createElement("input");
  outside = document.createElement("button");
  form.append(field);
  document.body.append(form, outside);
});

afterEach(() => {
  form.remove();
  outside.remove();
});

function refTo(element: HTMLElement | null): RefObject<HTMLElement | null> {
  return { current: element };
}

describe("useFocusWithin", () => {
  it("is true while focus is on the element or inside it, and false once it moves out", () => {
    const { result } = renderHook(() => useFocusWithin(refTo(form)));
    expect(result.current).toBe(false);

    act(() => {
      field.focus();
    });
    expect(result.current).toBe(true);

    act(() => {
      outside.focus();
    });
    expect(result.current).toBe(false);
  });

  it("is true from the first render when focus starts inside, as with autoFocus", () => {
    field.focus();
    const rendered: boolean[] = [];

    renderHook(() => {
      rendered.push(useFocusWithin(refTo(form)));
    });

    expect(rendered[0]).toBe(true);
  });

  it("is false once focus leaves for nothing, as when clicking empty space", () => {
    field.focus();
    const { result } = renderHook(() => useFocusWithin(refTo(form)));

    act(() => {
      field.blur();
    });

    expect(result.current).toBe(false);
  });

  it("checks the ref's new element after the ref moves", () => {
    const ref = refTo(form);
    act(() => {
      outside.focus();
    });
    const { result, rerender } = renderHook(() => useFocusWithin(ref));
    expect(result.current).toBe(false);

    ref.current = outside;
    rerender();

    expect(result.current).toBe(true);
  });

  it("stays true while focus moves inside after another instance unmounts", () => {
    const rendered: boolean[] = [];
    function Other({ target }: { target: RefObject<HTMLElement | null> }) {
      useFocusWithin(target);
      return null;
    }
    // Re-renders while focus is between the two fields, as a draft-saving field does on blur.
    function Search({ withOther }: { withOther: boolean }) {
      const ref = useRef<HTMLDivElement>(null);
      const focused = useFocusWithin(ref);
      const [, setBlurs] = useState(0);
      rendered.push(focused);
      return createElement(
        "div",
        { ref },
        createElement("input", {
          "aria-label": "first",
          ref: (input: HTMLInputElement | null) => {
            // Renders during focusout, while focus is on <body>, as a browser may before focusin.
            input?.addEventListener("focusout", () => {
              flushSync(() => {
                setBlurs((count) => count + 1);
              });
            });
          },
        }),
        createElement("input", { "aria-label": "second" }),
        withOther && createElement(Other, { target: ref }),
      );
    }
    const screen = render(createElement(Search, { withOther: true }));
    screen.rerender(createElement(Search, { withOther: false }));
    act(() => {
      screen.getByLabelText("first").focus();
    });
    rendered.length = 0;

    act(() => {
      screen.getByLabelText("second").focus();
    });

    expect(rendered.length).toBeGreaterThan(0);
    expect(rendered).not.toContain(false);
  });

  it("stops listening when it unmounts", () => {
    const removeListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderHook(() => useFocusWithin(refTo(form)));

    unmount();

    const removed = removeListener.mock.calls.map(([type]) => type);
    expect(removed).toEqual(expect.arrayContaining(["focusin", "focusout"]));
  });

  it("renders on the server as false", () => {
    function Probe() {
      return String(useFocusWithin(refTo(null)));
    }

    expect(renderOnServer(createElement(Probe))).toBe("false");
  });
});
