import { test, expect } from '../fixtures/base.fixture';

test.describe('Property Detail Page & Interactions', () => {
  const testPropertyId = 'prop-test-101';

  test.beforeEach(async ({ propertyDetailPage }) => {
    await propertyDetailPage.mockPropertyData(testPropertyId);
    await propertyDetailPage.navigateToProperty(testPropertyId);
  });

  test('should render property title, price, and key specifications', async ({ page, propertyDetailPage }) => {
    await expect(page.locator('h1')).toContainText('Luxury 3BHK Penthouse in Jubilee Hills');
    await expect(page.locator('text=₹').first()).toBeVisible();
    await expect(page.locator('text=3 BHK').or(page.locator('text=3 Beds')).or(page.locator('text=3')).first()).toBeVisible();
  });

  test('should render contact agent / inquiry form with input fields', async ({ propertyDetailPage }) => {
    await expect(propertyDetailPage.nameInput).toBeVisible();
    await expect(propertyDetailPage.emailInput).toBeVisible();
    await expect(propertyDetailPage.phoneInput).toBeVisible();
    await expect(propertyDetailPage.sendMessageButton).toBeVisible();
  });

  test('should display listed amenities', async ({ page }) => {
    await expect(page.getByText('Swimming Pool').first()).toBeVisible();
  });
});
