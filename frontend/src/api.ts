import type { User, UserInput } from "./types";
const base = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/$/, "");
export class ApiError extends Error {
  constructor(
    message: string,
    public errors: Record<string, string> = {},
  ) {
    super(message);
  }
}
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (response.status === 204) return undefined as T;
  const body = await response.json();
  if (!response.ok)
    throw new ApiError(
      body.message || "The request failed.",
      body.errors || {},
    );
  return body.data as T;
}
export const api = {
  list: (signal?: AbortSignal) => request<User[]>("/users", { signal }),
  save: (data: UserInput, id?: number) =>
    request<User>(id ? `/users/${id}` : "/users", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(data),
    }),
  remove: (id: number) => request<void>(`/users/${id}`, { method: "DELETE" }),
};
