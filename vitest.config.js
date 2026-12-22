import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import vue from "@vitejs/plugin-vue";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { playwright } from "@vitest/browser-playwright";

const plugins = () => [vue(), svelte()];
// Tests run against the sources. The published React and Vue packages point at dist/,
// which tests/packages.test.js checks separately.
const src = pkg => fileURLToPath(new URL(`./packages/${pkg}/src/index.js`, import.meta.url));
const resolve = {
  alias: [
    { find: /^@codecaros\/joinery-react$/, replacement: src("react") },
    { find: /^@codecaros\/joinery-vue$/, replacement: src("vue") },
  ],
};

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    projects: [
      {
        // Server rendering, tokens, registry: plain Node.
        plugins: plugins(),
        resolve,
        esbuild: { jsx: "automatic" },
        test: { name: "node", include: ["tests/*.test.js"], environment: "node" },
      },
      {
        // Behavior: the Gherkin scenarios in registry/components/*.feature, in a real Chromium.
        plugins: plugins(),
        resolve,
        esbuild: { jsx: "automatic" },
        optimizeDeps: { include: ["react", "react-dom/client", "react/jsx-dev-runtime", "vue", "svelte", "@cucumber/gherkin", "@cucumber/messages"] },
        test: {
          name: "behavior",
          // Renders every component the scenarios mount with the Jinja macros (Python), for the "jinja" runs.
          globalSetup: ["tests/behavior/jinja-setup.js"],
          include: ["tests/behavior/*.test.js"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            // Media features the tests switch on, e.g. Windows high contrast (forced-colors: active).
            commands: {
              emulateMedia: async (ctx, options) => { await ctx.page.emulateMedia(options); },
              // A held mouse button at a point of the test's window, for :hover and :active (press.test.js).
              mouseMove: async (ctx, x, y) => {
                const box = await (await ctx.frame()).frameElement().then(el => el.boundingBox());
                await ctx.page.mouse.move(box.x + x, box.y + y);
              },
              mouseDown: async ctx => { await ctx.page.mouse.down(); },
              mouseUp: async ctx => { await ctx.page.mouse.up(); },
              // A real mouse click at a point of the test's window (an iframe), e.g. on a dialog's backdrop.
              clickAt: async (ctx, x, y) => {
                const box = await (await ctx.frame()).frameElement().then(el => el.boundingBox());
                await ctx.page.mouse.click(box.x + x, box.y + y);
              },
            },
          },
        },
      },
    ],
  },
});
