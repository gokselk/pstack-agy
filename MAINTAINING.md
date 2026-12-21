# maintaining pstack for Antigravity (`agy`)

## architecture

Same pipeline as `pstack-omp`:

| path | what |
| --- | --- |
| `upstream/pstack/` | `pstack/` from `cursor/plugins`, unedited. |
| `upstream/cursor-team-kit/` | `LICENSE` and `deslop`, `control-cli`, `control-ui`, `verify-this`, unedited. |
| `upstream/UPSTREAM.json` | Pinned `cursor/plugins` commit and git object ids. |
| `upstream/scripts/generate-pstack-harness-trees.mjs` | Upstream's generator (used only to detect `TERMS` changes). |
| `adapter/agy.md` | The Antigravity adapter, shipped as `skills/pstack-agy-adapter/SKILL.md`. |
| `adapter/guide-note.md` | Note inserted under the H1 of `README.md`, `docs/guide/README.md`, and `docs/guide/01-setup.md`. |
| `adapter/overlays/` | Full-file replacements pinned by sha256 in `OVERLAYS` inside `scripts/generate-agy-tree.mjs`. |
| `adapter/patches/` | Unified diffs applied after rewrites and inline adapter rows. |
| `adapter/skills/` | Optional `agy`-owned skills shipped byte for byte. |
| `plugins/pstack/` | Generated plugin tree. Do not edit by hand. |
| `release.json` | Generated `<upstream version>-agy.<n>` version and digest. |

## common commands

```bash
# Sync vendored files from cursor/plugins
node scripts/sync-upstream.mjs

# Regenerate plugins/pstack/ and release.json
node scripts/generate-agy-tree.mjs

# Verify plugins/pstack/ is up to date (used in CI)
node scripts/generate-agy-tree.mjs --check
```

## TODOs when hardening further

- Add an `agy` overlay for `skills/poteto-mode/scripts/worktree-audit.sh` that reads `<appDataDir>/brain/<conversation-id>/.system_generated/logs/transcript.jsonl` if you use worktree cleanup heavily.
- Add an `adapter/agy.md` smoke test script grading `invoke_subagent` / `update_steps` / path usage from `transcript.jsonl`.
