// Builds what goes to npm: plain JavaScript for React and Vue, so a project needs no JSX or .vue
// tooling to use joinery. Svelte ships its .svelte sources, as Svelte libraries do; core ships as is.
// Every file is compiled on its own (no bundling), so imports and tree shaking stay as in src.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { transformWithOxc } from "vite";
import { compileScript, parse } from "@vue/compiler-sfc";

const root = new URL("../packages/", import.meta.url).pathname;
// Local imports point at the compiled files.
const relink = code => code.replace(/(from\s+["']\.\/[^"']+)\.(jsx|vue)(["'])/g, "$1.js$3");

async function build(pkg, compile) {
  const src = join(root, pkg, "src");
  const dist = join(root, pkg, "dist");
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  for (const file of readdirSync(src).sort()) {
    const code = readFileSync(join(src, file), "utf8");
    const out = file.endsWith(".js") ? code : await compile(code, file);
    writeFileSync(join(dist, file.replace(/\.(jsx|vue)$/, ".js")), relink(out));
  }
}

await build("react", async (code, file) =>
  (await transformWithOxc(code, file, { lang: "jsx", jsx: { runtime: "automatic" } })).code);

await build("vue", async (code, file) => {
  const { descriptor, errors } = parse(code, { filename: file });
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`);
  if (descriptor.styles.length) throw new Error(`${file}: styles belong in packages/core/css`);
  const id = file.replace(/\.vue$/, "").toLowerCase();
  return compileScript(descriptor, { id, inlineTemplate: true }).content;
});

// Every package carries the license; npm adds LICENSE and README.md from the package folder.
for (const pkg of ["core", "react", "vue", "svelte"]) copyFileSync(new URL("../LICENSE", import.meta.url), join(root, pkg, "LICENSE"));

console.log("Built packages/react/dist and packages/vue/dist.");
