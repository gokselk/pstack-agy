# pstack for Antigravity (`agy`)

[pstack](https://github.com/cursor/plugins/tree/main/pstack) by [poteto](https://x.com/poteto), packaged for [Google Antigravity](https://antigravity.google) (`agy`). Built on the same generator and upstream sync architecture as [pstack-omp](https://github.com/gokselk/pstack-omp).

## install

Via the Antigravity CLI:

```bash
agy plugin install https://github.com/gokselk/pstack-agy/tree/main/plugins/pstack
```

Or copy the generated plugin directory manually:

- **Workspace-specific:** copy `plugins/pstack/` into `<project>/.agents/plugins/pstack/`
- **Global (all workspaces):** copy `plugins/pstack/` into `~/.gemini/config/plugins/pstack/`

## get started

1. Run `/setup-pstack` to configure per-role model choices in `~/.gemini/config/rules/pstack-models.md`.
2. Use `/poteto-mode <task>` for any task that needs rigor.

New to pstack? Read the [pstack guide](plugins/pstack/docs/guide/README.md). Stuck? Ask `/poteto-help`.

## differences in agy

pstack is written for Cursor. Each skill carries inline Antigravity mappings for the Cursor names it uses:

- Invoke skills as `/<name>` in the interactive TUI (or `/pstack:<name>` in `agy -p` and for disambiguation).
- Cursor subagent primitives map to `invoke_subagent`, `send_message`, `ask_question`, `update_steps`, and `schedule`.
- Cursor-only features (Automations, Bugbot dashboard, Custom Modes, Projects) are skipped with a one-line note.

## bundled skills

- `deslop`, `control-cli`, `control-ui`, and `verify-this` from Cursor's [cursor-team-kit](https://github.com/cursor/plugins/tree/main/cursor-team-kit).

## license

pstack is MIT, as upstream. See [LICENSE](LICENSE). The `cursor-team-kit` skills are MIT, copyright Cursor, and each carries its own `LICENSE` beside its `SKILL.md`.

Maintainers: see [MAINTAINING.md](MAINTAINING.md).
