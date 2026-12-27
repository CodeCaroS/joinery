// Compiles joinery's Tailwind bridge the way an app's build does, with Tailwind's own compiler.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "tailwindcss";

const require = createRequire(import.meta.url);

/** A stylesheet with its relative @imports written into it. */
export function inlineImports(file) {
  const path = typeof file === "string" ? file : fileURLToPath(file);
  return readFileSync(path, "utf8").replace(/@import\s+"(\.[^"]+)";/g, (_, next) => inlineImports(resolve(dirname(path), next)));
}

/** The CSS of an app that imports both, with the utilities of these class names. */
export async function buildTailwind(classes) {
  const loadStylesheet = async (id, base) => {
    const path = id === "tailwindcss" ? require.resolve("tailwindcss/index.css") : id.startsWith(".") ? resolve(base, id) : require.resolve(id);
    return { path, base: dirname(path), content: readFileSync(path, "utf8") };
  };
  const { build } = await compile('@import "@codecaros/joinery-core/tailwind.css";\n@import "tailwindcss";', { base: dirname(fileURLToPath(import.meta.url)), loadStylesheet });
  return build(classes);
}
