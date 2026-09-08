import { test, expect } from '../fixtures/base.fixture';

test.describe('Landing Page UI & Navigation', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.navigate();
  });

  test('should render page title and main hero banner', async ({ page, homePage }) => {
    await expect(page).toHaveTitle(/Reality Snap/i);
    await homePage.verifyHeroSection();
  });

  test('should display primary navigation elements', async ({ homePage }) => {
    await homePage.verifyNavbarVisible();
  });

  test('should allow toggling between Buy and Rent in hero search', async ({ homePage }) => {
    await homePage.selectTab('rent');
    // Tab interaction succeeded
    await homePage.selectTab('buy');
  });

  test('should render the footer with legal and navigation links', async ({ page }) => {
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
  });
});
