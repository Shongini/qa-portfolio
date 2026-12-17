import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { normalizeBase } from "./src/routing";

export default defineConfig(({ mode }) => {
  const { VITE_BASE } = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: normalizeBase(VITE_BASE ?? "/qa-portfolio/"),
    plugins: [react()],
    server: {
      watch: { ignored: ["**/.phase1-baseline/**"] },
      fs: {
        deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.phase1-baseline/**"],
      },
    },
  };
});
