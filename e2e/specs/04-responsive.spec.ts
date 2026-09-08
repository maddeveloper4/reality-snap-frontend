import { test, expect } from '../fixtures/base.fixture';

test.describe('Responsive UI & Mobile Navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } }); // iPhone 12/13/14 viewport size

  test('should render mobile menu toggle and expand navigation links on click', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    const hamburgerBtn = page.getByRole('button', { name: /toggle menu/i });
    await expect(hamburgerBtn).toBeVisible();

    // Open mobile drawer
    await hamburgerBtn.click();

    // Check that mobile navigation links appear
    const mobileBuyLink = page.locator('.lg\\:hidden a[href*="listingType=sale"]').or(page.locator('a[href*="listingType=sale"]:visible')).first();
    await expect(mobileBuyLink).toBeVisible();
  });

  test('should adapt hero section to mobile viewport without horizontal overflow', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Verify main hero heading is visible
    const heroHeading = page.locator('h1', { hasText: /Find Your Dream Property/i });
    await expect(heroHeading).toBeVisible();

    // Check page horizontal scroll width does not cause excessive overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 5); // Allow slight rounding difference
  });
});
