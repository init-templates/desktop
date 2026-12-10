import { describe, test, expect, mock, beforeEach } from "bun:test";
import { render, screen, fireEvent, act } from "@testing-library/react";
import App from "./App";

// The app listens to the Go-pushed "time" event; capture the handler so
// tests can simulate events coming from the backend.
let timeHandler: ((data: { data: string }) => void) | undefined;

mock.module("@wailsio/runtime", () => ({
  Events: {
    On: (name: string, handler: (data: { data: string }) => void) => {
      if (name === "time") {
        timeHandler = handler;
      }
      return () => {
        timeHandler = undefined;
      };
    },
  },
}));

// The Go binding goes over the Wails IPC ($Call.ByID) which does not exist
// in tests; replace it with a stub and record calls for assertions.
const greetMock = mock((name: string) => Promise.resolve(`Hello ${name}!`));

mock.module("../bindings/changeme", () => ({
  GreetService: { Greet: greetMock },
}));

// HeroUI's toast() is imperative and state lives outside React. Bun 1.4's
// mock.module replaces the whole module (no vitest-style importOriginal), so
// stub Button and Toast.Provider manually alongside the toast recorder.
const toastMock = Object.assign(
  mock((_title: string, options?: { description?: string }) => "toast-id"),
  {
    success: mock((_title: string, options?: { description?: string }) => "toast-id"),
    danger: mock((_title: string, options?: { description?: string }) => "toast-id"),
  },
);

mock.module("@heroui/react", () => ({
  Button: ({ children, onPress, ...rest }: any) => (
    <button {...rest} onClick={onPress}>
      {children}
    </button>
  ),
  Toast: { Provider: () => null },
  toast: toastMock,
}));

beforeEach(() => {
  greetMock.mockClear();
  toastMock.mockClear();
  toastMock.success.mockClear();
  toastMock.danger.mockClear();
});

describe("App", () => {
  test("renders heading, input and footer", () => {
    render(<App />);

    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    expect(screen.getByText("Wails +")).toBeDefined();
    expect(screen.getByLabelText("input")).toBeDefined();
    expect(screen.getByRole("button", { name: /greet/i })).toBeDefined();
    expect(screen.getByLabelText("Wails documentation")).toBeDefined();
  });

  test("Greet calls the Go binding and shows a success toast", async () => {
    render(<App />);

    const input = screen.getByLabelText("input");
    fireEvent.change(input, { target: { value: "Bun" } });
    fireEvent.click(screen.getByRole("button", { name: /greet/i }));

    // Empty name falls back to "anonymous" in the app.
    expect(greetMock).toHaveBeenCalledWith("Bun");
    // Flush microtasks inside act() so the promise chain reaches toast.success().
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(toastMock.success).toHaveBeenCalledTimes(1);
    const call = toastMock.success.mock.calls[0] as [string, { description?: string }] | undefined;
    expect(call?.[0]).toBe("From Go");
    expect(call?.[1]?.description).toBe("Hello Bun!");
  });

  test("empty name is greeted as anonymous", async () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /greet/i }));
    expect(greetMock).toHaveBeenCalledWith("anonymous");
  });

  test("binding failure surfaces a danger toast", async () => {
    greetMock.mockImplementationOnce(() => Promise.reject(new Error("boom")));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /greet/i }));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(toastMock.danger).toHaveBeenCalledTimes(1);
  });

  test("time events from Go update the footer clock", () => {
    render(<App />);

    expect(screen.getByText(/Listening for Time event/)).toBeDefined();
    // The event handler calls setState; wrap it in act() so React applies it.
    act(() => {
      timeHandler?.({ data: "Thu, 10 Dec 2026 23:15:42 CST" });
    });
    expect(screen.getByText(/23:15:42/)).toBeDefined();
  });
});
