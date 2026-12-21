---
name: arena
description: "Spawn N parallel candidates at the same task, pick a base, graft the strongest parts of the losers into it. Use for /arena, 'arena this', 'throw it in the arena', or when one attempt at a non-trivial artifact would lock in the wrong shape."
disable-model-invocation: true
---

# Arena

In Antigravity (`agy`), map the Cursor names in this skill with these rows. The `pstack-agy-adapter` skill has the full map. If a Cursor field has no row in either, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

Set `Model` on `invoke_subagent` only when the user's `pstack-models.md` rule specifies a model supported by `agy`. Otherwise omit `Model` (or pass `"inherit"`), which uses your current session model.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `Task` | `invoke_subagent`. For parallel fan-out, issue multiple `invoke_subagent` calls in the same turn (or `run_workflow` for staged/code-driven orchestration). Set `TypeName: "self"` (or `"research"` for read-only lookups), a distinct 2-5 word `Role`, and a self-contained `Prompt`. |
| Open a todolist, or copy steps into the todolist tool | `update_steps` with the full ordered list of 3-12 short imperative steps (`pending`, `in_progress`, `done`, `skipped`, `failed`). Send it in parallel with your first tool call for each step. |
| Run another pstack skill (`/name` or "the **name** skill") | Activate and read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. When telling the user to type it, write `/<name>` (or `/pstack:<name>` for `agy -p`). |
| `subagent_type: generalPurpose` | `TypeName: "self"` on `invoke_subagent`. |
| `readonly: true` | `TypeName: "research"` on `invoke_subagent`, and state "read-only: do not edit, write, or commit files" in `Prompt`. Verify `git status` afterward if needed. |
| `run_in_background: true` | Omit. `invoke_subagent` always runs in the background and notifies you automatically when it finishes or replies—do not poll. |
| A pstack file in a `Task` brief, such as a reference prompt or a playbook | Give the resolved absolute path under `<pstack>/skills/<name>/<path>` so the subagent can open it directly with `read_file`. Tell the subagent to read `<pstack>/skills/pstack-agy-adapter/SKILL.md` first if it follows a pstack skill or reference prompt. |
| `claude-<family>-<version>-<effort>[-fast]`, such as `claude-opus-5-5-xhigh-fast` | If available in your `agy` plan/model selector, pass that model name; otherwise map to `"pro"` (complex work), `"flash"` (simple tasks), `"flash_lite"` (trivial/high-volume), or `"inherit"`. Drop `-fast`. |
| A `gemini-*` or other slug | Pass the matching Antigravity model (e.g. `Gemini Neon (XHigh)` / `Gemini Carbon (High)` / `Gemini Hydrogen (Medium)`) or tier (`"pro"`, `"flash"`, `"flash_lite"`, `"inherit"`). If unsure, omit `Model` (defaults to `"inherit"`). |
| `auto` or `inherit-parent` | Omit `Model` or pass `"inherit"`. |
| The `Task` tool rejects the slug | Retry `invoke_subagent` with `Model: "inherit"` and note the fallback once. |

Open a todolist with one entry per phase (Frame, Fan out, Cross-judge, Pick, Graft, Verify) before launching anything.

## Phase A: Frame

Every candidate gets the same prompt, so the prompt is the contract.

1. State the artifact each candidate is producing.
2. Derive the rubric, 3-6 concrete gradeable criteria for what success looks like on *this* task. It is the picker's tool in Phase D. Candidates only see the task.
3. Pick the runners from the `arena runners` line in `~/.gemini/config/rules/pstack-models.md`, by default `claude-fable-5-2-high`, `claude-opus-5-5-high-fast`, and `gemini-4-neon-xhigh`. An `auto` or `inherit-parent` entry is the parent model, so omit `model` and spawn `generalPurpose`. If the Task tool rejects a slug, use the nearest valid slug of the same family or drop the seat, keep at least two runners, and say so. Families go by prefix, and the longest match wins: `claude-fable-*`, `claude-*`, and `gemini-*`, after dropping a leading `cursor-`. Any other slug's family is its text before the first hyphen. Spawn more for multiple design directions, and repeat one model when the work is generation-bound, not judgment-sensitive. Pick each subagent's reasoning level per the Subagents section of the **poteto-mode** skill.
4. Give each candidate its own output location (a git worktree where possible, otherwise `/tmp/arena-<slug>/candidate-<n>/`), per the **separate-before-serializing-shared-state** principle skill.

## Phase B: Fan out

Spawn all N subagents in one message with `run_in_background: true`, each with the task, the path to the shared grounding, its own output path, and instructions to produce the artifact and a short rationale naming the alternatives it considered and what it rejected.

If a candidate produces no output, proceed with N-1 and note the dropout.

## Phase C: Cross-judge

After all Phase B candidates complete, spawn one readonly judge from the `arena cross-judge pool` line in `~/.gemini/config/rules/pstack-models.md`, by default `claude-opus-5-5-high-fast`, `gemini-4-neon-xhigh`. The judge is never from the parent's vendor, and Fable counts as Claude for that check, so use the first entry from another vendor. An `auto` or `inherit-parent` entry is the parent model. If you do not know the parent's model, use the first real slug and say that the vendor check did not run. If the Task tool rejects a slug, use the nearest valid slug of the same family, then the next such entry, or skip the judge, and say so. While you read in Phase D, the judge scores each candidate, by path label, on each rubric criterion and recommends a base.

## Phase D: Pick a base

Read every candidate end to end before picking. Score each against the rubric criterion by criterion, not on holistic feel, and compare with the cross-judge when Phase C ran one. Agreement on the base confirms the pick. Disagreement means one of you is biased or the rubric was ambiguous. Read both rationales before deciding.

Pick the base a future maintainer can extend most easily without breaking invariants. When two feel tied, prefer the cleaner boundary or smaller API, per the Laziness Protocol.

## Phase E: Graft

Walk each losing candidate once more for what is worth porting into the base, usually one or two things per candidate, not most of it. Fold each graft in by hand, per the **redesign-from-first-principles** principle skill, so the result stays coherent under one mental model. Don't paste mechanically.

If the candidates converge on one shape, that is strong agreement. Note it and ship the consensus shape. No graft is needed. If they wildly diverge, Phase A was under-specified. Reframe and re-run rather than averaging the divergence.

## Phase F: Verify

Verify the synthesized artifact like any other output, per the **prove-it-works** principle skill. If verification finds a problem the arena missed, either Phase A was wrong (re-frame and re-run) or a candidate caught it and you missed the graft (go back to Phase E). Don't paper over it.

## Outputs

One synthesized artifact, with a short synthesis note alongside naming the base and why, the cross-judge's verdict or that Phase C skipped the judge, each graft with its source candidate, what was rejected and why, any convergence or dropouts, and the verification result.
