---
name: no-comments
description: "Spawn Comment Sicko, fix accepted findings, and offer encodings for claimed constraints."
disable-model-invocation: true
---

# No comments

In Antigravity (`agy`), map the Cursor names in this skill with these rows. The `pstack-agy-adapter` skill has the full map. If a Cursor field has no row in either, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

Set `Model` on `invoke_subagent` only when the user's `pstack-models.md` rule specifies a model supported by `agy`. Otherwise omit `Model` (or pass `"inherit"`), which uses your current session model.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `Task` | `invoke_subagent`. For parallel fan-out, issue multiple `invoke_subagent` calls in the same turn (or `run_workflow` for staged/code-driven orchestration). Set `TypeName: "self"` (or `"research"` for read-only lookups), a distinct 2-5 word `Role`, and a self-contained `Prompt`. |
| Run another pstack skill (`/name` or "the **name** skill") | Activate and read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. When telling the user to type it, write `/<name>` (or `/pstack:<name>` for `agy -p`). |
| `poteto-agent`, `comment-sicko`, `subagent_type: "poteto-agent"` | `TypeName: "poteto-agent"` (or `"comment-sicko"`) natively on `invoke_subagent`. These agents are registered by the plugin; pass a distinct 2-5 word `Role` and a self-contained `Prompt`. |
| A pstack file in a `Task` brief, such as a reference prompt or a playbook | Give the resolved absolute path under `<pstack>/skills/<name>/<path>` so the subagent can open it directly with `read_file`. Tell the subagent to read `<pstack>/skills/pstack-agy-adapter/SKILL.md` first if it follows a pstack skill or reference prompt. |
| The `Task` tool rejects the slug | Retry `invoke_subagent` with `Model: "inherit"` and note the fallback once. |

Spawn Comment Sicko. Act on accepted findings.

Defer to Comment Sicko's fresh perspective.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. Spawn `Task` with `subagent_type: "comment-sicko"`. Pass the scope. Pick each subagent's reasoning level for the job, per the Subagents section of the **poteto-mode** skill. Do not restate its rules.
2. Inspect its report and diff. Reject application-code edits, scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable. Do not restore those comments. A keep survives only with proof it is about something we cannot change. Audit missed scoped lint and TypeScript suppressions. Correctness or safety suppressions stay actionable `MUST KILL`s. Restore deletions only with exact exceptions and scoped proof. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, trace their symbol or run `/why` on it. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Revert and rerun one rejected report with the failure named. Reject a second, report it open, and fail `/no-comments`.
3. Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, run `/architect` once for the accepted set and surrounding code. Stop at the sketch. Architect shapes. Step 4 implements.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. The **principle-fix-root-causes** and **principle-redesign-from-first-principles** skills guide intent only. Neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. Offer the cheapest in-scope type, runtime, test, or CI lint. Wait for interactive approval. Unattended and eval require caller pre-approval. If approved, encode then delete. Otherwise delete, report the constraint open, and sketch out-of-scope work.
6. Report the deletion count, restored comments, reruns, architect sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.
