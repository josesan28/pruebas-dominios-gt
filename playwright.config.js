import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // El sitio público no carga los resultados de forma confiable con consultas simultáneas.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  use: {
    baseURL: 'https://gt.nic.gt/',
    storageState: {
      cookies: [],
      origins: [
        {
          origin: 'https://gt.nic.gt',
          localStorage: [
            {
              name: 'test_page_modal_dismissed',
              value: 'true',
            },
          ],
        },
      ],
    },
    trace: 'on-first-retry',
    video: 'on',
    screenshot: 'on',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    }
  ],
});
