import { expect, test } from "@playwright/test";

/**
 * Minimal smoke: AuthGate must render for anonymous visitors.
 * Does not exercise Neon or Credentials signup (no DATABASE_URL in default CI).
 */
test("home shows account gate with guest option", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /cont|autentificare/i }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(
    page.getByRole("button", { name: /creează cont|intră în cont/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /continuă pe dispozitiv/i }),
  ).toBeVisible();
});

test("guest can continue on device without account", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /continuă pe dispozitiv/i })
    .click({ timeout: 30_000 });
  // Desktop Chromium uses SideNav (BottomNav is md:hidden).
  await expect(
    page.getByRole("navigation", { name: "Sidebar" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("link", { name: "Add Vehicle" })).toBeVisible();
});
