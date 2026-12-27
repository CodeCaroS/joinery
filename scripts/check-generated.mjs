// The last step of `npm run verify`: generated files are committed as the scripts write them, and none is new
// and forgotten (git diff alone says nothing about a file git does not know).
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const FILES = ["packages/core/css/tokens.css", "packages/core/css/tailwind.css", "packages/core/behaviors/themes.js",
  "packages/core/behaviors/icon-paths.js", "packages/core/design", "packages/python/src/joinery/themes.json",
  "packages/python/src/joinery/grammars.json", "packages/python/src/joinery/icons.json", "docs", "README.md", "DESIGN.md"];
const git = (...args) => execFileSync("git", args, { cwd: fileURLToPath(new URL("..", import.meta.url)), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const diff = git("diff", "HEAD", "--", ...FILES);
const unknown = git("ls-files", "--others", "--exclude-standard", "--", ...FILES);
if (diff || unknown) {
  if (diff) console.error(diff);
  if (unknown) console.error(`Generated, but not in git:\n${unknown}`);
  console.error("Generated files are not committed as they are now. Run npm run build and commit what it changed.");
  process.exit(1);
}
console.log("generated files are committed");
