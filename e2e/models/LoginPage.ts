import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailTab: Locator;
  readonly mobileTab: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly seededAccountsContainer: Locator;
  readonly buyerSeedButton: Locator;
  readonly agentSeedButton: Locator;
  readonly adminSeedButton: Locator;
  readonly registerLink: Locator;
  readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailTab = page.locator('button:has-text("Email")').first();
    this.mobileTab = page.locator('button:has-text("Mobile OTP")').or(page.locator('button:has-text("Mobile")')).first();
    this.emailInput = page.locator('input[type="email"]').first();
    this.passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    this.submitButton = page.locator('button[type="submit"]').first();
    this.seededAccountsContainer = page.locator('text=Quick Test Accounts').locator('..');
    this.buyerSeedButton = page.locator('button:has-text("Buyer")').first();
    this.agentSeedButton = page.locator('button:has-text("Agent")').first();
    this.adminSeedButton = page.locator('button:has-text("Admin")').first();
    this.registerLink = page.locator('a[href="/auth/register"]').first();
    this.forgotPasswordLink = page.locator('a[href="/auth/forgot-password"]').first();
  }

  async navigate() {
    await this.goto('/auth/login');
  }

  async verifyLoginFormVisible() {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.submitButton).toBeVisible();
  }

  async fillCredentials(email: string, pass: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(pass);
  }

  async submit() {
    await this.submitButton.click();
  }

  async clickSeedAccount(role: 'Buyer' | 'Agent' | 'Admin') {
    const btn = this.page.locator(`button:has-text("${role}")`).first();
    await btn.click();
  }
}
