import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LeadsPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly pipelineTab: Locator;
  readonly marketplaceTab: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('h1, h2').filter({ hasText: /Leads/i }).first();
    this.searchInput = page.locator('input[placeholder*="search" i]').first();
    this.pipelineTab = page.locator('button:has-text("Pipeline")').or(page.locator('button:has-text("My Leads")')).first();
    this.marketplaceTab = page.locator('button:has-text("Marketplace")').first();
  }

  async navigate() {
    await this.goto('/dashboard/leads');
  }

  async mockLeadsData(leads: Array<any>) {
    await this.page.route((url) => url.pathname.includes('/api') && url.pathname.includes('/leads'), async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: leads }),
      });
    });
  }
}
