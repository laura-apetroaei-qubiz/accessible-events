import { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { Dialog } from "./Dialog";
import { Modal } from "./Modal";
import { Carousel } from "./Carousel";
import { ChatbotWidget } from "./ChatbotWidget";
import { TextField } from "./TextField";
import { AddEventModal } from "@/features/admin/AddEventModal";
import { BuyTicketModal } from "@/features/events/BuyTicketModal";
import { SessionTimeoutModal } from "@/features/session/SessionTimeoutModal";
import { RegisterPage } from "@/pages/RegisterPage";
import { buildSeedEvents } from "@/data/seedEvents";
import { readFileAsDataUrl } from "@/lib/file";

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ register: vi.fn() }) }));
vi.mock("@/lib/file", () => ({ readFileAsDataUrl: vi.fn() }));

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("dialog focus containment", () => {
  it("wraps both directions, excludes disabled/hidden controls, contains external focus, and restores the opener", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Open modal</button>
          <Modal open={open} title="Example" onClose={() => setOpen(false)}>
            <input aria-label="Name" />
            <button disabled>Disabled</button>
            <button style={{ display: "none" }}>Hidden</button>
            <button>Last</button>
            <input type="hidden" />
          </Modal>
        </>
      );
    }
    render(<Example />);
    const opener = screen.getByRole("button", { name: "Open modal" });
    await user.click(opener);
    const close = screen.getByRole("button", { name: "Close dialog" });
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("textbox")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
    opener.focus();
    expect(close).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("keeps focus on the dialog when there are no enabled tab stops", async () => {
    const user = userEvent.setup();
    render(<Dialog open onClose={vi.fn()} aria-label="Empty"><button disabled>Disabled</button></Dialog>);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveFocus();
    await user.tab();
    expect(dialog).toHaveFocus();
    await user.tab({ shift: true });
    expect(dialog).toHaveFocus();
  });

  it("only lets the topmost dialog handle focus and Escape", async () => {
    const user = userEvent.setup();
    const closeBase = vi.fn();
    function Example() {
      const [warning, setWarning] = useState(false);
      return (
        <>
          <Modal open title="Base" onClose={closeBase}>
            <button onClick={() => setWarning(true)}>Show warning</button>
          </Modal>
          <SessionTimeoutModal open={warning} secondsLeft={30} onStay={() => setWarning(false)} onLogout={vi.fn()} />
        </>
      );
    }
    render(<Example />);
    const trigger = screen.getByRole("button", { name: "Show warning" });
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "Stay signed in" })).toHaveFocus();
    fireEvent.focusIn(trigger);
    expect(screen.getByRole("button", { name: "Stay signed in" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(closeBase).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });
});

describe("carousel announcements", () => {
  const items = Array.from({ length: 10 }, (_, index) => String(index + 1));
  const props = { items, getKey: (item: string) => item, renderItem: (item: string) => <span>{item}</span> };

  it("announces exact ranges and new counts for full and overlapping windows without losing control focus", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Carousel {...props} />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveAttribute("aria-atomic", "true");
    expect(status).toHaveTextContent("Showing items 1 through 4 of 10.");
    const next = screen.getByRole("button", { name: "Next slide" });
    await user.click(next);
    expect(status).toHaveTextContent("Showing items 5 through 8 of 10. 4 newly shown items.");
    await user.click(next);
    expect(status).toHaveTextContent("Showing items 7 through 10 of 10. 2 newly shown items.");
    expect(next).toHaveFocus();
    expect(next).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    expect(status).toHaveTextContent("2 newly shown items.");
    rerender(<Carousel {...props} getKey={(item) => item} />);
    expect(status).toHaveTextContent("2 newly shown items.");
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(status).toHaveTextContent("Showing items 3 through 6 of 10. 4 newly shown items.");
  });

  it("handles shrinking data and empty results", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Carousel {...props} />);
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    rerender(<Carousel {...props} items={items.slice(0, 2)} />);
    expect(screen.getByRole("status")).toHaveTextContent("Showing items 1 through 2 of 2. 2 newly shown items.");
    rerender(<Carousel {...props} items={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent("No items to show.");
  });
});

describe("chat activation and focus", () => {
  it("never opens on a timer, traps focus on explicit activation, and restores focus on Escape or close", async () => {
    vi.useFakeTimers();
    render(<ChatbotWidget />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    vi.useRealTimers();
    const user = userEvent.setup();
    const launcher = screen.getByRole("button", { name: "Open Eva chat" });
    await user.click(launcher);
    expect(screen.getByRole("textbox", { name: "Type a message" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Send message" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Close chat" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Send message" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(launcher).toHaveFocus();
    await user.click(launcher);
    await user.click(screen.getByRole("button", { name: "Close chat" }));
    expect(launcher).toHaveFocus();
  });

  it("adds replies to a single live log without reopening a closed chat", async () => {
    const user = userEvent.setup();
    render(<ChatbotWidget />);
    await user.click(screen.getByRole("button", { name: "Open Eva chat" }));
    const log = screen.getByRole("log");
    expect(log).toHaveAttribute("aria-live", "polite");
    expect(document.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);
    await user.type(screen.getByRole("textbox"), "tickets{Enter}");
    expect(await within(log).findByText(/You can buy tickets/)).toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "refund{Enter}");
    await user.keyboard("{Escape}");
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 750)); });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("error announcements", () => {
  it("keeps field/error associations stable and preserves existing descriptions", async () => {
    const user = userEvent.setup();
    function Example() {
      const [value, setValue] = useState("");
      return (
        <>
          <p id="help">Use your full name.</p>
          <TextField label="Name" value={value} onChange={(event) => setValue(event.target.value)} error="Name is required." aria-describedby="help" />
        </>
      );
    }
    render(<Example />);
    const input = screen.getByRole("textbox");
    const id = input.id;
    await user.type(input, "Jane");
    expect(input.id).toBe(id);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Use your full name. Name is required.");
    expect(screen.getByRole("status")).toHaveTextContent("Name is required.");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("announces only the edited registration field, and submits focus the first invalid field", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><RegisterPage /></MemoryRouter>);
    const email = screen.getByLabelText("Email");
    await user.type(email, "bad");
    expect(email).toHaveAccessibleDescription("Enter a valid email address.");
    expect(screen.getAllByRole("status").filter((region) => region.textContent)).toHaveLength(1);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.clear(email);
    await user.type(email, "jane@example.com");
    expect(email).toHaveAttribute("aria-invalid", "false");
    expect(screen.getAllByRole("status").every((region) => !region.textContent)).toBe(true);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    const name = screen.getByLabelText("Full name");
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription("Name is required.");
    expect(screen.getAllByRole("status").filter((region) => region.textContent)).toHaveLength(1);
    await user.type(name, "Jane");
    expect(name).toHaveAttribute("aria-invalid", "false");
    await user.type(screen.getByLabelText("Password", { exact: true }), "a");
    expect(screen.getByText("Password must be at least 6 characters.")).toHaveAttribute("role", "status");
  });

  it("announces event errors as their inputs change, including image read failures", async () => {
    const user = userEvent.setup();
    render(<AddEventModal open onClose={vi.fn()} onCreate={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Create event" }));
    expect(screen.getAllByRole("status").filter((region) => region.textContent)).toHaveLength(1);
    expect(screen.getByLabelText("Event name")).toHaveFocus();
    await user.type(screen.getByLabelText("Event name"), "Conference");
    fireEvent.change(screen.getByLabelText("Start date and time"), { target: { value: "2027-01-02T10:00" } });
    fireEvent.change(screen.getByLabelText("End date and time"), { target: { value: "2027-01-01T10:00" } });
    expect(screen.getByLabelText("End date and time")).toHaveAccessibleDescription("End must be after the start.");
    expect(screen.getByText("End must be after the start.")).toHaveAttribute("role", "status");
    vi.mocked(readFileAsDataUrl).mockRejectedValueOnce(new Error("File could not be read."));
    await user.upload(screen.getByLabelText("Image"), new File(["image"], "event.png", { type: "image/png" }));
    expect(await screen.findByText("Unable to read image: File could not be read.")).toHaveAttribute("role", "status");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("announces payment field errors and payment failures", async () => {
    const user = userEvent.setup();
    render(<BuyTicketModal open event={buildSeedEvents()[0]} result={{ type: "error", text: "Payment failed." }} onClose={vi.fn()} onPay={vi.fn()} />);
    for (const [label, value] of [["Card number", "1"], ["Name on card", "1"], ["Expiry date", "13/99"], ["CVC", "1"]]) {
      const input = screen.getByLabelText(label);
      await user.type(input, value);
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(input).toHaveAccessibleDescription();
    }
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed.");
    expect(screen.getAllByRole("status").filter((region) => region.textContent)).toHaveLength(4);
    await user.clear(screen.getByLabelText("Card number"));
    expect(screen.getByLabelText("Card number")).toHaveAccessibleDescription("Card number is required.");
  });
});
