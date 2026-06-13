import { defineConfig, devices } from '@playwright/test';

const frontendUrl = process.env.E2E_FRONTEND_URL ?? 'http://localhost:5173';
const backendPort = process.env.E2E_BACKEND_PORT ?? '3000';
const backendApiUrl = process.env.E2E_BACKEND_API_URL ?? `http://localhost:${backendPort}/api`;
const backendHealthUrl =
  process.env.E2E_BACKEND_HEALTH_URL ?? `http://localhost:${backendPort}/api/health`;

const backendEnv = {
  ...process.env,
  NODE_ENV: 'test',
  PORT: backendPort,
  DATABASE_URL: process.env.E2E_DATABASE_URL ?? 'file:../../teste2e/.runtime/db/e2e.db',
  FRONTEND_ORIGIN: frontendUrl,
  LOG_DIRECTORY: process.env.E2E_LOG_DIRECTORY ?? '../teste2e/.runtime/logs',
  UPLOADS_ROOT_DIR: process.env.E2E_UPLOADS_ROOT_DIR ?? '../teste2e/.runtime/uploads',
  REGEX_TIMEOUT_MS: process.env.E2E_REGEX_TIMEOUT_MS ?? '2000'
};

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
      command: 'npm --prefix ../backend run dev',
      url: backendHealthUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: backendEnv
    },
    {
      command: 'npm --prefix ../frontend run dev -- --host localhost',
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        ...process.env,
        VITE_API_BASE_URL: backendApiUrl
      }
    }
  ],
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ]
});
