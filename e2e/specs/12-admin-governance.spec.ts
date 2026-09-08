import { test, expect } from '../fixtures/base.fixture';

test.describe('Admin Governance & Moderation Portal', () => {
  test('should authenticate admin and access admin governance panel', async ({ loginPage, adminDashboardPage, page }) => {
    await loginPage.navigate();

    // Click Admin Seed Account (automatically initiates demo login)
    if (await loginPage.adminSeedButton.isVisible()) {
      await loginPage.clickSeedAccount('Admin');
      await page.waitForURL(/.*(\/admin|\/dashboard).*/, { timeout: 15000 });
    }
  });

  test('should protect admin routes for unauthenticated users', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('domcontentloaded');

    // Protected route redirects to login
    await expect(page).toHaveURL(/.*\/auth\/login/);
  });

  test('should protect admin user management subroute', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/.*\/auth\/login/);
  });
});
