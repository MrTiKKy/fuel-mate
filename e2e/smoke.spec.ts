import { expect, test } from "@playwright/test";

/**
 * Minimal smoke: AuthGate must render for anonymous visitors.
 * Does not exercise Neon or Credentials signup (no DATABASE_URL in default CI).
 */
test("home shows account gate with guest option", async ({ page }) => {
  await page.goto("/");
  // Default mode is signup — heading vs submit use different accessible names.
  await expect(
    page.getByRole("heading", { name: "Create an account", exact: true }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Create account", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: "Already have an account? Log in",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue on this device", exact: true }),
  ).toBeVisible();
});

test("guest can continue on device without account", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Continue on this device", exact: true })
    .click({ timeout: 30_000 });
  // Desktop Chromium uses SideNav (BottomNav is md:hidden).
  await expect(
    page.getByRole("navigation", { name: "Sidebar" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("link", { name: "Add Vehicle" })).toBeVisible();
});
