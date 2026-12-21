---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration."
disable-model-invocation: true
---

# Swarm

In Antigravity (`agy`), map the Cursor names in this skill with these rows. The `pstack-agy-adapter` skill has the full map. If a Cursor field has no row in either, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

Set `Model` on `invoke_subagent` only when the user's `pstack-models.md` rule specifies a model supported by `agy`. Otherwise omit `Model` (or pass `"inherit"`), which uses your current session model.

Antigravity has no Cursor Automations, Bugbot, Cursor cloud agents, Cursor Projects, or built-in PR tool. When a step needs one, put one line in your reply, `Skipped in agy: <step>. <reason>.`, then continue to the next step. Do not stop, ask, or retry.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `Task` | `invoke_subagent`. For parallel fan-out, issue multiple `invoke_subagent` calls in the same turn (or `run_workflow` for staged/code-driven orchestration). Set `TypeName: "self"` (or `"research"` for read-only lookups), a distinct 2-5 word `Role`, and a self-contained `Prompt`. |
| Open a todolist, or copy steps into the todolist tool | `update_steps` with the full ordered list of 3-12 short imperative steps (`pending`, `in_progress`, `done`, `skipped`, `failed`). Send it in parallel with your first tool call for each step. |
| Run another pstack skill (`/name` or "the **name** skill") | Activate and read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. When telling the user to type it, write `/<name>` (or `/pstack:<name>` for `agy -p`). |
| `subagent_type: generalPurpose` | `TypeName: "self"` on `invoke_subagent`. |
| `environment: "cloud"` | `Workspace: "branch"` (isolated clone) or `Workspace: "share"` (shared repo storage) on `invoke_subagent`. Tell the worker which branch or commit to check out. |
| `environment: "local"` | Omit `Workspace` (defaults to `"inherit"`). |
| `cloud_base_branch: <b>` | Tell the worker in `Prompt` to check out `<b>` first. |
| `run_in_background: true` | Omit. `invoke_subagent` always runs in the background and notifies you automatically when it finishes or replies—do not poll. |
| A pstack file in a `Task` brief, such as a reference prompt or a playbook | Give the resolved absolute path under `<pstack>/skills/<name>/<path>` so the subagent can open it directly with `read_file`. Tell the subagent to read `<pstack>/skills/pstack-agy-adapter/SKILL.md` first if it follows a pstack skill or reference prompt. |
| `claude-<family>-<version>-<effort>[-fast]`, such as `claude-opus-5-5-xhigh-fast` | If available in your `agy` plan/model selector, pass that model name; otherwise map to `"pro"` (complex work), `"flash"` (simple tasks), `"flash_lite"` (trivial/high-volume), or `"inherit"`. Drop `-fast`. |
| `auto` or `inherit-parent` | Omit `Model` or pass `"inherit"`. |
| The `Task` tool rejects the slug | Retry `invoke_subagent` with `Model: "inherit"` and note the fallback once. |
| Cursor cloud agents, Cursor Projects and their Project workers | `environment: "cloud"` maps to `Workspace: "branch"` or `"share"` on `invoke_subagent`. Skip steps that depend on Cursor's cloud agent dashboard or Project UI. |

## Start

Open a todolist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Pick the worker model from the `swarm workers` line in `~/.gemini/config/rules/pstack-models.md`. If the rule or that line is missing, use `claude-opus-5-5-high-fast`. For `auto` or `inherit-parent`, omit `model` so the workers run on the parent model. If the Task tool rejects a slug, use the default and say so. If it rejects the default, use the closest valid slug of the same family from its error message. For a model race, name each arm's model up front. Pick each subagent's reasoning level for the job, per the Subagents section of the **poteto-mode** skill.
4. Give each worker its own writable output when it writes. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Spawn all N workers in one message with `subagent_type: generalPurpose`, `environment: "cloud"`, `run_in_background: true`, and the step 3 model, left unset for `auto` or `inherit-parent`. Use `environment: "local"` only when the worker needs access to something on the user's computer.

When a worker must start from a non-default pushed branch, pass `cloud_base_branch`.

Every brief stands alone. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
