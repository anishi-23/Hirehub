import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const frontendDirectory = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(frontendDirectory, "src"),
    },
  },
  build: {
    outDir: path.resolve(frontendDirectory, "dist"),
  },
  server: {
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
