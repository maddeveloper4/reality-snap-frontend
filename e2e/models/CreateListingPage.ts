import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CreateListingPage extends BasePage {
  readonly pageHeading: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly publishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.locator('h1, h2').filter({ hasText: /Create New Listing|Create Listing/i }).first();
    this.nextButton = page.locator('button:has-text("Next")');
    this.previousButton = page.locator('button:has-text("Previous")');
    this.publishButton = page.locator('button:has-text("Publish Listing")');
  }

  async navigate() {
    await this.goto('/dashboard/create-listing');
  }

  async goToStep(stepNumber: number) {
    const stepBtn = this.page.locator(`button:has-text("${stepNumber}.")`).first();
    if (await stepBtn.isVisible()) {
      await stepBtn.click();
    }
  }

  async fillBasicDetails(details: { title: string; description: string; price: string; size: string; bedrooms?: string }) {
    const titleInput = this.page.locator('input[value*=""], input[type="text"]').filter({ hasNotText: /search/i }).first();
    if (await titleInput.isVisible()) {
      await titleInput.fill(details.title);
    }
  }
}
