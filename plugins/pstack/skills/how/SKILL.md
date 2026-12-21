---
name: how
description: "Use for \"how does X work\", code walkthroughs before changing something, and placement / ownership / layering questions (\"where should this live\", \"which package owns this\", \"is this the right layer\"). Explains subsystem architecture, runtime flow, onboarding mental models. Use why for motivation."
disable-model-invocation: true
---

# How

In Antigravity (`agy`), map the Cursor names in this skill with these rows. The `pstack-agy-adapter` skill has the full map. If a Cursor field has no row in either, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

Set `Model` on `invoke_subagent` only when the user's `pstack-models.md` rule specifies a model supported by `agy`. Otherwise omit `Model` (or pass `"inherit"`), which uses your current session model.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `Task` | `invoke_subagent`. For parallel fan-out, issue multiple `invoke_subagent` calls in the same turn (or `run_workflow` for staged/code-driven orchestration). Set `TypeName: "self"` (or `"research"` for read-only lookups), a distinct 2-5 word `Role`, and a self-contained `Prompt`. |
| `subagent_type: generalPurpose` | `TypeName: "self"` on `invoke_subagent`. |
| `readonly: true` | `TypeName: "research"` on `invoke_subagent`, and state "read-only: do not edit, write, or commit files" in `Prompt`. Verify `git status` afterward if needed. |
| A pstack file in a `Task` brief, such as a reference prompt or a playbook | Give the resolved absolute path under `<pstack>/skills/<name>/<path>` so the subagent can open it directly with `read_file`. Tell the subagent to read `<pstack>/skills/pstack-agy-adapter/SKILL.md` first if it follows a pstack skill or reference prompt. |
| The `Task` tool rejects the slug | Retry `invoke_subagent` with `Model: "inherit"` and note the fallback once. |

Explore the codebase to answer "how does X work?" questions.

If the scope is ambiguous, state your interpretation and explore. The user can redirect.

## 1. Explain

Spawn one Task subagent with `subagent_type: generalPurpose` and `readonly: true` that explores and explains in one pass. Give it the user's question and this brief:

> You are writing an architectural explanation for a senior engineer. Explore the codebase and write an explanation that a senior engineer unfamiliar with this area could read and walk away with a solid mental model. They should understand the architecture well enough to start working in it confidently. You have read-only access to the codebase.

## 2. Present

Present the subagent's output. Light edits for clarity or context from the conversation are fine. Do not substantially rewrite it.
