import { defineConfig } from "@playwright/test";

/**
 * Retakes the screenshots in docs/images for docs/how-to-build-paths.md:
 * `pnpm docs:screenshots`. Run it after any change to the screens they show.
 */
const PORT = 4318;

export default defineConfig({
  testDir: "docs/screenshots",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
    deviceScaleFactor: 1,
  },
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: false,
  },
});
