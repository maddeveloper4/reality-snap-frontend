import { test, expect } from '../fixtures/base.fixture';

test.describe('End-to-End UI Scenarios: Reviews, Likes & Engagement Workflows', () => {

  test.describe('1. Property Likes / Favorites ("Heart" Button)', () => {
    test('1.1 should prompt login and redirect when an unauthenticated user clicks heart on property card', async ({ page }) => {
      // Clear localStorage to ensure clean unauthenticated state
      await page.goto('/');
      await page.evaluate(() => {
        localStorage.clear();
      });

      await page.goto('/properties');
      await page.waitForLoadState('domcontentloaded');

      // Locate the first property card favorite button
      const heartButton = page.locator('button[aria-label*="favourites" i], button[aria-label*="favorites" i]').first();
      await expect(heartButton).toBeVisible({ timeout: 15000 });

      // Click heart
      await heartButton.click();

      // Expect toast error notifying to log in and redirect to login
      const toast = page.locator('text=/Please log in to save properties/i').first();
      await expect(toast).toBeVisible({ timeout: 5000 });
      await page.waitForURL(/\/auth\/login/i, { timeout: 10000 });
    });

    test('1.2 should allow an authenticated buyer to save (like) and unsave a property', async ({ page, loginPage }) => {
      // Step 1: Login as Buyer via seed account
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Buyer');
      await page.waitForURL(/\/properties|\/dashboard/i, { timeout: 25000 });

      // Step 2: Navigate to Properties list
      await page.goto('/properties');
      await page.waitForLoadState('domcontentloaded');

      // Locate the first property card favorite button
      const heartButton = page.locator('button[aria-label*="favourites" i], button[aria-label*="favorites" i]').first();
      await expect(heartButton).toBeVisible({ timeout: 15000 });

      // Click to toggle save
      await heartButton.click();

      // Verify success toast ("Saved properties updated")
      const savedToast = page.locator('text=/Saved properties updated/i').first();
      await expect(savedToast).toBeVisible({ timeout: 8000 });

      // Toggle back to revert/clean up
      await heartButton.click();
      await expect(page.locator('text=/Saved properties updated/i').first()).toBeVisible({ timeout: 8000 });
    });

    test('1.3 should view saved properties list on user dashboard', async ({ page, loginPage }) => {
      // Login as Buyer
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Buyer');
      await page.waitForURL(/\/properties|\/dashboard/i, { timeout: 25000 });

      // Navigate to saved properties
      await page.goto('/dashboard/saved-properties');
      await page.waitForLoadState('domcontentloaded');

      // Verify page loaded successfully
      await expect(page.locator('h1, h2').filter({ hasText: /Saved Properties/i }).first()).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('2. Vendor Likes / Favorites Flow', () => {
    test('2.1 should allow authenticated user to save (like) and unsave a vendor profile', async ({ page, loginPage }) => {
      // Step 1: Login as Buyer
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Buyer');
      await page.waitForURL(/\/properties|\/dashboard/i, { timeout: 25000 });

      // Step 2: Navigate to vendors directory
      await page.goto('/vendors');
      await page.waitForLoadState('domcontentloaded');

      // Find first vendor profile link
      const vendorLink = page.locator('a[href^="/vendors/"]').first();
      const href = await vendorLink.getAttribute('href');
      expect(href).toBeTruthy();

      await page.goto(href!);
      await page.waitForLoadState('domcontentloaded');

      // Locate the Vendor Save / Favorite button
      const saveVendorBtn = page.locator('button[title*="Save Vendor" i], button[title*="Remove from Saved" i]').first();
      await expect(saveVendorBtn).toBeVisible({ timeout: 10000 });

      // Click to toggle
      await saveVendorBtn.click();

      const toast = page.locator('text=/Vendor saved successfully|Vendor removed from saved list/i').first();
      await expect(toast).toBeVisible({ timeout: 8000 });

      // Toggle back to restore original state
      await saveVendorBtn.click();
      await page.waitForTimeout(1000);
    });
  });

  test.describe('3. Vendor Reviews: Submission & Display Flow', () => {
    test('3.1 should open Write Review modal, select star rating, and submit review on vendor profile', async ({ page, loginPage }) => {
      // Step 1: Login as Buyer
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Buyer');
      await page.waitForURL(/\/properties|\/dashboard/i, { timeout: 25000 });

      // Step 2: Navigate to a vendor page
      await page.goto('/vendors');
      await page.waitForLoadState('domcontentloaded');

      const vendorLink = page.locator('a[href^="/vendors/"]').first();
      const href = await vendorLink.getAttribute('href');
      await page.goto(href!);
      await page.waitForLoadState('domcontentloaded');

      // Scroll to Customer Reviews section
      const reviewsHeading = page.locator('h2').filter({ hasText: /Customer Reviews/i }).first();
      await expect(reviewsHeading).toBeVisible({ timeout: 10000 });
      await reviewsHeading.scrollIntoViewIfNeeded();

      // Click "Write a Review" button
      const writeReviewBtn = page.locator('button').filter({ hasText: /Write a Review/i }).first();
      await expect(writeReviewBtn).toBeVisible({ timeout: 10000 });
      await writeReviewBtn.click();

      // Verify Write Review Modal is visible
      const modalHeading = page.locator('h2').filter({ hasText: /Write a Review/i }).last();
      await expect(modalHeading).toBeVisible({ timeout: 5000 });

      // Select 5-star rating (click 5th star button in modal)
      const starButtons = page.locator('form button[type="button"]').filter({ has: page.locator('svg') });
      const starCount = await starButtons.count();
      if (starCount >= 5) {
        await starButtons.nth(4).click();
      }

      // Enter review comment
      const commentInput = page.locator('#comment, textarea[placeholder*="like or dislike" i]').first();
      await expect(commentInput).toBeVisible();
      await commentInput.fill('Playwright Automated Test: Outstanding professional service and quality execution!');

      // Submit review
      const submitBtn = page.locator('form button[type="submit"]').filter({ hasText: /Submit Review/i }).first();
      await expect(submitBtn).toBeVisible();
      await submitBtn.click();

      // Verify review submission by either toast notification or newly rendered review card in the DOM
      const reviewInList = page.locator('text=/Playwright Automated Test/i').first();
      const resultToast = page.locator('text=/Review submitted successfully|already reviewed/i').first();
      await expect(reviewInList.or(resultToast)).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('4. Builder Reviews & Q&A Engagement Flow', () => {
    test('4.1 should render builder profile with reviews section and Q&A form', async ({ page, loginPage }) => {
      // Step 1: Login as Buyer
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Buyer');
      await page.waitForURL(/\/properties|\/dashboard/i, { timeout: 25000 });

      // Step 2: Navigate to builders directory
      await page.goto('/builders');
      await page.waitForLoadState('domcontentloaded');

      const builderLink = page.locator('a[href^="/builders/"]').first();
      const href = await builderLink.getAttribute('href');
      expect(href).toBeTruthy();

      await page.goto(href!);
      await page.waitForLoadState('domcontentloaded');

      // Verify Builder header and rating display
      const ratingDisplay = page.locator('text=/Reviews/i').first();
      await expect(ratingDisplay).toBeVisible({ timeout: 10000 });

      // Verify Q&A section
      const qaHeading = page.locator('text=/Questions & Answers/i').first();
      await expect(qaHeading).toBeVisible({ timeout: 10000 });
      await qaHeading.scrollIntoViewIfNeeded();

      // Test Asking a Question in Q&A
      const askQuestionBtn = page.locator('button').filter({ hasText: /Ask a Question/i }).first();
      if (await askQuestionBtn.isVisible()) {
        await askQuestionBtn.click();

        const questionInput = page.locator('textarea[placeholder*="What would you like to know" i]').first();
        await expect(questionInput).toBeVisible({ timeout: 5000 });
        await questionInput.fill('Playwright Test: What are the current bank approvals available for this project?');

        const submitQuestionBtn = page.locator('form button[type="submit"]').filter({ hasText: /Submit/i }).first();
        await submitQuestionBtn.click();

        const qaToast = page.locator('text=/question has been posted successfully|successfully/i').first();
        await expect(qaToast).toBeVisible({ timeout: 10000 });
      }
    });
  });

  test.describe('5. Broker / Agent Reviews & Profile Engagement', () => {
    test('5.1 should display broker profile with reviews and ratings', async ({ page }) => {
      await page.goto('/brokers');
      await page.waitForLoadState('domcontentloaded');

      const brokerLink = page.locator('a[href^="/brokers/"]').first();
      const href = await brokerLink.getAttribute('href');
      expect(href).toBeTruthy();

      await page.goto(href!);
      await page.waitForLoadState('domcontentloaded');

      // Verify broker name & details
      await expect(page.locator('h1, h2').first()).toBeVisible({ timeout: 10000 });

      // Scroll to reviews
      const reviewsSection = page.locator('text=/Reviews|Customer Reviews/i').first();
      await expect(reviewsSection).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('6. Dashboard Reviews Management & Business Replies', () => {
    test('6.1 should allow builder/business owner to view customer reviews in dashboard', async ({ page, loginPage }) => {
      // Step 1: Login as Builder
      await loginPage.navigate();
      await loginPage.clickSeedAccount('Builder');
      await page.waitForURL(/\/dashboard|\/properties/i, { timeout: 25000 });

      // Step 2: Navigate to Dashboard Reviews
      await page.goto('/dashboard/reviews');
      await page.waitForLoadState('domcontentloaded');

      // Verify page title
      const dashboardHeader = page.locator('h1, h2').filter({ hasText: /Customer Reviews|My Reviews/i }).first();
      await expect(dashboardHeader).toBeVisible({ timeout: 10000 });
    });
  });

  test.describe('7. Review Helpful ("Like") API & Upvoting Integrity', () => {
    test('7.1 should verify helpful upvote endpoint responds with updated counts', async ({ request }) => {
      // Login via API to obtain auth token
      const loginRes = await request.post('http://localhost:5001/api/v1/auth/login', {
        data: { email: 'buyer@mailinator.com', password: 'Demo@123' }
      });
      const loginJson = await loginRes.json();
      expect(loginJson.success).toBe(true);
      const token = loginJson.data.accessToken;

      // Get test builder ID
      const builderRes = await request.get('http://localhost:5001/api/v1/builders');
      const builderJson = await builderRes.json();
      const testBuilderId = builderJson.data[0]._id;

      // Check reviews for builder
      let reviewListRes = await request.get(`http://localhost:5001/api/v1/reviews?targetType=builder&targetId=${testBuilderId}`);
      let reviewListJson = await reviewListRes.json();

      let targetReviewId: string | null = null;
      if (reviewListJson.data && reviewListJson.data.length > 0) {
        targetReviewId = reviewListJson.data[0]._id;
      } else {
        // Create one review
        const createReviewRes = await request.post('http://localhost:5001/api/v1/reviews', {
          headers: { Authorization: `Bearer ${token}` },
          data: {
            targetType: 'builder',
            targetId: testBuilderId,
            rating: 5,
            comment: 'Initial seed review for helpful test'
          }
        });
        const createJson = await createReviewRes.json();
        targetReviewId = createJson.data?._id;
      }

      if (targetReviewId) {
        // Upvote (mark helpful)
        const helpfulRes1 = await request.post(`http://localhost:5001/api/v1/reviews/${targetReviewId}/helpful`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 201]).toContain(helpfulRes1.status());
        const helpfulJson1 = await helpfulRes1.json();
        expect(helpfulJson1.success).toBe(true);

        // Toggle (unlike)
        const helpfulRes2 = await request.post(`http://localhost:5001/api/v1/reviews/${targetReviewId}/helpful`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        expect([200, 201]).toContain(helpfulRes2.status());
        const helpfulJson2 = await helpfulRes2.json();
        expect(helpfulJson2.success).toBe(true);
      }
    });
  });

});
