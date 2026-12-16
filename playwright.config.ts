import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60_000,
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: "http://127.0.0.1:3101" },
  webServer: [
    {
      command: "npm run start:lab",
      env: { NODE_ENV: "test", SOFA_E2E_PORT: "3101" },
      url: "http://127.0.0.1:3101/api/status",
    },
    { command: "npm run cast:demo", url: "http://127.0.0.1:4174" },
  ],
});
