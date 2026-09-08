import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PropertiesPage extends BasePage {
  readonly pageHeading: Locator;
  readonly filterToggleButton: Locator;
  readonly gridViewButton: Locator;
  readonly mapViewButton: Locator;
  readonly searchInput: Locator;
  readonly propertyCards: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.locator('h1, h2').filter({ hasText: /properties|homes|explore/i }).first();
    this.filterToggleButton = page.locator('button:has-text("Filters")').or(page.locator('button:has(svg)').filter({ hasText: /filter/i })).first();
    this.gridViewButton = page.locator('button:has(svg)').filter({ hasText: /grid/i }).or(page.locator('button[title*="Grid"]')).first();
    this.mapViewButton = page.locator('button:has(svg)').filter({ hasText: /map/i }).or(page.locator('button[title*="Map"]')).first();
    this.searchInput = page.locator('input[placeholder*="search" i], input[type="search"]').first();
    this.propertyCards = page.locator('[data-testid="property-card"]').or(page.locator('article')).or(page.locator('.group.relative'));
  }

  async navigate(query: string = '?listingType=sale') {
    await this.goto(`/properties${query}`);
  }

  async verifyPageLoaded() {
    await expect(this.page).toHaveURL(/.*properties.*/);
  }
}
