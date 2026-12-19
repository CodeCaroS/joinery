// Sets one version on the repository and all four packages, including core as a dependency.
// Usage: npm run set-version -- 0.13.0
import { readFileSync, writeFileSync } from "node:fs";

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version ?? "")) {
  console.error("Usage: npm run set-version -- <major.minor.patch>");
  process.exit(1);
}
for (const path of ["package.json", ...["core", "react", "vue", "svelte"].map(p => `packages/${p}/package.json`)]) {
  const url = new URL(`../${path}`, import.meta.url);
  const pkg = JSON.parse(readFileSync(url, "utf8"));
  pkg.version = version;
  if (pkg.dependencies?.["@codecaros/joinery-core"]) pkg.dependencies["@codecaros/joinery-core"] = version;
  writeFileSync(url, JSON.stringify(pkg, null, 2) + "\n");
}
// The Python package carries the same version.
const pyproject = new URL("../packages/python/pyproject.toml", import.meta.url);
writeFileSync(pyproject, readFileSync(pyproject, "utf8").replace(/^version = ".*"$/m, `version = "${version}"`));
console.log(`Version ${version}. Run npm install to update package-lock.json, then add it to CHANGELOG.md.`);
