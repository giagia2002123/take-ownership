import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
  },
  webServer: [
    {
      command: 'DB_PATH=e2e-test.db uv run uvicorn backend.app.main:app --port 8000',
      url: 'http://localhost:8000/health',
      reuseExistingServer: false,
      timeout: 30000,
      env: { DB_PATH: 'e2e-test.db' },
    },
    {
      command: 'npm run dev --workspace=frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
