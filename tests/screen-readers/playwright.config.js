// Real screen readers (#133): NVDA with Chromium on Windows, VoiceOver with WebKit on macOS, driven by
// Guidepup. Runs in .github/workflows/screen-readers.yml against the built docs site (npm run site).
import { devices } from "@playwright/test";
import { withGuidepup } from "@guidepup/playwright";

const mac = process.platform === "darwin";

export default withGuidepup({
  testDir: ".",
  testMatch: "*.spec.js",
  timeout: 5 * 60 * 1000,
  retries: 1,
  reporter: [["list"], ["html", { open: "never", outputFolder: "../../screen-reader-report" }]],
  use: { baseURL: "http://127.0.0.1:4173/" },
  webServer: { command: "node tests/screen-readers/serve.mjs", cwd: "../..", url: "http://127.0.0.1:4173/", reuseExistingServer: false },
  projects: [mac ? { name: "voiceover-webkit", use: { ...devices["Desktop Safari"] } } : { name: "nvda-chromium", use: { ...devices["Desktop Chrome"] } }],
});
