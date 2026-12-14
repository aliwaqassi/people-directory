import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App";
import { api } from "./api";
import type { User } from "./types";
afterEach(() => vi.restoreAllMocks());
function mount() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <App />
    </QueryClientProvider>,
  );
}
test("shows loading feedback followed by a useful empty state", async () => {
  let resolve!: (users: User[]) => void;
  vi.spyOn(api, "list").mockImplementation(
    () =>
      new Promise<User[]>((done) => {
        resolve = done;
      }),
  );
  mount();
  expect(screen.getByRole("status")).toHaveTextContent(
    "Loading your directory",
  );
  resolve([]);
  expect(
    await screen.findByText("Your directory starts here"),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Add your first user" }),
  ).toBeInTheDocument();
});
test("reports a failed read and recovers when retry succeeds", async () => {
  const list = vi
    .spyOn(api, "list")
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValue([]);
  mount();
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "We couldn’t load your directory",
  );
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(
    await screen.findByText("Your directory starts here"),
  ).toBeInTheDocument();
  expect(list).toHaveBeenCalledTimes(2);
});
