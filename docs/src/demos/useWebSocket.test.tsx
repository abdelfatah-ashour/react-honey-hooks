import { describe, expect, it, onTestFinished } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import Demo from "./useWebSocket";

describe("useWebSocket demo", () => {
  it("waits for Connect before opening a connection to the public echo server", async () => {
    const screen = await render(<Demo />);

    await expect
      .element(screen.getByRole("textbox", { name: "Server" }))
      .toHaveValue("wss://echo.websocket.org");
    await expect
      .element(screen.getByRole("status", { name: "Connection" }))
      .toHaveTextContent("closed");
    await expect.element(screen.getByRole("button", { name: "Connect" })).toBeEnabled();
  });

  it("connects to the server in the field and shows what it echoes back", async () => {
    const port = await commands.startEchoServer();
    onTestFinished(() => commands.stopEchoServer(port));
    const screen = await render(<Demo />);
    const connection = screen.getByRole("status", { name: "Connection" });
    const send = screen.getByRole("button", { name: "Send" });
    await expect.element(send).toBeDisabled();

    await userEvent.fill(
      screen.getByRole("textbox", { name: "Server" }),
      `ws://127.0.0.1:${String(port)}`,
    );
    await userEvent.click(screen.getByRole("button", { name: "Connect" }));
    await expect.element(connection).toHaveTextContent("open");
    await expect.element(send).toBeEnabled();

    await userEvent.fill(screen.getByRole("textbox", { name: "Message" }), "Hello, hive");
    await userEvent.click(send);
    await expect
      .element(screen.getByRole("list", { name: "Messages" }).getByText("Echo: Hello, hive"))
      .toBeVisible();
    await expect.element(screen.getByRole("textbox", { name: "Message" })).toHaveValue("");
  });

  it("reconnects after the connection drops, and stays closed after Disconnect", async () => {
    const port = await commands.startEchoServer();
    onTestFinished(() => commands.stopEchoServer(port));
    const screen = await render(<Demo />);
    const connection = screen.getByRole("status", { name: "Connection" });
    await userEvent.fill(
      screen.getByRole("textbox", { name: "Server" }),
      `ws://127.0.0.1:${String(port)}`,
    );
    await userEvent.click(screen.getByRole("button", { name: "Connect" }));
    await expect.element(connection).toHaveTextContent("open");

    await commands.dropEchoClients(port);
    await expect.element(connection).toHaveTextContent("closed");
    await expect.element(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    await expect.element(connection, { timeout: 5000 }).toHaveTextContent("open");

    await userEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    await expect.element(connection).toHaveTextContent("closed");
    // Longer than the demo waits between tries, so a reconnect would have shown by now.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await expect.element(connection).toHaveTextContent("closed");

    await userEvent.click(screen.getByRole("button", { name: "Connect" }));
    await expect.element(connection).toHaveTextContent("open");
  });
});
