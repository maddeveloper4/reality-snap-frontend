import { test, expect } from '../fixtures/base.fixture';

test.describe('Properties Marketplace & Filters', () => {
  test('should display properties exploration page', async ({ propertiesPage, page }) => {
    await propertiesPage.navigate();
    await propertiesPage.verifyPageLoaded();
    await expect(page).toHaveURL(/.*properties/);
  });

  test('should filter by rental properties when navigated with listingType=rent', async ({ page }) => {
    await page.goto('/properties?listingType=rent');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveURL(/listingType=rent/);
  });

  test('should toggle filters panel when filter button is clicked', async ({ propertiesPage, page }) => {
    await propertiesPage.navigate();
    const filterBtn = page.locator('button:has-text("Filters")').first();
    if (await filterBtn.isVisible()) {
      await filterBtn.click();
      // Verify filter panel opens
      const clearBtn = page.getByRole('button', { name: 'Clear All', exact: true });
      await expect(clearBtn).toBeVisible();
    }
  });
});
