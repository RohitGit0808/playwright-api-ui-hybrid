import { test, expect } from '@playwright/test';

/**
 * Pure API tests using Playwright's APIRequestContext.
 * These test the ReqRes public API (https://reqres.in) — a free REST API for testing.
 */
test.describe('Users API', () => {
  test('GET /api/users - should return paginated user list', async ({ request }) => {
    const response = await request.get('/api/users?page=1');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body).toHaveProperty('data');
    expect(body.data).toBeInstanceOf(Array);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body).toHaveProperty('total');
    expect(body).toHaveProperty('page', 1);
  });

  test('GET /api/users/:id - should return single user', async ({ request }) => {
    const response = await request.get('/api/users/2');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.data).toHaveProperty('id', 2);
    expect(body.data).toHaveProperty('email');
    expect(body.data).toHaveProperty('first_name');
    expect(body.data).toHaveProperty('last_name');
  });

  test('GET /api/users/:id - should return 404 for non-existent user', async ({ request }) => {
    const response = await request.get('/api/users/999');
    expect(response.status()).toBe(404);
  });

  test('POST /api/users - should create a new user', async ({ request }) => {
    const newUser = { name: 'John Tester', job: 'QA Engineer' };
    const response = await request.post('/api/users', { data: newUser });
    expect(response.status()).toBe(201);

    const body = await response.json();
    expect(body).toHaveProperty('id');
    expect(body.name).toBe(newUser.name);
    expect(body.job).toBe(newUser.job);
    expect(body).toHaveProperty('createdAt');
  });

  test('PUT /api/users/:id - should update an existing user', async ({ request }) => {
    const updatedData = { name: 'Jane Tester', job: 'Senior QA' };
    const response = await request.put('/api/users/2', { data: updatedData });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.name).toBe(updatedData.name);
    expect(body.job).toBe(updatedData.job);
    expect(body).toHaveProperty('updatedAt');
  });

  test('DELETE /api/users/:id - should delete a user', async ({ request }) => {
    const response = await request.delete('/api/users/2');
    expect(response.status()).toBe(204);
  });

  test('POST /api/register - should register a user successfully', async ({ request }) => {
    const response = await request.post('/api/register', {
      data: { email: 'eve.holt@reqres.in', password: 'pistol' },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('token');
  });

  test('POST /api/register - should fail without password', async ({ request }) => {
    const response = await request.post('/api/register', {
      data: { email: 'eve.holt@reqres.in' },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toContain('Missing password');
  });
});
