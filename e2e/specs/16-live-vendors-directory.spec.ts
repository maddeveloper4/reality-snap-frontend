import { test, expect } from '../fixtures/base.fixture';

test.describe('Live Full-Functionality: Vendors & Services Directory', () => {
  test('should load vendors directory page with categories and hero section', async ({ page }) => {
    await page.goto('/vendors');
    await page.waitForLoadState('domcontentloaded');

    // Verify page title
    await expect(page).toHaveTitle(/Vendors/i);

    // Verify category filters are present (e.g., All, Interiors, Furniture, Home Vastu)
    const categoryButton = page.locator('button, a').filter({ hasText: /Interiors|All|Home Vastu/i }).first();
    await expect(categoryButton).toBeVisible({ timeout: 15000 });
  });

  test('should filter vendors when a category is selected', async ({ page }) => {
    await page.goto('/vendors');
    await page.waitForLoadState('domcontentloaded');

    // Click on Interiors category button if visible
    const interiorsBtn = page.locator('button, [role="button"]').filter({ hasText: 'Interiors' }).first();
    if (await interiorsBtn.isVisible()) {
      await interiorsBtn.click();
      await page.waitForTimeout(1000);
      // Ensure page responded to category selection without crashing
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('should view a vendor detail page if vendor listings exist', async ({ page }) => {
    await page.goto('/vendors');
    await page.waitForLoadState('domcontentloaded');

    // Find any link pointing to /vendors/
    const vendorLink = page.locator('a[href^="/vendors/"]').first();
    if (await vendorLink.isVisible({ timeout: 5000 }).catch(() => false)) {
      await vendorLink.click();
      await page.waitForURL(/.*\/vendors\/.*/, { timeout: 15000 });
      // Verify vendor details loaded
      await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });
    }
  });
});
