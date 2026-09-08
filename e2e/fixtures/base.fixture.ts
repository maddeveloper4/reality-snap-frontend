import { test as baseTest } from '@playwright/test';
import { HomePage } from '../models/HomePage';
import { LoginPage } from '../models/LoginPage';
import { PropertiesPage } from '../models/PropertiesPage';

type CustomFixtures = {
  homePage: HomePage;
  loginPage: LoginPage;
  propertiesPage: PropertiesPage;
};

export const test = baseTest.extend<CustomFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  propertiesPage: async ({ page }, use) => {
    await use(new PropertiesPage(page));
  },
});

export { expect } from '@playwright/test';
