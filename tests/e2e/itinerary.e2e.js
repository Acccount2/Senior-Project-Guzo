const { test, expect } = require('@playwright/test');

test.use({ storageState: { cookies: [], origins: [] } });

test('Full itinerary flow with auth', async ({ page }) => {
  // Sign Up
  await page.goto('http://localhost:3000/auth');
  await page.fill('input[name="email"]', 'testuser@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button:has-text("Sign Up")');
  await page.waitForURL(/verify/);
  await page.fill('input[name="code"]', '123456'); // Mock code for now
  await page.click('button:has-text("Verify")');
  await page.waitForURL(/itineraries/);

  // Login
  await page.goto('http://localhost:3000/auth');
  await page.fill('input[name="email"]', 'testuser@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button:has-text("Login")');
  await page.waitForURL(/itineraries/);

  // Create Itinerary
  await page.fill('input[placeholder="New itinerary name..."]', 'Ethiopia Adventure');
  await page.click('button:has-text("Create")');
  await page.waitForURL(/itineraries\/[^/]+/);

  // Add Destination
  await page.fill('input[placeholder="Search destinations..."]', 'Lalibela');
  await page.click('button:has-text("Add")');
  await expect(page.locator('h4:has-text("Lalibela")')).toBeVisible();

  // Verify Cost
  const cost = await page.textContent('span:has-text("ETB")');
  expect(cost).toContain('ETB');

  // Remove Destination
  await page.click('button:has-text("Remove")');
  await expect(page.locator('h4:has-text("Lalibela")')).not.toBeVisible();

  // Compare Destinations
  await page.click('button:has-text("Compare Destinations")');
  await page.fill('input[placeholder="Search destinations..."]', 'Axum');
  await page.click('button:has-text("Compare")');
  await expect(page.locator('table')).toBeVisible();
});

test('Unauthorized access redirects to auth', async ({ page }) => {
  await page.goto('http://localhost:3000/itineraries/123');
  await page.waitForURL(/auth/);
});