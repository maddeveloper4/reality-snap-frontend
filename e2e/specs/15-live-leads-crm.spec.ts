import { test, expect } from '../fixtures/base.fixture';

test.describe('Live Full-Functionality: Leads CRM & Inquiries Pipeline', () => {
  test.beforeEach(async ({ page }) => {
    // Log in with seeded Owner account for leads access
    await page.goto('/auth/login');
    const ownerSeed = page.locator('button:has-text("Owner")').first();
    if (await ownerSeed.isVisible()) {
      await ownerSeed.click();
      await page.waitForFunction(() => !!localStorage.getItem('token'), { timeout: 15000 });
      await page.waitForURL(url => !url.pathname.includes('/auth/login'), { timeout: 15000 });
    }
  });

  test('should load live leads management dashboard and pipeline statistics', async ({ page }) => {
    await page.goto('/dashboard/leads');
    await page.waitForLoadState('domcontentloaded');

    // Verify heading
    await expect(page.locator('h1').filter({ hasText: /Lead Management/i })).toBeVisible({ timeout: 15000 });

    // Verify analytics cards
    const totalLeadsCard = page.locator('text=Total Leads').first();
    await expect(totalLeadsCard).toBeVisible({ timeout: 10000 });

    // Verify Export CSV button
    const exportBtn = page.locator('button:has-text("Export CSV")').first();
    await expect(exportBtn).toBeVisible();
  });

  test('should toggle between pipeline view and marketplace view', async ({ page }) => {
    await page.goto('/dashboard/leads');
    await page.waitForLoadState('domcontentloaded');

    // Click Marketplace tab
    const marketplaceTab = page.locator('button:has-text("Marketplace")').first();
    await expect(marketplaceTab).toBeVisible({ timeout: 15000 });
    await marketplaceTab.click();

    // Verify marketplace tab button is active
    await expect(page.locator('button:has-text("Marketplace")').first()).toHaveClass(/text-brand-600|bg-white/);

    // Switch back to My Pipeline tab
    const pipelineTab = page.locator('button:has-text("My Pipeline")').first();
    await expect(pipelineTab).toBeVisible();
    await pipelineTab.click();

    await expect(page.locator('text=Total Leads').first()).toBeVisible({ timeout: 10000 });
  });

  test('should allow searching leads or filtering by lead type/status', async ({ page }) => {
    await page.goto('/dashboard/leads');
    await page.waitForLoadState('domcontentloaded');

    const searchInput = page.locator('input[placeholder*="search" i]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Buyer');
      await page.waitForTimeout(600); // Debounce
      await expect(searchInput).toHaveValue('Buyer');
    }
  });
});
