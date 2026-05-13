import { defineConfig, devices } from '@playwright/test';

const frontendUrl = process.env.E2E_FRONTEND_URL ?? 'http://127.0.0.1:5173';
const backendHealthUrl = process.env.E2E_BACKEND_HEALTH_URL ?? 'http://127.0.0.1:3000/api/health';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: frontendUrl,
    trace: 'on-first-retry'
  },
  webServer: [
    {
      command: 'npm --prefix ../backend run prisma:migrate:deploy && npm --prefix ../backend run db:seed && npm --prefix ../backend run dev',
      url: backendHealthUrl,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    },
    {
      command: 'npm run dev -- --host 127.0.0.1',
      url: frontendUrl,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    }
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
