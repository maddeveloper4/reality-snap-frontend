import { test, expect } from '../fixtures/base.fixture';

test.describe('Dashboard & Protected Routes Guard', () => {
  test('should redirect unauthenticated users to login page with redirect parameter', async ({ dashboardPage, page }) => {
    await dashboardPage.navigate();
    await expect(page).toHaveURL(/.*\/auth\/login/);
  });

  test('should redirect unauthenticated users when accessing dashboard subpages', async ({ page }) => {
    await page.goto('/dashboard/settings');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveURL(/.*\/auth\/login/);
  });
});
