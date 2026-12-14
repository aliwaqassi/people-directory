import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api";
import type { User } from "../types";
import { Modal } from "./Modal";
export function DeleteDialog({
  user,
  onClose,
  onSuccess,
}: {
  user: User;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const cache = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => api.remove(user.id),
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ["users"] });
      onSuccess();
    },
  });
  return (
    <Modal
      title="Delete this user?"
      onClose={onClose}
      busy={mutation.isPending}
    >
      <p>
        <strong>
          {user.first_name} {user.last_name}
        </strong>{" "}
        will be permanently removed. This action cannot be undone.
      </p>
      {mutation.isError && (
        <p className="error" role="alert">
          Could not delete. Refresh the directory and try again.
        </p>
      )}
      <div className="dialog-actions">
        <button
          className="secondary"
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Keep user
        </button>
        <button
          className="danger"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate()}
        >
          {mutation.isPending ? "Deleting…" : "Delete user"}
        </button>
      </div>
    </Modal>
  );
}
