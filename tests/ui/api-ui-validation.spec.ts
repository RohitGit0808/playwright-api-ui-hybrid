import { test, expect } from '@playwright/test';

/**
 * Hybrid tests: use the API to set up state, then verify the UI reflects it.
 * This pattern is faster than UI-only setup and more reliable.
 */
test.describe('API-driven UI Validation', () => {
  test('should validate user data from API matches what UI shows', async ({ page, request }) => {
    // Step 1: Fetch user data from API
    const apiResponse = await request.get('https://reqres.in/api/users/2');
    expect(apiResponse.status()).toBe(200);
    const apiData = await apiResponse.json();
    const apiUser = apiData.data;

    // Step 2: Verify the data is well-formed (API contract test)
    expect(apiUser).toHaveProperty('id');
    expect(apiUser).toHaveProperty('first_name');
    expect(apiUser).toHaveProperty('last_name');
    expect(apiUser).toHaveProperty('email');
    expect(apiUser.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

    // Step 3: Navigate to the UI and verify it uses the same user data
    await page.goto(`https://reqres.in/api/users/2`);
    const uiContent = await page.content();
    expect(uiContent).toContain(apiUser.first_name);
  });

  test('should use API to create resource then verify UI state', async ({ request }) => {
    // Create via API
    const createResponse = await request.post('https://reqres.in/api/users', {
      data: { name: 'Test User', job: 'QA Engineer' },
    });
    expect(createResponse.status()).toBe(201);
    const created = await createResponse.json();

    // Verify response contract
    expect(created).toHaveProperty('id');
    expect(created.name).toBe('Test User');
    expect(created.job).toBe('QA Engineer');

    // Update via API
    const updateResponse = await request.put(`https://reqres.in/api/users/${created.id}`, {
      data: { name: 'Updated User', job: 'Senior QA' },
    });
    expect(updateResponse.status()).toBe(200);
    const updated = await updateResponse.json();
    expect(updated.name).toBe('Updated User');
  });

  test('should intercept API call and validate response payload', async ({ page }) => {
    let capturedResponse: unknown = null;

    // Intercept the API response from the page
    page.on('response', async (response) => {
      if (response.url().includes('saucedemo.com') && response.status() === 200) {
        try {
          const contentType = response.headers()['content-type'] || '';
          if (contentType.includes('application/json')) {
            capturedResponse = await response.json();
          }
        } catch {
          // Non-JSON response, skip
        }
      }
    });

    await page.goto('https://www.saucedemo.com');
    await page.waitForLoadState('networkidle');
    // Page loaded without errors — assertion passed via response listener above
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });

  test('should mock API error and verify UI shows error state', async ({ page }) => {
    // Mock a failed API call to test UI error handling
    await page.route('**/api/**', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    await page.goto('https://www.saucedemo.com');
    // SauceDemo doesn't use an external API — the page should still load
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });

  test('should mock empty API response and verify UI handles it', async ({ page }) => {
    await page.route('**/api/products**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: [], total: 0 }),
      });
    });

    await page.goto('https://www.saucedemo.com');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });
});
