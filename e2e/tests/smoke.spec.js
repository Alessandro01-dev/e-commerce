const { test, expect } = require("@playwright/test");

test("home page is connected to the seeded test database", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "E-Commerce" }),
  ).toBeVisible();
  await expect(page.getByText("500 products in 50 categories")).toBeVisible();
  await expect(page.getByText("50 sellers")).toBeVisible();
  await expect(page.getByText("2500 reviews")).toBeVisible();
});
