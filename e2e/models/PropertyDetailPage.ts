import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PropertyDetailPage extends BasePage {
  readonly titleHeading: Locator;
  readonly priceDisplay: Locator;
  readonly contactForm: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly messageInput: Locator;
  readonly sendMessageButton: Locator;
  readonly mediaGallery: Locator;

  constructor(page: Page) {
    super(page);
    this.titleHeading = page.locator('h1').first();
    this.priceDisplay = page.locator('text=₹').first();
    this.contactForm = page.locator('form').filter({ hasText: /send message|contact/i }).or(page.locator('form')).first();
    this.nameInput = page.locator('input[placeholder*="full name" i]').first();
    this.emailInput = page.locator('input[placeholder*="email" i]').first();
    this.phoneInput = page.locator('input[placeholder*="phone" i]').first();
    this.messageInput = page.locator('textarea').first();
    this.sendMessageButton = page.locator('button:has-text("Send Message")').or(page.locator('button[type="submit"]')).first();
    this.mediaGallery = page.locator('img[alt*="Property" i]').first();
  }

  async navigateToProperty(propertyId: string) {
    await this.goto(`/properties/${propertyId}`);
    await this.page.waitForSelector('h1', { state: 'visible', timeout: 15000 });
  }

  async mockPropertyData(propertyId: string, customData?: Partial<any>) {
    const defaultData = {
      _id: propertyId,
      title: 'Luxury 3BHK Penthouse in Jubilee Hills',
      price: 25000000,
      propertyType: 'apartment',
      listingType: 'sale',
      status: 'available',
      bedrooms: 3,
      bathrooms: 3,
      area: 3200,
      furnishing: 'furnished',
      possessionStatus: 'ready_to_move',
      isVerified: true,
      description: 'Spectacular luxury penthouse with panoramic city views and world-class amenities.',
      location: {
        address: 'Road No. 36, Jubilee Hills, Hyderabad',
        city: 'Hyderabad',
        locality: 'Jubilee Hills',
        coordinates: [78.4069, 17.4319],
      },
      images: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9',
      ],
      amenities: ['Swimming Pool', 'Gym', 'Clubhouse', '24/7 Security'],
      owner: {
        _id: 'owner-99',
        name: 'John Estates',
        phone: '9876543210',
        email: 'john@example.com',
      },
      createdAt: new Date().toISOString(),
      ...customData,
    };

    await this.page.route((url) => url.pathname.includes('/api') && url.pathname.includes(`/properties/${propertyId}`), async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: defaultData }),
      });
    });

    await this.page.route((url) => url.pathname.includes('/api') && (url.pathname.endsWith('/properties') || url.pathname.includes('/properties?')), async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: [defaultData] }),
      });
    });
  }
}

