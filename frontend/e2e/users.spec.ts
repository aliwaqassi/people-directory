import { test, expect } from "@playwright/test";
test("create, edit, persist after reload, confirm and delete", async ({
  page,
}) => {
  const email = `browser-${Date.now()}@example.com`;
  await page.goto("/");
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("button", { name: "Add user", exact: true }).click();
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(page.getByText("This field is required.")).toHaveCount(5);
  await page.getByLabel("First name *").fill("Browser");
  await page.getByLabel("Last name *").fill("Tester");
  await page.getByLabel("Email address *").fill(email);
  await page.getByLabel("Gender *").fill("Prefer not to say");
  await page.getByLabel("Age *").fill("30");
  await page.getByRole("button", { name: "Create user" }).click();
  await expect(page.getByRole("status")).toContainText(
    "User created successfully.",
  );
  await page
    .getByRole("button", { name: "Edit Browser Tester", exact: true })
    .click();
  await page.getByLabel("Age *").fill("31");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText(
    "User updated successfully.",
  );
  await page.reload();
  const row = page.getByRole("row").filter({ hasText: email });
  await expect(row).toContainText("31");
  await page
    .getByRole("button", { name: "Delete Browser Tester", exact: true })
    .click();
  await page.getByRole("button", { name: "Keep user" }).click();
  await expect(row).toBeVisible();
  await page
    .getByRole("button", { name: "Delete Browser Tester", exact: true })
    .click();
  await page.getByRole("button", { name: "Delete user", exact: true }).click();
  await expect(row).toHaveCount(0);
  await page.getByLabel("Search users").fill("no-match-xyz");
  await expect(page.getByText("No matching people")).toBeVisible();
});
test("mobile layout stays within viewport and dialog is usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.getByRole("table")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Add user", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
