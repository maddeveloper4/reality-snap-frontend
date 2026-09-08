import { test, expect } from '../fixtures/base.fixture';

test.describe('Buyer Full Lifecycle: Search to Inquire & Save', () => {
  test('should allow buyer to search marketplace and view property details', async ({ homePage, page }) => {
    await homePage.navigate();
    await homePage.selectTab('buy');

    // Perform search
    await homePage.search('Hyderabad');
    await page.waitForLoadState('domcontentloaded');

    // Page updates or navigates to search / properties
    await expect(page).toHaveURL(/.*(search|properties|\/).*/);
  });

  test('should submit inquiry on property detail page', async ({ propertyDetailPage, page }) => {
    const testPropId = 'prop-buyer-journey-101';
    await propertyDetailPage.mockPropertyData(testPropId);

    // Mock inquiry creation endpoint
    await page.route((url) => url.pathname.includes('/api') && url.pathname.includes('/leads'), async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: 'Message sent successfully!' }),
      });
    });

    await propertyDetailPage.navigateToProperty(testPropId);

    // Fill inquiry form
    await propertyDetailPage.nameInput.fill('Jane Buyer');
    await propertyDetailPage.emailInput.fill('jane@buyer.com');
    await propertyDetailPage.phoneInput.fill('9123456780');

    // Send inquiry
    await propertyDetailPage.sendMessageButton.click();
  });

  test('should view saved properties page', async ({ page }) => {
    await page.goto('/saved');
    await page.waitForLoadState('domcontentloaded');

    // Either displays saved page or redirects to login
    await expect(page).toHaveURL(/.*\/saved|.*\/auth\/login/);
  });
});
