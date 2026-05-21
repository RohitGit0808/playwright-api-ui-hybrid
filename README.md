# Playwright API + UI Hybrid Testing

Demonstrates how to combine **API testing** and **UI testing** in a single Playwright project — including network interception, request mocking, and validating that UI reflects API data.

![Playwright Tests](https://github.com/<your-username>/playwright-api-ui-hybrid/actions/workflows/playwright.yml/badge.svg)

---

## What This Project Demonstrates

| Technique | Description |
|---|---|
| Pure API Tests | REST API testing using `request` fixture (GET, POST, PUT, DELETE) |
| Network Interception | `page.route()` to intercept, monitor, and modify network calls |
| Request Mocking | Returning fake responses to test UI error/empty states |
| API-driven UI Setup | Use API to create state, then verify UI reflects it |
| Request Modification | Inject custom headers into outgoing requests |
| Resource Blocking | Block images/trackers to speed up tests |

---

## Project Structure

```
playwright-api-ui-hybrid/
├── tests/
│   ├── api/
│   │   └── users.api.spec.ts       # Pure REST API tests (CRUD)
│   └── ui/
│       ├── network-intercept.spec.ts  # Network interception & mocking
│       └── api-ui-validation.spec.ts  # Validate UI matches API data
├── test-data/
│   └── mockData.ts                 # Mock API response payloads
├── .github/
│   └── workflows/
│       └── playwright.yml          # Parallel CI jobs for API and UI
└── playwright.config.ts
```

---

## Key Playwright APIs Used

```typescript
// Intercept all requests to a URL pattern
await page.route('**/api/**', async (route) => {
  await route.fulfill({
    status: 200,
    body: JSON.stringify({ data: mockData }),
  });
});

// Monitor actual network responses
page.on('response', async (response) => {
  const body = await response.json();
  // validate body matches expected schema
});

// Use API request context to call REST endpoints
const response = await request.get('/api/users/1');
const user = await response.json();
```

---

## Getting Started

```bash
git clone https://github.com/<your-username>/playwright-api-ui-hybrid.git
cd playwright-api-ui-hybrid
npm install
npx playwright install
```

### Run Tests

```bash
# Run all tests
npm test

# Run only API tests
npm run test:api

# Run only UI tests
npm run test:ui-tests

# Interactive UI mode
npm run test:ui
```

---

## Why Hybrid Testing?

- **Faster**: API setup is 10x faster than UI setup for preconditions
- **More reliable**: API calls don't flake like UI interactions
- **Better coverage**: Test UI error states (500 errors, empty responses) that are hard to reproduce manually
- **Real-world pattern**: Used in professional test automation at scale

---

## Technologies Used

- [Playwright](https://playwright.dev/) v1.44+ (API + Browser)
- [ReqRes](https://reqres.in/) — free REST API for testing
- TypeScript
- GitHub Actions
