import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 5188, strictPort: true, watch: { ignored: ["**/raw-images/**", "**/image-jobs/**", "**/dist/**"] } },
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
