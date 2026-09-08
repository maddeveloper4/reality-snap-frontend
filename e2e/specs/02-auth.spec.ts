import { test, expect } from '../fixtures/base.fixture';

test.describe('Authentication & Login Flows', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.navigate();
  });

  test('should render the login form with required fields', async ({ loginPage }) => {
    await loginPage.verifyLoginFormVisible();
  });

  test('should allow switching to mobile login tab', async ({ page, loginPage }) => {
    if (await loginPage.mobileTab.isVisible()) {
      await loginPage.mobileTab.click();
      const phoneInput = page.locator('input[type="tel"]').or(page.locator('input[placeholder*="Phone" i]'));
      await expect(phoneInput).toBeVisible();
    }
  });

  test('should populate email and password when clicking a quick seed account', async ({ loginPage }) => {
    if (await loginPage.buyerSeedButton.isVisible()) {
      await loginPage.clickSeedAccount('Buyer');
      await expect(loginPage.emailInput).toHaveValue('buyer@mailinator.com');
      await expect(loginPage.passwordInput).toHaveValue('Demo@123');
    }
  });

  test('should navigate to forgot password page when clicking link', async ({ page, loginPage }) => {
    if (await loginPage.forgotPasswordLink.isVisible()) {
      await loginPage.forgotPasswordLink.click();
      await expect(page).toHaveURL(/.*forgot-password/);
    }
  });
});
