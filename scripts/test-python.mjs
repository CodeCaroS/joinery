// npm run test:python: the unit tests of the Python package, with the same interpreter as the other tests.
import { spawnSync } from "node:child_process";
import { python } from "../tests/python.js";

process.exit(spawnSync(python(), ["-m", "unittest", "discover", "-s", "packages/python/tests"], { stdio: "inherit" }).status ?? 1);
