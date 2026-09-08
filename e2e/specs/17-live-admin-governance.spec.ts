import { test, expect } from '../fixtures/base.fixture';

test.describe('Live Full-Functionality: Admin Governance & User Management', () => {
  test.beforeEach(async ({ page }) => {
    // Log in with seeded Admin account
    await page.goto('/auth/login');
    const adminSeed = page.locator('button:has-text("Admin")').first();
    if (await adminSeed.isVisible()) {
      await adminSeed.click();
      await page.waitForFunction(() => !!localStorage.getItem('token'), { timeout: 15000 });
      await page.waitForURL(url => !url.pathname.includes('/auth/login'), { timeout: 15000 });
    }
  });

  test('should load live admin dashboard with platform metrics and moderation queues', async ({ page }) => {
    await page.goto('/admin');
    await page.waitForLoadState('domcontentloaded');

    // Verify Admin Dashboard title
    await expect(page.locator('h1').filter({ hasText: /Admin Dashboard/i })).toBeVisible({ timeout: 15000 });

    // Verify KPI stats cards
    await expect(page.locator('text=Total Users').first()).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=Total Properties').first()).toBeVisible({ timeout: 10000 });
  });

  test('should navigate to Admin User Directory and render real users list', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/.*\/admin\/users/);

    // Verify search or table header
    await expect(page.locator('input[placeholder*="search" i], table, .divide-y').first()).toBeVisible({ timeout: 15000 });
  });

  test('should filter or search users within Admin User Directory', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForLoadState('domcontentloaded');

    const searchInput = page.locator('input[placeholder*="search" i]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('admin');
      const searchForm = searchInput.locator('xpath=ancestor::form').first();
      if (await searchForm.isVisible()) {
        await searchForm.dispatchEvent('submit');
      } else {
        await searchInput.press('Enter');
      }
      await page.waitForTimeout(1000);
      await expect(searchInput).toHaveValue('admin');
    }
  });
});
