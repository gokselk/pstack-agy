import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { missing, nativeBash, scratch } from "./tools.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "plugins", "pstack", "skills", "poteto-mode", "scripts", "worktree-audit.sh");

test("worktree-audit.sh classifies merged worktrees and matches agy transcripts", { skip: missing("git") }, () => {
  const dir = scratch("wt-audit");
  try {
    const repo = join(dir, "repo");
    const wtRecent = join(dir, "wt-recent");
    const wtSafe = join(dir, "wt-safe");
    const appData = join(dir, "agy-data");
    const logDir = join(appData, "brain", "conv-1", ".system_generated", "logs");
    mkdirSync(repo, { recursive: true });
    mkdirSync(logDir, { recursive: true });

    const git = (cwd, ...args) =>
      execFileSync("git", args, {
        cwd,
        env: {
          ...process.env,
          GIT_AUTHOR_NAME: "Test",
          GIT_AUTHOR_EMAIL: "test@example.com",
          GIT_COMMITTER_NAME: "Test",
          GIT_COMMITTER_EMAIL: "test@example.com",
        },
        encoding: "utf8",
        stdio: "pipe",
      });

    git(repo, "init", "-b", "main");
    writeFileSync(join(repo, "README.md"), "hello\n");
    git(repo, "add", "README.md");
    git(repo, "commit", "-m", "init");

    git(repo, "worktree", "add", "-b", "feat/recent", wtRecent, "main");
    git(repo, "worktree", "add", "-b", "feat/safe", wtSafe, "main");

    // Record wtRecent in an agy transcript (using forward slashes as JSONL often does).
    const wtRecentPosix = wtRecent.replaceAll("\\", "/");
    writeFileSync(
      join(logDir, "transcript.jsonl"),
      `${JSON.stringify({ step_index: 0, content: `Editing "${wtRecentPosix}/README.md"` })}\n`,
    );

    const scriptPosix = SCRIPT.replaceAll("\\", "/");
    const repoPosix = repo.replaceAll("\\", "/");
    const appDataPosix = appData.replaceAll("\\", "/");

    const { code, output } = nativeBash(`bash "${scriptPosix}" -b main "${repoPosix}"`, {
      env: { AGY_APP_DATA_DIR: appDataPosix },
    });
    assert.equal(code, 0, output);

    const rows = output
      .split(/\r?\n/)
      .filter((line) => line.includes("\t"))
      .slice(1) // skip header
      .map((line) => line.split("\t"));

    const byName = (name) => rows.find((cols) => cols[8].replaceAll("\\", "/").endsWith(`/${name}`));
    const recentRow = byName("wt-recent");
    const safeRow = byName("wt-safe");

    assert.ok(recentRow, `missing wt-recent in output:\n${output}`);
    assert.ok(safeRow, `missing wt-safe in output:\n${output}`);

    assert.equal(recentRow[2], "YES", "wt-recent should be merged");
    assert.equal(recentRow[7], "verify-recent-chat", "wt-recent should be flagged verify-recent-chat");
    assert.notEqual(recentRow[6], "-", "wt-recent should have a LAST_CHAT date");

    assert.equal(safeRow[2], "YES", "wt-safe should be merged");
    assert.equal(safeRow[7], "safe", "wt-safe should be safe to remove");
    assert.equal(safeRow[6], "-", "wt-safe should have no LAST_CHAT date");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
