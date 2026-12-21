#!/usr/bin/env node

// Live smoke test runner for pstack-agy using `agy -p`.
// Grades real CLI output for adapter mapping, playbook selection, setup-pstack, and bundled cursor-team-kit skills.
//
// Usage: node scripts/smoke-agy.mjs [case ...]
//   Cases: adapter, poteto-mode, setup-pstack, deslop
//   With no arguments, runs all cases.

import { spawnSync } from "node:child_process";

const CASES = {
  adapter: {
    prompt:
      "/pstack:pstack-agy-adapter Reply in 3 short bullets: what agy tool replaces Cursor Task, what replaces AskQuestion, and what replaces todolist. Do not call any tools.",
    checks: [
      { label: "maps Task to invoke_subagent", re: /invoke_subagent/i },
      { label: "maps AskQuestion to ask_question", re: /ask_question/i },
      { label: "maps todolist to update_steps", re: /update_steps/i },
    ],
  },
  "poteto-mode": {
    prompt:
      "/pstack:poteto-mode Dry run only — do not edit any files or spawn subagents. For a hypothetical bug fix task, reply in 3 short bullets: (1) which playbook file you would open, (2) which agy tool you use for the todolist, and (3) what TypeName you pass to invoke_subagent for a poteto-agent delegate.",
    checks: [
      { label: "selects bug-fix.md playbook", re: /bug-fix\.md/i },
      { label: "uses update_steps", re: /update_steps/i },
      { label: "uses native TypeName poteto-agent", re: /poteto-agent/i },
    ],
  },
  "setup-pstack": {
    prompt:
      "/pstack:setup-pstack Dry run only — do not write or modify any files. Reply in 3 short bullets: (1) what CLI command detects available models in agy, (2) what exact path the model rule is written to in agy, and (3) what default Model value is used when no rule file exists.",
    checks: [
      { label: "uses agy models", re: /agy models/i },
      { label: "targets pstack-models.md", re: /pstack-models\.md/i },
      { label: "defaults to inherit", re: /inherit/i },
    ],
  },
  deslop: {
    prompt:
      "/pstack:deslop Dry run only — do not edit any files. Reply in 1 sentence confirming the deslop skill loaded and naming its first step.",
    checks: [
      { label: "confirms deslop loaded", re: /deslop/i },
      { label: "references diff against main", re: /diff/i },
    ],
  },
};

const requested = process.argv.slice(2);
const names = requested.length > 0 ? requested : Object.keys(CASES);
let failures = 0;

for (const name of names) {
  const spec = CASES[name];
  if (!spec) {
    console.error(`FAIL unknown case: ${name} (valid: ${Object.keys(CASES).join(", ")})`);
    failures += 1;
    continue;
  }
  const result = spawnSync("agy", ["-p", spec.prompt, "--print-timeout", "90s"], {
    encoding: "utf8",
    timeout: 120_000,
  });
  if (result.error || result.status !== 0) {
    console.error(`FAIL ${name}: agy exited ${result.status ?? result.error?.message}`);
    if (result.stderr) console.error(result.stderr.trim());
    failures += 1;
    continue;
  }
  const out = result.stdout ?? "";
  const missed = spec.checks.filter((check) => !check.re.test(out));
  if (missed.length > 0) {
    console.error(`FAIL ${name}: missed ${missed.map((m) => m.label).join(", ")}`);
    console.error(out.trim());
    failures += 1;
  } else {
    console.log(`PASS ${name} (${spec.checks.length}/${spec.checks.length})`);
  }
}

process.exit(failures > 0 ? 1 : 0);
