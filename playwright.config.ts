import { defineConfig } from "@playwright/test";

// The repository's fixture server serves the compiled app and synthetic tiles.
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:5186",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run preview:fixtures",
    env: {
      BIBLE_MAP_FIXTURE_PORT: "5186",
      BIBLE_MAP_FIXTURE_CONTROL_PORT: "5187",
    },
    url: "http://127.0.0.1:5186",
  },
});
