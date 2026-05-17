import { spawnSync } from "node:child_process";
import { buildPlaywrightEnv, cleanupE2eRuntime, e2eRoot, prepareE2eRuntime } from "./e2e-runtime.mjs";

const passthroughArgs = process.argv.slice(2);
let exitCode = 0;

try {
  prepareE2eRuntime();

  const result = spawnSync(
    process.execPath,
    ["--disable-warning=DEP0205", "./node_modules/@playwright/test/cli.js", "test", ...passthroughArgs],
    {
      cwd: e2eRoot,
      stdio: "inherit",
      env: buildPlaywrightEnv(),
      shell: false,
    },
  );

  if (result.error) {
    throw result.error;
  }

  exitCode = result.status ?? (result.signal ? 1 : 0);
} catch (error) {
  exitCode = 1;
  console.error(error instanceof Error ? error.message : error);
} finally {
  cleanupE2eRuntime();
}

process.exit(exitCode);
