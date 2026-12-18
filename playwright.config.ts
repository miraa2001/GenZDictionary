import { defineConfig } from '@playwright/test';
const chrome = { channel: process.env.PLAYWRIGHT_CHANNEL };
export default defineConfig({
  testDir: './e2e', timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:4173', headless: true },
  webServer: { command: 'npm run preview -- --port 4173', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...chrome, viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...chrome, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'safari', testMatch: /mobile-layout.spec.ts/, use: { browserName: 'webkit', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, launchOptions: { timeout: 20000 } } },
  ],
});
