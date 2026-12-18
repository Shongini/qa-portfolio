import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { statSync } from "node:fs";
import { themeScript } from "./src/preferences";
import { normalizeBase } from "./src/routing";

export default defineConfig(({ mode }) => {
  const { VITE_BASE } = loadEnv(mode, process.cwd(), "VITE_");
  const cvAvailable = Object.fromEntries((["en", "pl"] as const).map((locale) => {
    const file = statSync(`public/cv/Dawid-Chryc-CV-${locale.toUpperCase()}.pdf`, { throwIfNoEntry: false });
    return [locale, Boolean(file?.isFile() && file.size > 0)];
  }));
  return {
    base: normalizeBase(VITE_BASE ?? "/qa-portfolio/"),
    define: { __CV_AVAILABLE__: JSON.stringify(cvAvailable) },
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
