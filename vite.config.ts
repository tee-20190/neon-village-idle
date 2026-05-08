import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // Phaser is lazy-loaded into its own runtime chunk; the title screen no
    // longer ships the multi-megabyte Steam capsule master.
    chunkSizeWarningLimit: 1800
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"]
  }
});
