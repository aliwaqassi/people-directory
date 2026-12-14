import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, expect, test, vi } from "vitest";
import { UserForm } from "./UserForm";
import { api } from "../api";
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
test("invalid required fields prevent requests and show accessible errors", async () => {
  const save = vi.spyOn(api, "save");
  render(
    <QueryClientProvider client={new QueryClient()}>
      <UserForm onClose={() => {}} onSuccess={() => {}} />
    </QueryClientProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Create user" }));
  expect(screen.getAllByText("This field is required.")).toHaveLength(5);
  expect(screen.getByLabelText("Email address *")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  expect(save).not.toHaveBeenCalled();
  save.mockRestore();
});
