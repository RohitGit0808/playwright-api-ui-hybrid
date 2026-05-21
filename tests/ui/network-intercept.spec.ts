import { test, expect } from '@playwright/test';

/**
 * Demonstrates network interception with page.route().
 * We intercept and monitor real network calls on SauceDemo to validate
 * that the UI responds correctly to different API states.
 */
test.describe('Network Interception', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.saucedemo.com');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await expect(page).toHaveURL(/inventory/);
  });

  test('should intercept and log all network requests', async ({ page }) => {
    const requests: string[] = [];

    page.on('request', req => {
      requests.push(req.url());
    });

    await page.reload();
    await page.waitForLoadState('networkidle');
    expect(requests.length).toBeGreaterThan(0);
  });

  test('should capture API response data from page', async ({ page }) => {
    const responses: { url: string; status: number }[] = [];

    page.on('response', res => {
      responses.push({ url: res.url(), status: res.status() });
    });

    await page.reload();
    await page.waitForLoadState('networkidle');

    const failedRequests = responses.filter(r => r.status >= 400);
    expect(failedRequests).toHaveLength(0);
  });

  test('should intercept image requests and verify they load', async ({ page }) => {
    const imageRequests: string[] = [];

    await page.route('**/*.png', async (route) => {
      imageRequests.push(route.request().url());
      await route.continue();
    });

    await page.reload();
    await page.waitForLoadState('networkidle');
    expect(imageRequests.length).toBeGreaterThan(0);
  });
});

test.describe('Request Mocking', () => {
  test('should mock a network call to simulate slow network', async ({ page }) => {
    await page.route('**/*', async (route) => {
      await new Promise(resolve => setTimeout(resolve, 100));
      await route.continue();
    });

    const startTime = Date.now();
    await page.goto('https://www.saucedemo.com');
    const loadTime = Date.now() - startTime;

    expect(loadTime).toBeGreaterThan(100);
  });

  test('should abort specific resource types (ads/trackers)', async ({ page }) => {
    const blockedUrls: string[] = [];

    await page.route('**/*.{png,jpg,jpeg,gif,svg}', async (route) => {
      blockedUrls.push(route.request().url());
      await route.abort();
    });

    await page.goto('https://www.saucedemo.com');
    await page.waitForLoadState('domcontentloaded');

    // Page should still load even with images blocked
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });

  test('should modify request headers', async ({ page }) => {
    await page.route('https://www.saucedemo.com/**', async (route) => {
      await route.continue({
        headers: {
          ...route.request().headers(),
          'X-Custom-Test-Header': 'playwright-test',
        },
      });
    });

    await page.goto('https://www.saucedemo.com');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });
});
