import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.locator('input[name="name"]');
    this.emailInput = page.locator('input[name="email"]');
    this.phoneInput = page.locator('input[name="phone"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.submitButton = page.locator('button[type="submit"]');
  }

  async navigate() {
    await this.goto('/auth/register');
  }

  async selectRole(roleLabel: 'Buyer' | 'Agent' | 'Owner' | 'Builder' | 'Vendor') {
    const roleCard = this.page.locator('button, div').filter({ hasText: new RegExp(`^${roleLabel}$`, 'i') }).or(
      this.page.getByRole('button', { name: new RegExp(roleLabel, 'i') })
    ).first();
    await roleCard.click();
  }

  async fillRegistrationForm(data: { name: string; email: string; phone: string; password: string }) {
    await this.nameInput.fill(data.name);
    await this.emailInput.fill(data.email);
    await this.phoneInput.fill(data.phone);
    await this.passwordInput.fill(data.password);
  }

  async submit() {
    await this.submitButton.click();
  }
}
