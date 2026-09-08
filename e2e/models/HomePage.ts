import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly buyTab: Locator;
  readonly rentTab: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.locator('h1', { hasText: /Find Your Dream Property/i });
    this.searchInput = page.locator('input[placeholder*="Search by city"]').or(page.locator('input[type="text"]').first());
    this.searchButton = page.locator('button:has-text("Search")').or(page.locator('button:has(svg.lucide-search), button:has(svg)').first());
    this.buyTab = page.getByRole('button', { name: /^buy$/i }).or(page.locator('button:has-text("Buy")').first());
    this.rentTab = page.getByRole('button', { name: /^rent$/i }).or(page.locator('button:has-text("Rent")').first());
  }

  async navigate() {
    await this.goto('/');
  }

  async verifyHeroSection() {
    await expect(this.heroHeading).toBeVisible();
  }

  async selectTab(tab: 'buy' | 'rent') {
    if (tab === 'buy') {
      await this.buyTab.click();
    } else {
      await this.rentTab.click();
    }
  }

  async search(query: string) {
    if (await this.searchInput.isVisible()) {
      await this.searchInput.fill(query);
      await this.searchInput.press('Enter');
    }
  }
}
