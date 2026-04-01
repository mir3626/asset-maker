/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { geminiProxyPlugin } from "./server/geminiProxy";

export default defineConfig(({ mode }) => {
  // Load .env files into process.env so server middleware can access GEMINI_API_KEY
  const env = loadEnv(mode, process.cwd(), "");
  Object.assign(process.env, env);

  return {
  plugins: [react(), geminiProxyPlugin()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    exclude: ["e2e/**", "node_modules/**"],
  },
};
});
