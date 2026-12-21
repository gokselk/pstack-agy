// Every file the plugin ships with a `#!` line is a script someone runs, so each one names the test that covers it.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const TREE = "plugins/pstack";

const SCRIPTS = {
  "skills/poteto-mode/scripts/watch-pr/watch-pr": "script-inventory.test.mjs",
  "skills/poteto-mode/scripts/worktree-audit.sh": "worktree-audit.test.mjs",
  "skills/show-me-your-work/scripts/log.sh": "script-inventory.test.mjs",
  "skills/statechart/scripts/statechart": "script-inventory.test.mjs",
  "skills/statechart/scripts/statechart.ts": "script-inventory.test.mjs",
  "skills/statechart/scripts/test/java.ts": "script-inventory.test.mjs",
};

test("every script the plugin ships is listed and backed by a test file", () => {
  const shipped = readdirSync(TREE, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && readFileSync(join(entry.parentPath, entry.name)).subarray(0, 2).toString() === "#!")
    .map((entry) => join(entry.parentPath, entry.name).slice(TREE.length + 1).replaceAll("\\", "/"))
    .sort();
  assert.deepEqual(shipped, Object.keys(SCRIPTS).sort(), "Add a test for each new script and list it in SCRIPTS");
  const tests = new Set(readdirSync("tests"));
  for (const [script, file] of Object.entries(SCRIPTS)) {
    assert.ok(tests.has(file), `${script} names missing tests/${file}`);
  }
});
