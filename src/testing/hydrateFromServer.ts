import { act } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderOnServer } from "./renderOnServer";

/**
 * Renders `element` on the server with `renderOnServer`, then hydrates that HTML in a new
 * container, as a browser does when the page loads.
 *
 * `recoverableErrors` holds what React passed to `onRecoverableError`, which is where it reports
 * a hydration mismatch: it then re-renders the tree on the client without logging to
 * `console.error`, so spying on `console.error` doesn't catch one.
 */
export async function hydrateFromServer(element: ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderOnServer(element);
  const recoverableErrors: unknown[] = [];
  const root = await act(() =>
    hydrateRoot(container, element, {
      onRecoverableError: (error) => {
        recoverableErrors.push(error);
      },
    }),
  );
  return {
    container,
    recoverableErrors,
    unmount: () => {
      act(() => {
        root.unmount();
      });
    },
  };
}
