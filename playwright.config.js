// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright Configuration for ContainerComedy Club
 * 
 * This configuration is optimized for Docker container testing
 * with MongoDB Atlas and MCP Server integration.
 */
export default defineConfig({
  // Test directory
  testDir: './tests',
  
  // Maximum time one test can run for
  timeout: 30 * 1000,
  
  // Test execution settings
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter to use
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list']
  ],
  
  // Shared settings for all the projects below
  use: {
    // Base URL for the application under test
    baseURL: process.env.BASE_URL || 'http://localhost:3001',
    
    // Ignore HTTPS errors when testing HTTP endpoints
    ignoreHTTPSErrors: true,
    
    // Bypass Content Security Policy
    bypassCSP: true,
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Screenshot on failure
    screenshot: 'only-on-failure',
    
    // Video recording
    video: process.env.PLAYWRIGHT_VIDEO === 'true' ? 'on' : 'off',
    
    // Maximum time each action such as `click()` can take
    actionTimeout: 10000,
    
    // Emulate user agent
    userAgent: 'Playwright-ContainerComedyClub-Test',
  },

  // Configure projects for major browsers
  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--disable-web-security', '--disable-features=IsolateOrigins,site-per-process']
        }
      },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile viewports
    {
      name: 'Mobile Chrome',
      use: { 
        ...devices['Pixel 5'],
        launchOptions: {
          args: ['--disable-web-security', '--disable-features=IsolateOrigins,site-per-process']
        }
      },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],

  // Run your local dev server before starting the tests
  // Note: In Docker, the app service is already running, so we skip webServer
  // webServer: process.env.CI ? undefined : {
  //   command: 'npm run dev',
  //   url: 'http://localhost:3001',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120 * 1000,
  // },
});
