import { describe, test, expect, mock, beforeEach } from "bun:test";
import { render, screen, fireEvent, act } from "@testing-library/react";
import App from "./App";

let timeHandler: ((data: { data: string }) => void) | undefined;
const wmlReloadMock = mock(() => undefined);
const windowCloseMock = mock(() => Promise.resolve());
const windowMinimiseMock = mock(() => Promise.resolve());
const windowToggleMaximiseMock = mock(() => Promise.resolve());

mock.module("@wailsio/runtime", () => ({
  WML: { Reload: wmlReloadMock },
  Window: {
    Close: windowCloseMock,
    Minimise: windowMinimiseMock,
    ToggleMaximise: windowToggleMaximiseMock,
  },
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

const greetMock = mock((name: string) => Promise.resolve(`Hello ${name}!`));

mock.module("../bindings/changeme", () => ({
  GreetService: { Greet: greetMock },
}));

const toastAddMock = mock(
  (_options: { title: string; description?: string; type?: string; timeout?: number }) =>
    "toast-id",
);

mock.module("@/components/ui/toast", () => ({
  Toaster: () => null,
  toast: { add: toastAddMock },
}));

beforeEach(() => {
  greetMock.mockClear();
  toastAddMock.mockClear();
  wmlReloadMock.mockClear();
  windowCloseMock.mockClear();
  windowMinimiseMock.mockClear();
  windowToggleMaximiseMock.mockClear();
});

describe("App", () => {
  test("renders heading, input and footer", () => {
    render(<App />);

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.textContent).toContain("Wails +");
    expect(heading.textContent).toContain("shadcn");
    expect(screen.getByLabelText("input")).toBeDefined();
    expect(screen.getByRole("button", { name: /greet/i })).toBeDefined();
    expect(screen.getByLabelText("Wails documentation")).toBeDefined();
    expect(screen.getByLabelText("Minimise window")).toBeDefined();
    expect(screen.getByLabelText("Maximise window")).toBeDefined();
    expect(screen.getByLabelText("Close window")).toBeDefined();
    expect(wmlReloadMock).toHaveBeenCalled();
  });

  test("window controls call the Wails window API", () => {
    render(<App />);

    fireEvent.click(screen.getByLabelText("Minimise window"));
    fireEvent.click(screen.getByLabelText("Maximise window"));
    fireEvent.click(screen.getByLabelText("Close window"));

    expect(windowMinimiseMock).toHaveBeenCalledTimes(1);
    expect(windowToggleMaximiseMock).toHaveBeenCalledTimes(1);
    expect(windowCloseMock).toHaveBeenCalledTimes(1);
  });

  test("Greet calls the Go binding and shows a success toast", async () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("input"), { target: { value: "Bun" } });
    fireEvent.click(screen.getByRole("button", { name: /greet/i }));

    expect(greetMock).toHaveBeenCalledWith("Bun");
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(toastAddMock).toHaveBeenCalledTimes(1);
    const options = toastAddMock.mock.calls[0]?.[0] as
      { title: string; description?: string; type?: string } | undefined;
    expect(options?.title).toBe("From Go");
    expect(options?.description).toBe("Hello Bun!");
    expect(options?.type).toBe("success");
  });

  test("empty name is greeted as anonymous", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /greet/i }));
    expect(greetMock).toHaveBeenCalledWith("anonymous");
  });

  test("binding failure surfaces an error toast", async () => {
    greetMock.mockImplementationOnce(() => Promise.reject(new Error("boom")));
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /greet/i }));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(toastAddMock).toHaveBeenCalledTimes(1);
    const options = toastAddMock.mock.calls[0]?.[0] as
      { title: string; description?: string; type?: string } | undefined;
    expect(options?.title).toBe("Greet failed");
    expect(options?.type).toBe("error");
  });

  test("time events from Go update the footer clock", () => {
    render(<App />);

    expect(screen.getByText(/Listening for Time event/)).toBeDefined();
    act(() => {
      timeHandler?.({ data: "Thu, 10 Dec 2026 23:15:42 CST" });
    });
    expect(screen.getByText(/23:15:42/)).toBeDefined();
  });
});
