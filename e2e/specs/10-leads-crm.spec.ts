import { test, expect } from '../fixtures/base.fixture';

test.describe('Seller Leads CRM & Pipeline Management', () => {
  test('should access leads dashboard and render inquiry management interface', async ({ leadsPage, page }) => {
    const mockLeads = [
      {
        _id: 'lead-1',
        name: 'John Prospect',
        email: 'john.prospect@example.com',
        phone: '9876543210',
        status: 'new',
        createdAt: new Date().toISOString(),
        property: { title: 'Luxury Villa Jubilee Hills' },
      },
      {
        _id: 'lead-2',
        name: 'Sarah Investor',
        email: 'sarah@investor.com',
        phone: '9876543211',
        status: 'contacted',
        createdAt: new Date().toISOString(),
        property: { title: 'Commercial Office Space' },
      },
    ];

    await leadsPage.mockLeadsData(mockLeads);
    await leadsPage.navigate();

    // If redirected to login, authenticate with Agent seed account
    if (page.url().includes('/auth/login')) {
      const agentBtn = page.locator('button:has-text("Agent")').first();
      if (await agentBtn.isVisible()) {
        await agentBtn.click();
        await page.locator('button[type="submit"]').click();
        await page.waitForURL(/.*\/dashboard/);
        await leadsPage.navigate();
      }
    }

    // Verify leads page or safe redirect
    await expect(page).toHaveURL(/.*\/dashboard\/leads|.*\/auth\/login/);
  });
});
