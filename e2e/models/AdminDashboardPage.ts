import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class AdminDashboardPage extends BasePage {
  readonly sidebar: Locator;
  readonly usersLink: Locator;
  readonly propertiesLink: Locator;
  readonly moderationLink: Locator;

  constructor(page: Page) {
    super(page);
    this.sidebar = page.locator('aside').or(page.locator('nav').filter({ hasText: /Admin/i })).first();
    this.usersLink = page.locator('a[href="/admin/users"]').first();
    this.propertiesLink = page.locator('a[href="/admin/properties"]').first();
    this.moderationLink = page.locator('a[href="/admin/moderation"]').first();
  }

  async navigate() {
    await this.goto('/admin');
  }

  async verifyAdminPanelLoaded() {
    await expect(this.page).toHaveURL(/.*\/admin/);
  }
}
