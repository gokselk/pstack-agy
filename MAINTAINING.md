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

# Validate with agy CLI
agy plugin validate plugins/pstack --strict

# Run local script tests
node --test tests/script-inventory.test.mjs tests/worktree-audit.test.mjs tests/log-sh.test.mjs tests/watch-pr.test.mjs tests/statechart.test.mjs

# Run forced upstream sync test (requires network access to github.com)
node --test tests/sync.test.mjs

# Run live agy -p smoke tests against the installed plugin
node scripts/smoke-agy.mjs
```

## overlays and tests

- `adapter/overlays/skills/poteto-mode/scripts/worktree-audit.sh` replaces upstream's Cursor transcript lookup with Antigravity's `${AGY_APP_DATA_DIR:-$HOME/.gemini/antigravity-cli}/brain/*/.system_generated/logs/transcript.jsonl`.
- `tests/script-inventory.test.mjs` ensures every `#!` script shipped in `plugins/pstack/` is accounted for in `tests/`.
- `tests/worktree-audit.test.mjs` verifies `worktree-audit.sh` against a scratch git repo, merged worktrees, and a synthetic Antigravity transcript.
- `tests/sync.test.mjs` verifies `scripts/sync-upstream.mjs` reproduces `upstream/` identically at the recorded commit.
- `scripts/smoke-agy.mjs` grades live `agy -p` outputs for `adapter`, `poteto-mode`, `setup-pstack`, and `deslop`.
