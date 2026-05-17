import { existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const currentFile = fileURLToPath(import.meta.url);
const scriptsDir = dirname(currentFile);

export const e2eRoot = resolve(scriptsDir, "..");
export const projectRoot = resolve(e2eRoot, "..");
export const backendRoot = resolve(projectRoot, "backend");
export const runtimeRoot = resolve(e2eRoot, ".runtime");
export const runtimeDbRoot = resolve(runtimeRoot, "db");
export const runtimeUploadsRoot = resolve(runtimeRoot, "uploads");
export const runtimeAvatarsRoot = resolve(runtimeUploadsRoot, "avatars");
export const runtimeLogsRoot = resolve(runtimeRoot, "logs");

export const frontendUrl = process.env.E2E_FRONTEND_URL ?? "http://localhost:5173";
export const backendPort = process.env.E2E_BACKEND_PORT ?? "3000";
export const backendApiUrl = process.env.E2E_BACKEND_API_URL ?? `http://localhost:${backendPort}/api`;
export const backendHealthUrl =
  process.env.E2E_BACKEND_HEALTH_URL ?? `http://localhost:${backendPort}/api/health`;

// Prisma resolves relative SQLite paths from backend/prisma/schema.prisma.
// This points to regexriddle/teste2e/.runtime/db/e2e.db without touching backend/prisma/dev.db.
export const e2eDatabaseUrl = "file:../../teste2e/.runtime/db/e2e.db";

// These paths are resolved from the backend process cwd.
export const e2eUploadsRootDir = "../teste2e/.runtime/uploads";
export const e2eLogDirectory = "../teste2e/.runtime/logs";

export function buildBackendEnv(extraEnv = {}) {
  return {
    ...process.env,
    ...extraEnv,
    NODE_ENV: "test",
    PORT: backendPort,
    DATABASE_URL: e2eDatabaseUrl,
    FRONTEND_ORIGIN: frontendUrl,
    LOG_DIRECTORY: e2eLogDirectory,
    UPLOADS_ROOT_DIR: e2eUploadsRootDir,
  };
}

export function buildFrontendEnv(extraEnv = {}) {
  return {
    ...process.env,
    ...extraEnv,
    VITE_API_BASE_URL: backendApiUrl,
  };
}

export function buildPlaywrightEnv(extraEnv = {}) {
  return {
    ...process.env,
    ...extraEnv,
    E2E_FRONTEND_URL: frontendUrl,
    E2E_BACKEND_PORT: backendPort,
    E2E_BACKEND_API_URL: backendApiUrl,
    E2E_BACKEND_HEALTH_URL: backendHealthUrl,
    E2E_DATABASE_URL: e2eDatabaseUrl,
    E2E_LOG_DIRECTORY: e2eLogDirectory,
    E2E_UPLOADS_ROOT_DIR: e2eUploadsRootDir,
    DATABASE_URL: e2eDatabaseUrl,
    LOG_DIRECTORY: e2eLogDirectory,
    UPLOADS_ROOT_DIR: e2eUploadsRootDir,
  };
}

function runCommand(command, args, options = {}) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...options,
  });

  if (result.error) {
    throw result.error;
  }

  if (typeof result.status === "number" && result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} exited with status ${result.status}`);
  }

  if (result.signal) {
    throw new Error(`${command} ${args.join(" ")} was interrupted by signal ${result.signal}`);
  }
}

export function prepareE2eRuntime() {
  cleanupE2eRuntime();

  mkdirSync(runtimeDbRoot, { recursive: true });
  mkdirSync(runtimeAvatarsRoot, { recursive: true });
  mkdirSync(runtimeLogsRoot, { recursive: true });

  const env = buildBackendEnv();

  runCommand("npm", ["run", "prisma:migrate:deploy"], {
    cwd: backendRoot,
    env,
  });

  runCommand("npm", ["run", "db:seed"], {
    cwd: backendRoot,
    env,
  });
}

export function cleanupE2eRuntime() {
  if (!existsSync(runtimeRoot)) return;
  rmSync(runtimeRoot, { recursive: true, force: true });
}
