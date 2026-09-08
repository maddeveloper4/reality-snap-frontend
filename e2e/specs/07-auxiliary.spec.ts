import { test, expect } from '../fixtures/base.fixture';

test.describe('Auxiliary, Legal & Error Pages', () => {
  test('should render pricing plans with billing cycle toggle', async ({ page }) => {
    await page.goto('/pricing');
    await page.waitForLoadState('domcontentloaded');

    // Verify pricing heading or title
    await expect(page).toHaveTitle(/Pricing|Reality Snap/i);

    // Verify monthly/yearly billing options
    const billingToggle = page.locator('button:has-text("Monthly")').or(page.locator('text=Monthly'));
    await expect(billingToggle.first()).toBeVisible();
  });

  test('should protect compare page and redirect unauthenticated user without query params', async ({ page }) => {
    await page.goto('/compare');
    await page.waitForLoadState('domcontentloaded');

    // Compare page requires auth or property IDs in query
    await expect(page).toHaveURL(/.*\/auth\/login/);
  });

  test('should render custom 404 page for unknown routes with home link', async ({ page }) => {
    await page.goto('/unknown-page-route-does-not-exist');
    await page.waitForLoadState('domcontentloaded');

    // Expect 404 text or title
    const notFoundText = page.locator('text=404').or(page.locator('text=This page has moved out'));
    await expect(notFoundText.first()).toBeVisible();

    // Verify link back to home is present
    const homeLink = page.locator('a[href="/"]').filter({ hasText: /Home/i }).first();
    await expect(homeLink).toBeVisible();
  });
});
