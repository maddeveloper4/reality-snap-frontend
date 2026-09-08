import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly navbar: Locator;
  readonly logo: Locator;
  readonly navBuyLink: Locator;
  readonly navRentLink: Locator;
  readonly navBuildersLink: Locator;
  readonly navAgentsLink: Locator;
  readonly navVendorsLink: Locator;
  readonly loginButton: Locator;
  readonly footer: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navbar = page.locator('nav').first();
    this.logo = page.locator('a[href="/"]').first();
    this.navBuyLink = page.locator('nav a[href*="listingType=sale"]').first();
    this.navRentLink = page.locator('nav a[href*="listingType=rent"]').first();
    this.navBuildersLink = page.locator('nav a[href="/builders"]').first();
    this.navAgentsLink = page.locator('nav a[href="/brokers"]').first();
    this.navVendorsLink = page.locator('nav a[href="/vendors"]').first();
    this.loginButton = page.locator('a[href="/auth/login"]').first();
    this.footer = page.locator('footer').first();
  }

  async goto(path: string = '/') {
    await this.page.addInitScript(() => {
      try {
        window.localStorage.setItem('cookie-consent', JSON.stringify({
          necessary: true,
          analytics: true,
          marketing: true,
          ts: Date.now()
        }));
      } catch (e) {}
    });
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async verifyNavbarVisible() {
    await expect(this.navbar).toBeVisible();
    await expect(this.logo).toBeVisible();
  }

  async clickLogin() {
    await this.loginButton.click();
    await this.page.waitForURL('**/auth/login');
  }

  async toggleTheme() {
    // Look for theme toggle button (with Sun / Moon icon)
    const themeBtn = this.page.locator('button:has(svg)').filter({
      has: this.page.locator('svg')
    }).filter({
      hasNotText: /menu/i
    }).first();
    if (await themeBtn.isVisible()) {
      await themeBtn.click();
    }
  }
}
