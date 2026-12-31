const { test, expect } = require("@playwright/test");
const { logIn, signUpAndLogIn } = require("./helpers");

test("guest is redirected from the profile page to login", async ({ page }) => {
  await page.goto("/profile");
  await expect(page).toHaveURL(/\/login/);
});

test("wrong credentials show an error", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "nobody@example.com", "wrong-password");
  await expect(page.locator(".alert-danger")).toBeVisible();
});

test("user can sign up, log in and see the profile", async ({ page }) => {
  const email = await signUpAndLogIn(page);
  await page.goto("/profile");
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText("Customer account")).toBeVisible();
});

test("logged in user is redirected away from the login page", async ({
  page,
}) => {
  await signUpAndLogIn(page);
  await page.goto("/login");
  await expect(page).toHaveURL("/");
});

test("user can log out", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.locator("#profile-dropdown").click();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("customer can activate a seller account", async ({ page }) => {
  await signUpAndLogIn(page);
  await page.goto("/profile");
  await page.getByRole("button", { name: "Start selling" }).click();
  await expect(page.getByText("Seller account")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Start selling" }),
  ).toHaveCount(0);
});

test("seeded sellers cannot be used to sign in", async ({ page }) => {
  await page.goto("/login");
  await logIn(page, "mario.rossi@example.com", "password123");
  await expect(page.locator(".alert-danger")).toBeVisible();
});
