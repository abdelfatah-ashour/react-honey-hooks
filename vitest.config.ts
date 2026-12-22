import { fileURLToPath } from "node:url";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import type { CDPSession, Page } from "playwright";
import type { BrowserCommand } from "vitest/node";
import { WebSocketServer } from "ws";

/**
 * Cuts the real browser's network for `ms` milliseconds, which page code can't do itself.
 * It returns straight away and restores the network on the server side, because in Chromium
 * going offline also cuts the page's own connection to Vitest.
 */
const goOfflineFor: BrowserCommand<[ms: number]> = async (context, ms) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`goOfflineFor is not supported by the ${context.provider.name} provider`);
  }
  const browserContext = context.context;
  await browserContext.setOffline(true);
  setTimeout(() => void browserContext.setOffline(false), ms);
};

/**
 * Grants the page a permission such as `"geolocation"` or `"clipboard-read"`; resolves whether
 * it did. At the time of writing Playwright grants geolocation in all three browsers but
 * clipboard access in Chromium only. Only ask a browser for permissions it knows: Playwright
 * keeps a refused one in the browser's list and sends it again, so every later grant in that
 * browser fails too. Grants last for the rest of the run in that browser.
 */
const grantPermission: BrowserCommand<[name: string]> = async (context, name) => {
  if (context.provider.name !== "playwright") return false;
  try {
    await context.context.grantPermissions([name]);
    return true;
  } catch {
    return false;
  }
};

/** Presses the real mouse's main button where the pointer is; move it first with `hover`. */
const mouseDown: BrowserCommand = async (context) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`mouseDown is not supported by the ${context.provider.name} provider`);
  }
  await context.page.mouse.down();
};

/** Releases the real mouse's main button. */
const mouseUp: BrowserCommand = async (context) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`mouseUp is not supported by the ${context.provider.name} provider`);
  }
  await context.page.mouse.up();
};

/**
 * Sets the position the browser reports to Geolocation. The page also needs the "geolocation"
 * permission, from `grantPermission`.
 */
const setGeolocation: BrowserCommand<[latitude: number, longitude: number]> = async (
  context,
  latitude,
  longitude,
) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`setGeolocation is not supported by the ${context.provider.name} provider`);
  }
  await context.context.setGeolocation({ latitude, longitude });
};

/** Scrolls the real mouse wheel by `deltaY` pixels where the pointer is. */
const wheel: BrowserCommand<[deltaY: number]> = async (context, deltaY) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`wheel is not supported by the ${context.provider.name} provider`);
  }
  await context.page.mouse.wheel(0, deltaY);
};

/** A cookie as the browser stores it, with the attributes page code can't read. */
interface BrowserCookie {
  name: string;
  value: string;
  path: string;
  /** Seconds since the epoch, or -1 for a session cookie. */
  expires: number;
}

/** The browser's cookies for the page, with their attributes. */
const getCookies: BrowserCommand = async (context): Promise<BrowserCookie[]> => {
  if (context.provider.name !== "playwright") {
    throw new Error(`getCookies is not supported by the ${context.provider.name} provider`);
  }
  const cookies = await context.context.cookies(context.page.url());
  return cookies.map(({ name, value, path, expires }) => ({ name, value, path, expires }));
};

/** Echo servers started by `startEchoServer`, by port. */
const echoServers = new Map<number, WebSocketServer>();

/**
 * Starts a WebSocket server on a free local port that sends every message back, and resolves to
 * its port. Stop it with `stopEchoServer`, or it keeps the test run from exiting.
 */
const startEchoServer: BrowserCommand = async () => {
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  await new Promise((resolve) => server.once("listening", resolve));
  server.on("connection", (socket) => {
    socket.on("message", (data, isBinary) => {
      socket.send(data, { binary: isBinary });
    });
  });
  const address = server.address();
  if (address === null || typeof address === "string") throw new Error("expected a TCP address");
  echoServers.set(address.port, server);
  return address.port;
};

/** Stops the echo server on `port`, closing its connections. */
const stopEchoServer: BrowserCommand<[port: number]> = async (_context, port) => {
  const server = echoServers.get(port);
  if (!server) return;
  echoServers.delete(port);
  for (const client of server.clients) client.terminate();
  await new Promise((resolve) => {
    server.close(resolve);
  });
};

/** Cuts every connection to the echo server on `port`, as if the network dropped. */
const dropEchoClients: BrowserCommand<[port: number]> = (_context, port) => {
  for (const client of echoServers.get(port)?.clients ?? []) client.terminate();
};

/** The user preferences `emulateMedia` can set; `null` goes back to the browser's own value. */
interface MediaPreferences {
  reducedMotion?: "reduce" | "no-preference" | null;
  colorScheme?: "light" | "dark" | "no-preference" | null;
}

/** Sets the media features the page sees (such as reduced motion), which page code can't do. */
const emulateMedia: BrowserCommand<[preferences: MediaPreferences]> = async (
  context,
  preferences,
) => {
  if (context.provider.name !== "playwright") {
    throw new Error(`emulateMedia is not supported by the ${context.provider.name} provider`);
  }
  await context.page.emulateMedia(preferences);
};

/** The DevTools sessions holding each page's turned screen, from `rotateScreen`. */
const rotatedScreens = new Map<Page, CDPSession>();

/** The DevTools names of the orientation types, which are camel-cased. */
const devtoolsOrientation = {
  "portrait-primary": "portraitPrimary",
  "portrait-secondary": "portraitSecondary",
  "landscape-primary": "landscapePrimary",
  "landscape-secondary": "landscapeSecondary",
} as const;

/**
 * Turns the screen to `type` at `angle`, keeping the viewport's size, so `screen.orientation`
 * changes and fires `change` as turning a phone would. Chromium only: Playwright sets the
 * orientation only for mobile contexts, so this uses the DevTools protocol, which the other
 * browsers don't have. Undo it with `resetScreenOrientation`.
 */
const rotateScreen: BrowserCommand<[type: OrientationType, angle: number]> = async (
  context,
  type,
  angle,
) => {
  if (
    context.provider.name !== "playwright" ||
    context.context.browser()?.browserType().name() !== "chromium"
  ) {
    throw new Error("rotateScreen needs Chromium through Playwright");
  }
  const page = context.page;
  const size = page.viewportSize();
  if (!size) throw new Error("rotateScreen needs a page with a fixed viewport");
  // Chromium drops the override when its session detaches, so the session stays open.
  let session = rotatedScreens.get(page);
  if (!session) {
    session = await context.context.newCDPSession(page);
    rotatedScreens.set(page, session);
  }
  await session.send("Emulation.setDeviceMetricsOverride", {
    width: size.width,
    height: size.height,
    screenWidth: size.width,
    screenHeight: size.height,
    deviceScaleFactor: 1,
    mobile: false,
    screenOrientation: { type: devtoolsOrientation[type], angle },
  });
};

/** Gives the screen back the orientation and viewport Playwright set, after `rotateScreen`. */
const resetScreenOrientation: BrowserCommand = async (context) => {
  if (context.provider.name !== "playwright") return;
  const page = context.page;
  const session = rotatedScreens.get(page);
  if (!session) return;
  rotatedScreens.delete(page);
  // Detaching clears Playwright's viewport too, and Playwright skips setting a size it thinks
  // the page already has, so the size is nudged and set back to make it apply again.
  await session.detach();
  const size = page.viewportSize();
  if (!size) return;
  await page.setViewportSize({ width: size.width + 1, height: size.height });
  await page.setViewportSize(size);
};

/**
 * Browser tests that need the browser to themselves, so they run one file at a time, after the
 * others, in browsers of their own. Test files otherwise share one tab and one set of
 * permissions: Firefox only grants fullscreen to a focused document, and parallel files keep
 * moving focus, and permission tests would see grants made by other files. Files that cut the
 * network with `goOfflineFor` cut it for every file sharing the browser, and one file's network
 * coming back ends another's outage early. `rotateScreen` turns the screen for every file in the
 * tab, and `resetScreenOrientation` briefly resizes its viewport.
 */
const EXCLUSIVE_E2E = [
  "e2e/useFullscreen.test.tsx",
  "e2e/usePermission.test.tsx",
  "e2e/useNetwork.test.tsx",
  "e2e/useOfflineData.test.tsx",
  "e2e/useOfflineQueue.test.tsx",
  "e2e/useOnlineStatus.test.tsx",
  "e2e/useOnReconnect.test.tsx",
  "e2e/useScreenOrientation.test.tsx",
  "docs/src/demos/useOnlineStatus.test.tsx",
  "docs/src/demos/useOnReconnect.test.tsx",
  "docs/src/demos/useFullscreen.test.tsx",
  "docs/src/demos/usePermission.test.tsx",
  "docs/src/demos/useNetwork.test.tsx",
  "docs/src/demos/useScreenOrientation.test.tsx",
  "docs/src/demos/useWakeLock.test.tsx",
];

/** A project running files from `e2e/` in real browsers against the built bundle. */
function e2eProject(test: {
  name: string;
  include: string[];
  exclude?: string[];
  fileParallelism?: boolean;
  sequence: { groupOrder: number };
}) {
  return {
    extends: true,
    // e2e tests import the published bundle, so `npm run test:e2e` builds it first.
    resolve: {
      alias: {
        "@luffyts/react-honey-hooks": fileURLToPath(new URL("dist/index.js", import.meta.url)),
      },
    },
    test: {
      ...test,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(),
        commands: {
          dropEchoClients,
          getCookies,
          goOfflineFor,
          grantPermission,
          mouseDown,
          mouseUp,
          resetScreenOrientation,
          rotateScreen,
          wheel,
          emulateMedia,
          setGeolocation,
          startEchoServer,
          stopEchoServer,
        },
        instances: [
          { browser: "chromium" as const },
          { browser: "firefox" as const },
          { browser: "webkit" as const },
        ],
      },
    },
  };
}

export default defineConfig({
  test: {
    restoreMocks: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          globals: true,
          include: ["src/**/*.test.{ts,tsx}"],
        },
      },
      {
        extends: true,
        // The docs site's scripts and the check that every hook has a docs page.
        test: {
          name: "docs",
          environment: "node",
          globals: true,
          include: ["docs/scripts/**/*.test.ts", "docs/tests/**/*.test.ts"],
        },
      },
      {
        extends: true,
        // Opens the built docs site in a real browser, so `npm run test:docs` builds it first.
        test: {
          name: "docs-site",
          environment: "node",
          globals: true,
          include: ["docs/site/**/*.test.ts"],
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
      {
        extends: true,
        // Checks the GitHub Actions workflows against package.json and the lockfile.
        test: {
          name: "ci",
          environment: "node",
          globals: true,
          include: ["ci/**/*.test.ts"],
        },
      },
      {
        extends: true,
        // Bundle tests read the built package, so `npm run test:bundle` builds it first.
        test: {
          name: "bundle",
          environment: "node",
          globals: true,
          include: ["bundle/**/*.test.ts"],
        },
      },
      e2eProject({
        name: "e2e",
        // The docs site's live demos and their shared blocks are tested here too, against the same
        // built bundle.
        include: [
          "e2e/**/*.test.{ts,tsx}",
          "docs/src/demos/**/*.test.tsx",
          "docs/src/components/**/*.test.tsx",
        ],
        exclude: EXCLUSIVE_E2E,
        sequence: { groupOrder: 0 },
      }),
      e2eProject({
        name: "e2e-exclusive",
        include: EXCLUSIVE_E2E,
        fileParallelism: false,
        sequence: { groupOrder: 1 },
      }),
    ],
  },
});
