import type { User } from "@/types";
import type { SortState } from "@/hooks/useSortableData";
import { formatDate } from "@/lib/format";

export type UserSortKey = "name" | "registeredAt";

interface UsersTableProps {
  users: User[];
  selectedIds: Set<string>;
  sort: SortState<UserSortKey> | null;
  onToggleSelect: (id: string) => void;
  onToggleSort: (key: UserSortKey) => void;
  onEdit: (user: User) => void;
}

function sortIndicator(
  sort: SortState<UserSortKey> | null,
  key: UserSortKey,
): string {
  if (sort?.key !== key) {
    return "";
  }
  return sort.direction === "asc" ? " ▲" : " ▼";
}

function ariaSort(
  sort: SortState<UserSortKey> | null,
  key: UserSortKey,
): "ascending" | "descending" | "none" {
  if (sort?.key !== key) {
    return "none";
  }
  return sort.direction === "asc" ? "ascending" : "descending";
}

/**
 * Accessible users table (WCAG 1.3.1 / 2.1.1 / 4.1.2).
 * - Sortable headers contain real buttons; aria-sort lives on the <th> (U1)
 * - Checkbox column header has accessible name (U2)
 * - Per-row checkboxes have accessible labels (U3)
 * - Edit action is a real button with accessible name (U5)
 */
export function UsersTable({
  users,
  selectedIds,
  sort,
  onToggleSelect,
  onToggleSort,
  onEdit,
}: UsersTableProps) {
  return (
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-slate-200 text-left text-slate-500">
          {/* U2: checkbox column header with accessible label */}
          <th className="w-10 px-3 py-2" scope="col">
            <span className="sr-only">Select user</span>
          </th>
          {/* U1: aria-sort is only valid on the column header, not the button */}
          <th className="px-3 py-2" scope="col" aria-sort={ariaSort(sort, "name")}>
            <button
              type="button"
              onClick={() => onToggleSort("name")}
              className="font-medium hover:text-slate-700"
            >
              Name{sortIndicator(sort, "name")}
            </button>
          </th>
          <th className="px-3 py-2 font-medium" scope="col">
            Email
          </th>
          <th className="px-3 py-2 font-medium" scope="col">
            Role
          </th>
          <th className="px-3 py-2" scope="col" aria-sort={ariaSort(sort, "registeredAt")}>
            <button
              type="button"
              onClick={() => onToggleSort("registeredAt")}
              className="font-medium hover:text-slate-700"
            >
              Registered{sortIndicator(sort, "registeredAt")}
            </button>
          </th>
          {/* U5: edit column header */}
          <th className="w-12 px-3 py-2" scope="col">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr
            key={user.id}
            className="border-b border-slate-100 hover:bg-slate-50"
          >
            {/* U3: per-row checkbox with accessible label */}
            <td className="px-3 py-2">
              <label htmlFor={`select-${user.id}`} className="sr-only">
                Select {user.name}
              </label>
              <input
                id={`select-${user.id}`}
                type="checkbox"
                checked={selectedIds.has(user.id)}
                onChange={() => onToggleSelect(user.id)}
                aria-label={`Select ${user.name}`}
              />
            </td>
            <td className="px-3 py-2 font-medium text-slate-800">
              {user.name}
            </td>
            <td className="px-3 py-2 text-slate-500">{user.email}</td>
            <td className="px-3 py-2 text-slate-500">{user.role}</td>
            <td className="px-3 py-2 text-slate-500">
              {formatDate(user.registeredAt)}
            </td>
            {/* U5: real button instead of icon-only span */}
            <td className="px-3 py-2">
              <button
                type="button"
                onClick={() => onEdit(user)}
                aria-label={`Edit ${user.name}`}
                className="rounded p-1 text-slate-400 hover:text-brand-600 hover:bg-slate-100"
              >
                ✎
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
