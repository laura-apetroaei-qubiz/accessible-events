import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { User, UserRole } from "@/types";
import { useUsers } from "@/hooks/useUsers";
import { useSortableData } from "@/hooks/useSortableData";
import { usePagination } from "@/hooks/usePagination";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { UsersTable, type UserSortKey } from "@/features/admin/UsersTable";
import { EditUserModal } from "@/features/admin/EditUserModal";

const PAGE_SIZE = 15;
const ANNOUNCEMENT_TIMEOUT_MS = 5000;

const SORT_ACCESSORS: Record<UserSortKey, (user: User) => string> = {
  name: (user) => user.name.toLowerCase(),
  registeredAt: (user) => user.registeredAt,
};

/**
 * Admin users page.
 * - U4: deletion confirmation uses aria-live region for announcement
 */
export function AdminUsersPage() {
  const { users, updateUser, deleteUsers } = useUsers();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteAnnouncement, setDeleteAnnouncement] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const confirmBodyId = useId();

  useEffect(() => {
    if (!deleteAnnouncement) return;
    const timer = window.setTimeout(
      () => setDeleteAnnouncement(""),
      ANNOUNCEMENT_TIMEOUT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [deleteAnnouncement]);

  const { sorted, sort, toggleSort } = useSortableData<User, UserSortKey>(
    users,
    SORT_ACCESSORS,
    {
      key: "name",
      direction: "asc",
    },
  );
  const { page, pageCount, pageItems, goToPage } = usePagination(
    sorted,
    PAGE_SIZE,
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDelete = () => {
    deleteUsers([...selectedIds]);
    const count = selectedIds.size;
    setSelectedIds(new Set());
    setConfirmingDelete(false);
    // U4: announce deletion via live region
    setDeleteAnnouncement(`${count} user${count > 1 ? "s" : ""} deleted.`);
    // The Delete button unmounts with the selection, so give focus a stable home.
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const handleSave = (
    id: string,
    changes: { name: string; role: UserRole },
  ) => {
    updateUser(id, changes);
  };

  const selectionCount = selectedIds.size;
  const rangeLabel = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, sorted.length);
    return `${start}–${end} of ${sorted.length}`;
  }, [page, sorted.length]);

  return (
    <div className="flex flex-col gap-6">
      {/* U4: live region to announce bulk actions */}
      <div aria-live="polite" aria-atomic="true">
        {deleteAnnouncement && (
          <div className="mb-2 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
            {deleteAnnouncement}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-semibold text-slate-800"
          >
            Admin — users
          </h1>
          <p className="text-sm text-slate-400">{rangeLabel} users</p>
        </div>
        {selectionCount > 0 && (
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            Delete account{selectionCount > 1 ? "s" : ""} ({selectionCount})
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <UsersTable
          users={pageItems}
          selectedIds={selectedIds}
          sort={sort}
          onToggleSelect={toggleSelect}
          onToggleSort={toggleSort}
          onEdit={setEditing}
        />
        <Pagination page={page} pageCount={pageCount} onPageChange={goToPage} />
      </div>

      <EditUserModal
        user={editing}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />

      <Modal
        open={confirmingDelete}
        title={`Delete account${selectionCount > 1 ? "s" : ""}?`}
        onClose={() => setConfirmingDelete(false)}
        role="alertdialog"
        describedBy={confirmBodyId}
        initialFocusRef={cancelDeleteRef}
        closeLabel="Cancel deletion"
      >
        <p id={confirmBodyId} className="text-sm text-slate-700">
          Are you sure you want to permanently delete {selectionCount} user
          account{selectionCount > 1 ? "s" : ""}? This cannot be undone.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            ref={cancelDeleteRef}
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200"
          >
            Cancel
          </button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
