import { defineConfig } from "@playwright/test";

const base = process.env.VITE_BASE === "/" ? "/" : "/qa-portfolio/";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: `http://127.0.0.1:4182${base}`,
    browserName: "chromium",
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run preview",
    url: `http://127.0.0.1:4182${base}`,
  },
});
