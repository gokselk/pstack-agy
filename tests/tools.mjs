// Shared helpers for tests/. Run with `node --test tests/` from the repository root.

import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

export function missing(...tools) {
  const absent = tools.filter((tool) => spawnSync(tool, ["--version"], { stdio: "ignore" }).error);
  if (absent.length === 0) return false;
  if (process.env.CI) throw new Error(`CI must install ${absent.join(", ")}`);
  return `needs ${absent.join(", ")} on PATH`;
}

export const scratch = (prefix) => realpathSync.native(mkdtempSync(join(tmpdir(), `pstack-agy-${prefix}-`)));

export const POSIX_SUITE = process.platform === "win32" && "upstream's test harness is POSIX-only";

export const NATIVE_BASH =
  process.platform === "win32"
    ? join(dirname(dirname(dirname(execFileSync("git", ["--exec-path"], { encoding: "utf8" }).trim()))), "bin", "bash.exe")
    : "/bin/bash";

export function nativeBash(command, { cwd, home, env = {} } = {}) {
  const unset = { PYTHONUTF8: undefined, PYTHONIOENCODING: undefined };
  const homeEnv = home ? { HOME: home, USERPROFILE: home } : {};
  const result = spawnSync(NATIVE_BASH, ["-c", `exec 2>&1\n${command}`], {
    cwd,
    env: { ...process.env, ...unset, ...homeEnv, ...env },
    encoding: "utf8",
    timeout: 120_000,
  });
  if (result.error) throw result.error;
  return { code: result.status, output: result.stdout };
}
