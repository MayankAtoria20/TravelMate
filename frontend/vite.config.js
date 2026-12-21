import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Local dev: forward /api to the Express server on :5000
  server: { proxy: { "/api": "http://localhost:5000" } },
  test: { environment: "jsdom", globals: true, setupFiles: "./src/test/setup.js" },
});
