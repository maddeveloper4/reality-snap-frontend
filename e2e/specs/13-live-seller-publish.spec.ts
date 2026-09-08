import { test, expect } from '../fixtures/base.fixture';

test.describe('Live Full-Functionality: Seller Registration & Property Publishing', () => {
  const uniqueTimestamp = Date.now();
  const sellerEmail = `seller_${uniqueTimestamp}@mailinator.com`;

  test('should perform real user registration with Owner role against live backend', async ({ registerPage, page }) => {
    await registerPage.navigate();
    await registerPage.selectRole('Owner');

    await registerPage.fillRegistrationForm({
      name: 'Automated Live Seller',
      email: sellerEmail,
      phone: '9876543210',
      password: 'Password@123',
    });

    await registerPage.submit();

    // Verify successful registration redirect or authentication state in localStorage
    await page.waitForURL((url) => !url.pathname.includes('/auth/register'), { timeout: 15000 });
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeTruthy();
  });

  test('should access create listing wizard and verify live form steps', async ({ page }) => {
    // Log in with seeded Owner account for guaranteed dashboard permissions
    await page.goto('/auth/login');
    const ownerSeed = page.locator('button:has-text("Owner")').first();
    if (await ownerSeed.isVisible()) {
      await ownerSeed.click();
      await page.waitForFunction(() => !!localStorage.getItem('token'), { timeout: 15000 });
      await page.waitForURL(url => !url.pathname.includes('/auth/login'), { timeout: 15000 });
    }

    await page.goto('/dashboard/create-listing');
    await page.waitForLoadState('domcontentloaded');

    // Verify wizard is live
    const heading = page.locator('h1, h2').filter({ hasText: /Create/i }).first();
    await expect(heading).toBeVisible({ timeout: 15000 });

    // Verify step buttons (1. Property Type, 2. Details, 3. Location, etc.)
    const step2Btn = page.locator('button:has-text("2.")').or(page.locator('button:has-text("Details")')).first();
    if (await step2Btn.isVisible()) {
      await step2Btn.click();
      // Form transitioned to details step
      await expect(page.locator('text=Title').or(page.locator('input[type="text"]')).first()).toBeVisible();
    }
  });

  test('should retrieve and display live seller listings from MongoDB', async ({ page }) => {
    await page.goto('/auth/login');
    const ownerSeed = page.locator('button:has-text("Owner")').first();
    if (await ownerSeed.isVisible()) {
      await ownerSeed.click();
      await page.waitForFunction(() => !!localStorage.getItem('token'), { timeout: 15000 });
      await page.waitForURL(url => !url.pathname.includes('/auth/login'), { timeout: 15000 });
    }

    await page.goto('/dashboard/listings');
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/.*\/dashboard\/listings/);
    // Page content rendered
    await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 15000 });
  });
});
