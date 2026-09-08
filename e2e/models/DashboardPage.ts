import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly dashboardHeader: Locator;
  readonly sidebar: Locator;
  readonly statsContainer: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardHeader = page.locator('h1, h2').filter({ hasText: /dashboard|overview|properties/i }).first();
    this.sidebar = page.locator('aside').or(page.locator('[data-testid="sidebar"]')).first();
    this.statsContainer = page.locator('text=Total Listings').or(page.locator('text=Active Listings')).first();
  }

  async navigate() {
    await this.goto('/dashboard');
  }

  async verifyRedirectToLogin() {
    await expect(this.page).toHaveURL(/.*\/auth\/login/);
  }
}
