import { act } from "@testing-library/react";
import { onTestFinished, vi } from "vitest";

/** A stand-in service worker: its state, and the messages posted to it. */
class FakeWorker extends EventTarget {
  state: ServiceWorkerState = "installing";
  readonly postMessage = vi.fn();

  setState(state: ServiceWorkerState) {
    this.state = state;
    this.dispatchEvent(new Event("statechange"));
  }
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null;
  waiting: FakeWorker | null = null;
  active: FakeWorker | null = null;
}

export interface ServiceWorkerSetup {
  /** Whether a worker is already active, caching the app, when the page loads. */
  active?: boolean;
  /** Whether that worker controls the page. Defaults to `active`. */
  controlled?: boolean;
  /** Whether a newer worker is installed and waiting. */
  waiting?: boolean;
}

/**
 * jsdom has no service workers, so this stands in for `navigator.serviceWorker` and the page's
 * registration until the test finishes. With no active worker, `ready` stays pending until
 * `installFirst`, as in a browser. The returned functions play the browser's part.
 */
export function installServiceWorker(setup: ServiceWorkerSetup = {}) {
  const registration = new FakeRegistration();
  const container = new EventTarget() as EventTarget & {
    controller: FakeWorker | null;
    ready: Promise<FakeRegistration>;
  };
  let resolveReady: (registration: FakeRegistration) => void = () => undefined;
  container.ready = new Promise((resolve) => {
    resolveReady = resolve;
  });
  container.controller = null;

  if (setup.active) {
    registration.active = new FakeWorker();
    registration.active.state = "activated";
    if (setup.controlled ?? true) container.controller = registration.active;
    resolveReady(registration);
  }
  if (setup.waiting) {
    registration.waiting = new FakeWorker();
    registration.waiting.state = "installed";
  }

  Object.defineProperty(navigator, "serviceWorker", { value: container, configurable: true });
  onTestFinished(() => {
    Reflect.deleteProperty(navigator, "serviceWorker");
  });

  /** Makes `worker` the active one, controlling the page, as after `skipWaiting` and `claim`. */
  const takeControl = (worker: FakeWorker) => {
    registration.active = worker;
    worker.setState("activated");
    container.controller = worker;
    container.dispatchEvent(new Event("controllerchange"));
  };

  return {
    registration,
    container,
    /** The first worker installs and activates, so the app works offline, and claims the page. */
    async installFirst({ claim = true } = {}) {
      await act(async () => {
        const worker = new FakeWorker();
        registration.installing = worker;
        registration.dispatchEvent(new Event("updatefound"));
        // As in the spec, an installed worker waits, here only until it activates at once.
        registration.installing = null;
        registration.waiting = worker;
        worker.setState("installed");
        registration.waiting = null;
        registration.active = worker;
        worker.setState("activated");
        resolveReady(registration);
        if (claim) {
          container.controller = worker;
          container.dispatchEvent(new Event("controllerchange"));
        }
        await Promise.resolve();
      });
    },
    /** A new version installs and waits, as when the app was deployed again. */
    async installUpdate() {
      await act(async () => {
        const worker = new FakeWorker();
        registration.installing = worker;
        registration.dispatchEvent(new Event("updatefound"));
        registration.installing = null;
        registration.waiting = worker;
        worker.setState("installed");
        await Promise.resolve();
      });
    },
    /** The waiting worker skips waiting and takes control, as its `SKIP_WAITING` handler would. */
    async activateWaiting() {
      await act(async () => {
        const worker = registration.waiting;
        if (!worker) throw new Error("no worker is waiting");
        registration.waiting = null;
        takeControl(worker);
        await Promise.resolve();
      });
    },
  };
}
