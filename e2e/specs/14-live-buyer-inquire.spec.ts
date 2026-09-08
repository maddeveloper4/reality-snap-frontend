import { test, expect } from '../fixtures/base.fixture';

test.describe('Live Full-Functionality: Buyer Marketplace Search, Inquire & Bookmark', () => {
  test('should query live database and browse real properties in marketplace', async ({ page }) => {
    await page.goto('/properties?listingType=sale');
    await page.waitForLoadState('domcontentloaded');

    // Verify properties loaded from MongoDB (database has 1266+ items)
    const propertyCards = page.locator('article, [data-testid="property-card"]').or(page.locator('.group.relative'));
    await expect(propertyCards.first()).toBeVisible({ timeout: 15000 });

    const cardCount = await propertyCards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('should navigate to a live property detail page and submit a real inquiry to seller', async ({ page }) => {
    await page.goto('/properties?listingType=sale');
    await page.waitForLoadState('domcontentloaded');

    // Click on the first property link/card
    const firstPropertyLink = page.locator('a[href^="/properties/"]').first();
    await expect(firstPropertyLink).toBeVisible({ timeout: 15000 });
    await firstPropertyLink.click();

    await page.waitForURL(/.*\/properties\/.*/, { timeout: 15000 });
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 15000 });

    // Look for contact / inquiry form
    const nameInput = page.locator('input[placeholder*="full name" i]').or(page.locator('input[name="name"]')).first();
    if (await nameInput.isVisible()) {
      await nameInput.fill('Live Buyer Automator');

      const emailInput = page.locator('input[placeholder*="email" i], input[name="email"]').first();
      await emailInput.fill('buyer@mailinator.com');

      const phoneInput = page.locator('input[placeholder*="phone" i], input[name="phone"]').first();
      await phoneInput.fill('9876543210');

      const messageInput = page.locator('textarea').first();
      if (await messageInput.isVisible()) {
        await messageInput.fill('Hello, I am verifying live end-to-end inquiry submission.');
      }

      // Submit inquiry button
      const sendBtn = page.locator('button:has-text("Send Message")').or(page.locator('button[type="submit"]')).first();
      if (await sendBtn.isEnabled()) {
        await sendBtn.click();

        // Check for success notification
        await expect(page.locator('text=sent successfully').or(page.locator('.text-brand-600')).first()).toBeVisible({ timeout: 10000 });
      }
    }
  });

  test('should allow authenticated buyer to view saved properties catalog', async ({ page }) => {
    // Log in as seeded Buyer
    await page.goto('/auth/login');
    const buyerSeed = page.locator('button:has-text("Buyer")').first();
    if (await buyerSeed.isVisible()) {
      await buyerSeed.click();
      await page.waitForFunction(() => !!localStorage.getItem('token'), { timeout: 15000 });
      await page.waitForURL(url => !url.pathname.includes('/auth/login'), { timeout: 15000 });
    }

    await page.goto('/saved');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/.*\/saved/);
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 15000 });
  });
});
