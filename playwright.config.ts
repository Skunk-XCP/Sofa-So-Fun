import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Includes three browser sessions and a real 15-second game round.
  timeout: 60_000,
  testMatch: '**/multiplayer.spec.ts',
  use: { baseURL: 'http://localhost:5173' },
  webServer: { command: 'npm run dev', url: 'http://localhost:5173' },
});
