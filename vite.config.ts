import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { themeScript } from "./src/preferences";
import { normalizeBase } from "./src/routing";

export default defineConfig(({ mode }) => {
  const { VITE_BASE } = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: normalizeBase(VITE_BASE ?? "/qa-portfolio/"),
    plugins: [
      react(),
      {
        name: "portfolio-pre-paint",
        transformIndexHtml() {
          return [{ tag: "script", children: themeScript, injectTo: "head-prepend" }];
        },
      },
    ],
  };
});
