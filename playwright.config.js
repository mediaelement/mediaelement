const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './test/e2e',
  timeout: 30_000,
  expect: {
    timeout: 10_000
  },
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },
  projects: [
    {
      name: 'chromium-source',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://127.0.0.1:4173/'
      }
    },
    {
      name: 'chromium-build',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://127.0.0.1:4173/index-build.html'
      }
    },
    {
      name: 'firefox-source',
      use: {
        ...devices['Desktop Firefox'],
        baseURL: 'http://127.0.0.1:4173/'
      }
    },
    {
      name: 'firefox-build',
      use: {
        ...devices['Desktop Firefox'],
        baseURL: 'http://127.0.0.1:4173/index-build.html'
      }
    }
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: true,
    timeout: 120_000
  }
});
