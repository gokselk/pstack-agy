---
name: pstack-agy-adapter
description: Maps the Cursor names in pstack skills and agents (Task, AskQuestion, subagent fields, model slugs, ~/.cursor paths) to Antigravity (agy). Read it before following a pstack skill in agy.
---

# pstack in Antigravity (`agy`)

pstack skills use Cursor names. In Antigravity (`agy`), read this once per session, then map each Cursor name in a skill with the tables below. `<pstack>` means the plugin folder that holds `skills/` and `docs/`. If a Cursor field has no row, drop it and say so. Never pass a field or value the tool schema rejects. Write the Antigravity name, never the Cursor one, in replies, briefs, and questions to the user.

Antigravity loads plugin skills with progressive disclosure under the `pstack` plugin namespace. Users can invoke them as `/<name>` in the interactive TUI (e.g. `/poteto-mode`) or as `/pstack:<name>` in `agy -p` and for disambiguation. When a skill links a sibling file, resolve the relative path against that skill's folder on disk.

## Tools

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `Task` | `invoke_subagent`. For parallel fan-out, issue multiple `invoke_subagent` calls in the same turn (or `run_workflow` for staged/code-driven orchestration). Set `TypeName: "self"` (or `"research"` for read-only lookups), a distinct 2-5 word `Role`, and a self-contained `Prompt`. |
| `AskQuestion` | `ask_question` with structured `questions` (`question`, `options`, optional `is_multi_select`). Put the recommended option first, prefixed with `(Recommended)`. For simple yes/no questions, ask in plain text. |
| Open a todolist, or copy steps into the todolist tool | `update_steps` with the full ordered list of 3-12 short imperative steps (`pending`, `in_progress`, `done`, `skipped`, `failed`). Send it in parallel with your first tool call for each step. |
| Run another pstack skill (`/name` or "the **name** skill") | Activate and read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. When telling the user to type it, write `/<name>` (or `/pstack:<name>` for `agy -p`). |
| The `deslop`, `control-cli`, `control-ui`, or `verify-this` skill from the `cursor-team-kit` plugin | `pstack-agy` ships all four, so there is nothing to install. Read `<pstack>/skills/<name>/SKILL.md` with `read_file` and follow it. |
| Cursor's built-in `create-skill` skill, `/create-skill` | Antigravity has no built-in `create-skill` command. Read `agy-customizations` docs (`skills.md`) and author `<root>/skills/<name>/SKILL.md` directly in `.agents/skills/` or `~/.gemini/config/skills/`. |
| Cursor's Plan Mode | Antigravity's `/plan` slash command (user-invoked) or writing a structured plan artifact before executing. |
| `/visualize` | Antigravity has no `/visualize` command. Use a Markdown table for numeric summaries, or a supported Mermaid fenced block (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`) when a diagram helps. |
| The sidebar's pinned chats and active chats | Antigravity CLI has no pinned-chat sidebar. Ask the user which conversations matter. Check recent local transcripts under `<appDataDir>/brain/` only if the user asks. |

## Subagent fields

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `subagent_type: generalPurpose` | `TypeName: "self"` on `invoke_subagent`. |
| `poteto-agent`, `comment-sicko`, `subagent_type: "poteto-agent"` | `TypeName: "poteto-agent"` (or `"comment-sicko"`) natively on `invoke_subagent`. These agents are registered by the plugin; pass a distinct 2-5 word `Role` and a self-contained `Prompt`. |
| `readonly: true` | `TypeName: "research"` on `invoke_subagent`, and state "read-only: do not edit, write, or commit files" in `Prompt`. Verify `git status` afterward if needed. |
| `readonly: false` | `TypeName: "self"` on `invoke_subagent`. |
| `environment: "cloud"` | `Workspace: "branch"` (isolated clone) or `Workspace: "share"` (shared repo storage) on `invoke_subagent`. Tell the worker which branch or commit to check out. |
| `environment: "local"` | Omit `Workspace` (defaults to `"inherit"`). |
| `cloud_base_branch: <b>` | Tell the worker in `Prompt` to check out `<b>` first. |
| `run_in_background: true` | Omit. `invoke_subagent` always runs in the background and notifies you automatically when it finishes or replies—do not poll. |
| `resume` | `send_message` with `Recipient` set to the subagent's returned `conversationId` and `Message` containing the follow-up. |
| `file_attachments` | List the absolute paths in `Prompt` so the subagent reads them with `read_file`. |
| `Read <path>/worker.md before anything else.`, and this file's absolute path in a delegate's prompt | Write `Read <pstack>/skills/poteto-mode/worker.md before anything else.` using the resolved plugin path on disk (from the `SKILL.md` path you read). |
| A pstack file in a `Task` brief, such as a reference prompt or a playbook | Give the resolved absolute path under `<pstack>/skills/<name>/<path>` so the subagent can open it directly with `read_file`. Tell the subagent to read `<pstack>/skills/pstack-agy-adapter/SKILL.md` first if it follows a pstack skill or reference prompt. |

## Models

Set `Model` on `invoke_subagent` only when the user's `pstack-models.md` rule specifies a model supported by `agy`. Otherwise omit `Model` (or pass `"inherit"`), which uses your current session model.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `claude-<family>-<version>-<effort>[-fast]`, such as `claude-opus-5-5-xhigh-fast` | If available in your `agy` plan/model selector, pass that model name; otherwise map to `"pro"` (complex work), `"flash"` (simple tasks), `"flash_lite"` (trivial/high-volume), or `"inherit"`. Drop `-fast`. |
| A `gemini-*` or other slug | Pass the matching Antigravity model (e.g. `Gemini Neon (XHigh)` / `Gemini Carbon (High)` / `Gemini Hydrogen (Medium)`) or tier (`"pro"`, `"flash"`, `"flash_lite"`, `"inherit"`). If unsure, omit `Model` (defaults to `"inherit"`). |
| `auto` or `inherit-parent` | Omit `Model` or pass `"inherit"`. |
| The `pstack-models.mdc` rule, `~/.cursor/rules/pstack-models.mdc` | `~/.gemini/config/rules/pstack-models.md` (or a workspace `.agents/rules/pstack-models.md`). Values are `agy` `Model` values (`inherit`, `pro`, `flash`, `flash_lite`, or explicit display names). If the file or role line is missing, default to `inherit`. |
| The `Task` tool rejects the slug | Retry `invoke_subagent` with `Model: "inherit"` and note the fallback once. |

## setup-pstack

Antigravity loads rules from `~/.gemini/config/rules/` (global) and `.agents/rules/` (workspace), plus `AGENTS.md` / `GEMINI.md`. Follow `setup-pstack`'s steps with these changes:

- Detect. Run `agy models` to list the user's real available models (display names and IDs), alongside the `invoke_subagent` tier aliases (`inherit`, `flash_lite`, `flash`, `pro`). Do not assume Cursor CLI model commands exist.
- Load. If `~/.gemini/config/rules/pstack-models.md` exists, read it. Map any leftover Cursor slugs (`claude-*`, `gemini-*`, `grok-*`, `gpt-*`) to the Antigravity `Model` values returned by `agy models` (or tier aliases).
- Defaults. Check `agy models` first: map `claude-opus-5-5-xhigh-fast` to `pro` (or `Gemini Neon (XHigh)` / `Claude Opus 5.5 (High)` if listed), `claude-opus-5-5-high-fast` to `Claude Opus 5.5 (High)` (or `pro`), `claude-fable-5-2-high` to `inherit`, and `gemini-4-neon-xhigh` to `Gemini Neon (XHigh)` (or `inherit` if unavailable).
- Write. Write `~/.gemini/config/rules/pstack-models.md` with frontmatter `description: pstack per-role model choices (overrides skill defaults)` and the role lines using exact `agy` display names or tier aliases. Ask before modifying global user config.
- Check. Spawn one trivial `invoke_subagent` (`TypeName: "research"`, `Model: "<choice>"`, `Prompt: "reply ok"`) per configured non-`inherit` model to verify the model is accepted by `invoke_subagent`.
- Environment. Check `git --version`, `bun --version` (for `watch-pr`), `node --version` (22.18+ or `bun` for `statechart`), and `java -version` + `TLA2TOOLS` if running TLC checks. Never install anything without asking.

## Rewritten paths

`pstack-agy` already swaps these paths in every skill, agent, README, and guide page so the text names Antigravity's folders directly.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `~/.cursor/skills/` | `~/.gemini/config/skills/` |
| `.cursor/skills/` | `.agents/skills/` |
| `~/.cursor/plugins/` | `~/.gemini/config/plugins/` |
| `.cursor-plugin/plugin.json` | `plugin.json` |
| `~/.cursor/rules/pstack-models.mdc` | `~/.gemini/config/rules/pstack-models.md` |

## Paths

| Cursor | Antigravity (`agy`) |
| --- | --- |
| `~/.cursor/plugins/`, `.cursor-plugin/plugin.json` | `~/.gemini/config/plugins/pstack/` (global) or `.agents/plugins/pstack/` (workspace), with `plugin.json` at the plugin root. |
| `.cursor/rules/*.mdc`, always-applied rules | `AGENTS.md`, `GEMINI.md`, `.agents/rules/*.md` (workspace), or `~/.gemini/config/rules/*.md` (global). |
| Installing or updating pstack: `/add-plugin pstack`, Customize in the sidebar, `/plugin install` | `agy plugin install https://github.com/gokselk/pstack-agy/tree/main/plugins/pstack` (or copy the plugin into `.agents/plugins/pstack/` or `~/.gemini/config/plugins/pstack/`). |
| `https://github.com/cursor/plugins/blob/main/pstack/<path>` | `<pstack>/<path>` when that file exists locally. Read the local copy with `read_file` and never fetch it. |
| Transcripts in `~/.cursor/projects/<slug>/agent-transcripts/` | Antigravity stores conversation transcripts at `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` (compact) and `transcript_full.jsonl`. Start with `transcript.jsonl` and only inspect `transcript_full.jsonl` lines marked `truncated_fields`. Do not scan unrelated conversations unless the user asks. |

## Cursor-only features

Antigravity has no Cursor Automations, Bugbot, Cursor cloud agents, Cursor Projects, or built-in PR tool. When a step needs one, put one line in your reply, `Skipped in agy: <step>. <reason>.`, then continue to the next step. Do not stop, ask, or retry.

| Cursor | Antigravity (`agy`) |
| --- | --- |
| Cursor Automations: routines, `update_state` routine calls, `api2.cursor.sh/automations` webhooks, routine wakes, and `SendToUser` secret requests | Skip with the line. |
| Bugbot | Bugbot comments on a GitHub PR are ordinary review threads; triage them with the forge command (`gh`). Skip a step that starts, waits for, or configures Bugbot when the PR has no Bugbot check or comment. |
| Cursor cloud agents, Cursor Projects and their Project workers | `environment: "cloud"` maps to `Workspace: "branch"` or `"share"` on `invoke_subagent`. Skip steps that depend on Cursor's cloud agent dashboard or Project UI. |
| A built-in PR tool | Use the forge command given by the step (such as `gh pr create`). |
| Cursor's `/loop` command, such as `/loop until X` or `/loop 1h` | Use Antigravity's `schedule` tool for one-shot timers (`DurationSeconds`) or recurring crons (`CronExpression`), or tell the user they can invoke `/goal` to keep working until an objective is complete. Never use shell `sleep` as a timer. |
| Cursor Custom Modes, such as keeping `/poteto-mode` on with Option+Enter or the Agents Window | Antigravity has no Custom Modes. Invoke `/poteto-mode` in the interactive TUI (or `/pstack:poteto-mode` in `agy -p`) directly at the start of a task. |
