import { describe, expect, it, onTestFinished } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useWebSocket";

describe("useWebSocket demo", () => {
  it("connects, sends and receives a message, reconnects, and disconnects", async () => {
    const port = await commands.startEchoServer();
    onTestFinished(() => commands.stopEchoServer(port));

    const screen = await render(<Demo />);
    await userEvent.fill(
      screen.getByLabelText("WebSocket URL"),
      `ws://127.0.0.1:${String(port)}`,
    );
    await userEvent.click(screen.getByRole("button", { name: "Connect" }));
    await expect.element(screen.getByText("open")).toBeVisible();

    await userEvent.fill(screen.getByLabelText("Message"), "Hello, WebSocket!");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await expect.element(screen.getByText("Hello, WebSocket!")).toBeVisible();

    await commands.dropEchoClients(port);
    await expect.element(screen.getByText("closed")).toBeVisible();
    await expect.element(screen.getByText("open")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    await expect.element(screen.getByText("closed")).toBeVisible();
    await expect.element(screen.getByRole("button", { name: "Connect" })).toBeEnabled();
  });
});
