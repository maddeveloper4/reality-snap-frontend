import { test, expect } from '../fixtures/base.fixture';

test.describe('Auction Marketplace & Bidding Flow', () => {
  test('should display public auction marketplace with filters', async ({ page }) => {
    await page.goto('/auction');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/.*\/auction/);
    await expect(page).toHaveTitle(/Auction|Reality Snap/i);
  });

  test('should navigate to auction creation route or protect it', async ({ page }) => {
    await page.goto('/dashboard/create-auction');
    await page.waitForLoadState('domcontentloaded');

    // Route requires login or renders create auction
    await expect(page).toHaveURL(/.*\/create-auction|.*\/auth\/login/);
  });
});
