import { defineConfig } from "@playwright/test";

const base = process.env.VITE_BASE === "/" ? "/" : "/qa-portfolio/";
const previewPort = process.env.PORTFOLIO_PREVIEW_PORT ?? "4182";
const previewUrl = `http://127.0.0.1:${previewPort}${base}`;

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: previewUrl,
    browserName: "chromium",
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  },
  webServer: {
    command: "npm run preview",
    url: previewUrl,
  },
});
