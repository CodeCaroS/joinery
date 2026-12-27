// Builds what goes to npm: plain JavaScript for React and Vue, so a project needs no JSX or .vue
// tooling to use joinery. Svelte ships its .svelte sources, as Svelte libraries do; core ships as is.
// Every file is compiled on its own (no bundling), so imports and tree shaking stay as in src.
import { copyFileSync, cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transformWithOxc } from "vite";
import { compileScript, parse } from "@vue/compiler-sfc";
import { reactTypes, svelteTypes, vueTypes } from "./component-types.mjs";
import { loadRegistry } from "./registry-lib.mjs";

// fileURLToPath, not .pathname: on Windows .pathname is "/C:/…", which path.join turns into "C:\\C:\\…" (#155).
const root = fileURLToPath(new URL("../packages/", import.meta.url));
const components = loadRegistry().elements.filter(e => e.kind === "component");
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
writeFileSync(join(root, "react", "dist", "index.d.ts"), reactTypes(
  components, await import(pathToFileURL(join(root, "react", "dist", "index.js")))));

await build("vue", async (code, file) => {
  const { descriptor, errors } = parse(code, { filename: file });
  if (errors.length) throw new Error(`${file}: ${errors[0].message}`);
  if (descriptor.styles.length) throw new Error(`${file}: styles belong in packages/core/css`);
  const id = file.replace(/\.vue$/, "").toLowerCase();
  return compileScript(descriptor, { id, inlineTemplate: true }).content;
});

writeFileSync(join(root, "vue", "dist", "index.d.ts"), vueTypes(components));
// Svelte ships its sources; only the declarations are built.
mkdirSync(join(root, "svelte", "dist"), { recursive: true });
writeFileSync(join(root, "svelte", "dist", "index.d.ts"), svelteTypes(components));

// Every package carries the license; npm adds LICENSE and README.md from the package folder.
for (const pkg of ["core", "react", "vue", "svelte", "python"]) copyFileSync(new URL("../LICENSE", import.meta.url), join(root, pkg, "LICENSE"));

// Python: the wheel carries the same CSS and behaviors as static files.
const pyStatic = join(root, "python", "src", "joinery", "static");
rmSync(pyStatic, { recursive: true, force: true });
cpSync(join(root, "core", "css"), join(pyStatic, "css"), { recursive: true });
cpSync(join(root, "core", "behaviors"), join(pyStatic, "behaviors"), { recursive: true });
cpSync(join(root, "core", "design"), join(pyStatic, "design"), { recursive: true });

console.log("Built packages/react/dist, packages/vue/dist and packages/python/src/joinery/static.");
