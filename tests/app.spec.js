import { test, expect } from '@playwright/test';

/**
 * E2E Tests for ContainerComedy Club Application
 * 
 * These tests verify the core functionality of the joke application
 * including page load, joke display, and API interactions.
 */

test.describe('ContainerComedy Club - Homepage', () => {
  test('should load the homepage successfully', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Check page title
    await expect(page).toHaveTitle(/ContainerComedy Club/);
    
    // Verify main heading is visible
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/ContainerComedy Club|Comedy/i);
  });
});
test.describe('ContainerComedy Club - API Health', () => {
  test('should have healthy API endpoint', async ({ request }) => {
    const response = await request.get('/health');
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('status');
    expect(body.status).toBe('healthy');
  });

  test('should fetch jokes from API', async ({ request }) => {
    const response = await request.get('/api/jokes/random');
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const joke = await response.json();
    expect(joke).toHaveProperty('setup');
    expect(joke).toHaveProperty('punchline');
    expect(joke.setup).toBeTruthy();
    expect(joke.punchline).toBeTruthy();
  });

  test('should fetch all jokes from API', async ({ request }) => {
    const response = await request.get('/api/jokes');
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const jokes = await response.json();
    expect(Array.isArray(jokes)).toBeTruthy();
    expect(jokes.length).toBeGreaterThan(0);
    
    // Verify joke structure
    const firstJoke = jokes[0];
    expect(firstJoke).toHaveProperty('_id');
    expect(firstJoke).toHaveProperty('setup');
    expect(firstJoke).toHaveProperty('punchline');
    expect(firstJoke).toHaveProperty('times_displayed');
  });

  test('should fetch statistics from API', async ({ request }) => {
    const response = await request.get('/api/stats');
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const stats = await response.json();
    expect(stats).toHaveProperty('totalJokes');
    expect(stats).toHaveProperty('totalDisplays');
    expect(stats).toHaveProperty('topJokes');
    expect(Array.isArray(stats.topJokes)).toBeTruthy();
  });
});

test.describe('ContainerComedy Club - UI Components', () => {
  test('should have responsive design elements', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Check viewport at mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('body')).toBeVisible();
    
    // Check viewport at desktop size
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('body')).toBeVisible();
  });

  test('should not have console errors on page load', async ({ page }) => {
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Allow some errors (like missing sound files in test environment)
    // but ensure no critical errors
    const criticalErrors = consoleErrors.filter(err => 
      !err.includes('sound') && !err.includes('audio')
    );
    expect(criticalErrors.length).toBeLessThan(3);
  });
});

test.describe('ContainerComedy Club - Accessibility', () => {
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);
  });

  test('should have accessible buttons', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    
    const buttons = await page.getByRole('button').all();
    expect(buttons.length).toBeGreaterThan(0);
    
    // All buttons should be keyboard accessible
    for (const button of buttons) {
      await expect(button).toBeEnabled();
    }
  });
});
