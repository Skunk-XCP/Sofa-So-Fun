import { defineConfig } from "@playwright/test";
export default defineConfig({
  timeout: 60_000,
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: "http://localhost:3001" },
  webServer: [
    { command: "npm run start:lab", url: "http://localhost:3001/api/status" },
    { command: "npm run cast:demo", url: "http://127.0.0.1:4174" },
  ],
});
