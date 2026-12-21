// statechart's upstream node suite, and its `scripts/statechart` launcher run the way its SKILL.md gives it.

import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { missing, nativeBash, scratch } from "./tools.mjs";

const SKILL = "plugins/pstack/skills/statechart";
const LAUNCHER = resolve(SKILL, "scripts/statechart").replaceAll("\\", "/");
const CORPUS = join(SKILL, "scripts/test/corpus");
const tail = (text) => text.slice(-6000);

function missingTlc() {
  if (process.env.TLA2TOOLS) return missing("java");
  if (process.env.CI) throw new Error("CI must set TLA2TOOLS to the path of tla2tools.jar");
  return "needs TLA2TOOLS set to the path of tla2tools.jar";
}

const LINUX_ONLY = process.platform !== "linux" && "upstream's TLC-heavy suite runs on Linux only";
const TLC_HEAVY = new Set(["corpus.test.ts", "differential.test.ts", "plain-tlc.test.ts", "tlc-out.test.ts"]);
const files = readdirSync(join(SKILL, "scripts/test"))
  .filter((name) => name.endsWith(".test.ts"))
  .filter((name) => process.env.STATECHART_FULL_SUITE === "true" || !TLC_HEAVY.has(name));

describe("upstream's statechart suite", { skip: LINUX_ONLY, concurrency: Math.max(1, availableParallelism() - 1) }, () => {
  let root, cwd, env;
  before(() => {
    root = scratch("statechart-suite");
    cwd = join(root, "statechart", "scripts");
    const { NODE_TEST_CONTEXT, ...inherited } = process.env;
    env = { ...inherited, XDG_CACHE_HOME: join(root, "cache") };
    cpSync(SKILL, join(root, "statechart"), { recursive: true });
    const win = process.platform === "win32";
    const r = spawnSync("npm", ["install", "--no-audit", "--no-fund"], { cwd, env, shell: win, encoding: "utf8" });
    assert.equal(r.status, 0, tail(`${r.stdout}${r.stderr}`));
  });
  after(() => rmSync(root, { recursive: true, force: true, maxRetries: 10 }));

  for (const file of files)
    test(file, async () => {
      const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", "--test", `test/${file}`], {
        cwd,
        env,
        timeout: 1_200_000,
      });
      let output = "";
      child.stdout.on("data", (chunk) => (output += chunk));
      child.stderr.on("data", (chunk) => (output += chunk));
      const closed = once(child, "close");
      const [code, signal] = await once(child, "exit");
      await Promise.race([closed, sleep(5_000)]);
      const failed = [...new Set(output.split("\n").filter((line) => line.startsWith("✖ ")))].join("\n");
      assert.equal(code, 0, `exit ${code ?? signal}\n${failed}\n\n${tail(output)}`);
      assert.match(output, /^(?:ℹ|#) tests [1-9]/m);
    });
});

describe("statechart launcher (native bash)", () => {
  let dir;
  before(() => {
    dir = scratch("statechart-cli");
  });
  after(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10 }));

  const check = (name, folder = name, { emptyOut = false } = {}) => {
    const cwd = join(dir, folder);
    cpSync(join(CORPUS, name), cwd, { recursive: true, filter: (from) => !/\.(out|exit|dot|mmd|md)$/.test(from) });
    if (emptyOut) mkdirSync(join(cwd, "chart"));
    const view = existsSync(join(cwd, "view.mjs")) ? " --view view.mjs" : "";
    return { cwd, ...nativeBash(`'${LAUNCHER}' ${name}.tla${view} --out chart`, { cwd }) };
  };
  const committed = (name, cwd, file) =>
    assert.equal(readFileSync(join(cwd, "chart", file), "utf8"), readFileSync(join(CORPUS, name, file), "utf8"));

  test("with no spec exits 2 and prints usage", () => {
    const r = nativeBash(`'${LAUNCHER}'`, { cwd: dir });
    assert.equal(r.code, 2, tail(r.output));
    assert.match(r.output, /^Give one SPEC\.tla\.$/m);
    assert.match(r.output, /^Usage: statechart SPEC\.tla \[--config FILE\] \[--view FILE\] \[--out DIR\]$/m);
  });

  test("--tactics on a .tla spec exits 2 before TLC runs", () => {
    const r = nativeBash(`'${LAUNCHER}' Spec.tla --tactics`, { cwd: dir });
    assert.equal(r.code, 2, tail(r.output));
    assert.match(r.output, /--tactics applies only to Lean files\./);
  });

  test("a spec whose rules hold exits 0 and writes the committed chart and report", { skip: missingTlc() }, () => {
    const { cwd, code, output } = check("Login");
    assert.equal(code, 0, tail(output));
    committed("Login", cwd, "report.md");
    committed("Login", cwd, "chart.mmd");
  });

  test("a spec that breaks a rule exits 1 and reports the shortest path", { skip: missingTlc() }, () => {
    const { cwd, code, output } = check("CounterAction");
    assert.equal(code, 1, tail(output));
    committed("CounterAction", cwd, "report.md");
    committed("CounterAction", cwd, "chart.mmd");
  });

  test("an --out folder that exists and is empty gets the chart and the report", { skip: missingTlc() }, () => {
    const { cwd, code, output } = check("Counter", "Counter-empty-out", { emptyOut: true });
    assert.equal(code, 0, tail(output));
    committed("Counter", cwd, "report.md");
    committed("Counter", cwd, "chart.mmd");
  });
});
