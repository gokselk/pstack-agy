---
name: architect
description: "Sketch types, signatures, and module structure before code, then stay in the loop while implementation fills in. Use for /architect, 'architect this', 'design this', or non-trivial work where jumping to code would lock in the wrong shape."
disable-model-invocation: true
---

# Architect

In Antigravity (`agy`), map the Cursor names in this skill with these rows. The `pstack-agy-adapter` skill has the full map. If a Cursor field has no row in either, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| Run another pstack skill (`/name` or "the **name** skill") | Activate and read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. When telling the user to type it, write `/<name>` (or `/pstack:<name>` for `agy -p`). |

Before writing code, trace every system the change touches, then sketch two different shapes for it (types, signatures, module boundaries) and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least. Redesign instead of patching if workarounds repeat.

For a large or contested design, run the **arena** skill instead of sketching alone.
