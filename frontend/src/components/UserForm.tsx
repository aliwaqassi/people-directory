import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ApiError } from "../api";
import type { User } from "../types";
import { Modal } from "./Modal";
export function UserForm({
  user,
  onClose,
  onSuccess,
}: {
  user?: User;
  onClose: () => void;
  onSuccess: (message: string) => void;
}) {
  const cache = useQueryClient();
  const [fields, setFields] = useState({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    email: user?.email ?? "",
    gender: user?.gender ?? "",
    telephone: user?.telephone ?? "",
    age: user?.age.toString() ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: () =>
      api.save(
        {
          ...fields,
          first_name: fields.first_name.trim(),
          last_name: fields.last_name.trim(),
          email: fields.email.trim(),
          gender: fields.gender.trim(),
          telephone: fields.telephone.trim() || null,
          age: Number(fields.age),
        },
        user?.id,
      ),
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ["users"] });
      onSuccess(
        user ? "User updated successfully." : "User created successfully.",
      );
    },
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    for (const key of [
      "first_name",
      "last_name",
      "email",
      "gender",
      "age",
    ] as const)
      if (!fields[key].trim()) next[key] = "This field is required.";
    if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
      next.email = "Enter a valid email address.";
    if (fields.age && (!/^\d+$/.test(fields.age) || Number(fields.age) > 130))
      next.age = "Enter a whole number from 0 to 130.";
    setErrors(next);
    if (!Object.keys(next).length)
      mutation.mutate(undefined, {
        onError: (e) => {
          if (e instanceof ApiError) setErrors(e.errors);
        },
      });
  }
  function input(
    key: keyof typeof fields,
    label: string,
    type = "text",
    maxLength?: number,
  ) {
    return (
      <div>
        <label htmlFor={key}>
          {label}
          {key !== "telephone" && " *"}
        </label>
        <input
          id={key}
          name={key}
          type={type}
          value={fields[key]}
          maxLength={maxLength}
          min={type === "number" ? 0 : undefined}
          max={type === "number" ? 130 : undefined}
          step={type === "number" ? 1 : undefined}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? `${key}-error` : undefined}
          onChange={(e) => setFields({ ...fields, [key]: e.target.value })}
        />
        {errors[key] && (
          <span id={`${key}-error`} className="field-error">
            {errors[key]}
          </span>
        )}
      </div>
    );
  }
  return (
    <Modal
      title={user ? "Edit user" : "Add a new user"}
      onClose={onClose}
      busy={mutation.isPending}
    >
      <p className="muted">Fields marked * are required.</p>
      <form noValidate onSubmit={submit}>
        <fieldset disabled={mutation.isPending}>
          <div className="form-grid">
            {input("first_name", "First name", "text", 80)}
            {input("last_name", "Last name", "text", 80)}
            {input("email", "Email address", "email", 254)}
            {input("gender", "Gender", "text", 40)}
            {input("age", "Age", "number")}
            {input("telephone", "Telephone", "tel", 30)}
          </div>
        </fieldset>
        {mutation.isError && (
          <p role="alert" className="error">
            {mutation.error instanceof ApiError
              ? mutation.error.message
              : "Could not save. Check your connection and try again."}
          </p>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="secondary"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="primary" disabled={mutation.isPending}>
            {mutation.isPending
              ? "Saving…"
              : user
                ? "Save changes"
                : "Create user"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
