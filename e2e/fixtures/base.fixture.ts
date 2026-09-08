import { test as baseTest } from '@playwright/test';
import { HomePage } from '../models/HomePage';
import { LoginPage } from '../models/LoginPage';
import { PropertiesPage } from '../models/PropertiesPage';
import { PropertyDetailPage } from '../models/PropertyDetailPage';
import { DashboardPage } from '../models/DashboardPage';
import { RegisterPage } from '../models/RegisterPage';
import { CreateListingPage } from '../models/CreateListingPage';
import { LeadsPage } from '../models/LeadsPage';
import { AdminDashboardPage } from '../models/AdminDashboardPage';

type CustomFixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  propertiesPage: PropertiesPage;
  propertyDetailPage: PropertyDetailPage;
  dashboardPage: DashboardPage;
  registerPage: RegisterPage;
  createListingPage: CreateListingPage;
  leadsPage: LeadsPage;
  adminDashboardPage: AdminDashboardPage;
};

export const test = baseTest.extend<CustomFixtures>({
  page: async ({ page }, use) => {
    await page.addInitScript(() => {
      try {
        window.localStorage.setItem('cookie-consent', JSON.stringify({
          necessary: true,
          analytics: true,
          marketing: true,
          ts: Date.now()
        }));
      } catch (e) {}
    });
    await use(page);
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  propertiesPage: async ({ page }, use) => {
    await use(new PropertiesPage(page));
  },
  propertyDetailPage: async ({ page }, use) => {
    await use(new PropertyDetailPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  createListingPage: async ({ page }, use) => {
    await use(new CreateListingPage(page));
  },
  leadsPage: async ({ page }, use) => {
    await use(new LeadsPage(page));
  },
  adminDashboardPage: async ({ page }, use) => {
    await use(new AdminDashboardPage(page));
  },
});

export { expect } from '@playwright/test';
