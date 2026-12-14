import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "@/types";
import { saveUsers } from "@/lib/repositories/userRepository";
import { AdminUsersPage } from "./AdminUsersPage";

const users: User[] = [
  { id: "u1", name: "Ana", email: "ana@x.io", password: "x", role: "Attendee", isAdmin: false, registeredAt: "2024-01-01T00:00:00.000Z" },
  { id: "u2", name: "Bob", email: "bob@x.io", password: "x", role: "Attendee", isAdmin: false, registeredAt: "2024-02-01T00:00:00.000Z" },
];

beforeEach(() => {
  localStorage.clear();
  saveUsers(users.map((u) => ({ ...u })));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("AdminUsersPage", () => {
  it("puts aria-sort on column headers, not on the sort buttons", () => {
    render(<AdminUsersPage />);
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByRole("columnheader", { name: /Registered/ })).toHaveAttribute("aria-sort", "none");
    expect(screen.getByRole("button", { name: /Name/ })).not.toHaveAttribute("aria-sort");
  });

  it("asks for confirmation before deleting and clears the message after a few seconds", () => {
    render(<AdminUsersPage />);
    fireEvent.click(screen.getByLabelText("Select Ana"));

    fireEvent.click(screen.getByRole("button", { name: /Delete account/ }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Ana")).toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: /Delete account/ }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.queryByText("Ana")).not.toBeInTheDocument();
    expect(screen.getByText("1 user deleted.")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.queryByText("1 user deleted.")).not.toBeInTheDocument();
  });
});
