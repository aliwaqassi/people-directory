import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, afterAll, expect, test } from "vitest";
import App from "../src/App";
import { api } from "../src/api";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
const email = `ui-integration-${Date.now()}@example.com`;
afterAll(async () => {
  const remaining = (await api.list()).find((user) => user.email === email);
  if (remaining) await api.remove(remaining.id);
});
function mount() {
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
          },
        })
      }
    >
      <App />
    </QueryClientProvider>,
  );
}
test("real API form workflow creates, edits, reloads, cancels and confirms deletion", async () => {
  let view = mount();
  await screen.findByRole("table");
  await userEvent.click(screen.getByRole("button", { name: /Add user/ }));
  await userEvent.click(screen.getByRole("button", { name: "Create user" }));
  expect(screen.getAllByText("This field is required.")).toHaveLength(5);
  await userEvent.type(screen.getByLabelText("First name *"), "Integration");
  await userEvent.type(screen.getByLabelText("Last name *"), "Tester");
  await userEvent.type(screen.getByLabelText("Email address *"), email);
  await userEvent.type(screen.getByLabelText("Gender *"), "Prefer not to say");
  await userEvent.type(screen.getByLabelText("Age *"), "30");
  await userEvent.click(screen.getByRole("button", { name: "Create user" }));
  await screen.findByText("User created successfully.");
  await userEvent.click(
    screen.getByRole("button", { name: "Edit Integration Tester" }),
  );
  await userEvent.clear(screen.getByLabelText("Age *"));
  await userEvent.type(screen.getByLabelText("Age *"), "31");
  await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await screen.findByText("User updated successfully.");
  view.unmount();
  view = mount();
  const row = (await screen.findByText(email)).closest("tr")!;
  expect(within(row).getByText("31")).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Delete Integration Tester" }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Keep user" }));
  expect(screen.getByText(email)).toBeInTheDocument();
  await userEvent.click(
    screen.getByRole("button", { name: "Delete Integration Tester" }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Delete user", exact: true }),
  );
  await waitFor(() =>
    expect(screen.queryByText(email)).not.toBeInTheDocument(),
  );
  expect((await api.list()).some((user) => user.email === email)).toBe(false);
  await userEvent.type(screen.getByLabelText("Search users"), "no-match-xyz");
  expect(screen.getByText("No matching people")).toBeInTheDocument();
}, 20000);
