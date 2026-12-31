# SuperAgent-Codex

**A 2027 gift to humanity by Gökhan Çava.**

[![npm](https://img.shields.io/npm/v/superagent-codex.svg)](https://www.npmjs.com/package/superagent-codex)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

SuperAgent for **OpenAI Codex** — a local-first memory and lossless archive plugin (MCP server + lifecycle hooks) for Codex sessions.

- `memory` — store and curate durable facts, decisions, constraints, tasks and failed attempts with scope, trust/provenance, versions, pinning, dedupe, supersede/invalidate/archive.
- `memory_search` — full-text search (SQLite FTS5) over stored memory records.
- `history` — search and retrieve original archived messages and tool outputs losslessly.
- Lifecycle hooks journal prompts, inject a small project-scoped memory block, archive tool outputs, track touched files, and verify memory on session end.
- **Unlock your models with SuperAgent.** Keep long sessions inside your model's context window with local-first memory and a lossless archive. The shared engine powers the OpenCode plugin, where a measured real-provider run recovered requests rejected as too large: baseline 1/4 aborted with `400 context_length_exceeded`; plugin 4/4 with 0 rejections ([measurement](https://github.com/byjameson/SuperAgent-OpenCode/blob/main/docs/BENCHMARK_REJECTION_RECOVERY.md)).

**No second LLM. No embeddings. No network calls. No telemetry. Zero runtime dependencies.** Data lives locally in SQLite under `~/.superagent/engine` (override with `ADAPTIVE_MEMORY_DIR` / `SUPERAGENT_DIR`).

**Why SuperAgent?** No second LLM, deterministic compaction, and lossless recall — [read the differentiator](https://github.com/byjameson/SuperAgent-OpenCode/blob/main/docs/WHY_SUPERAGENT.md).

Main project (OpenCode plugin + shared core): [byjameson/SuperAgent-OpenCode](https://github.com/byjameson/SuperAgent-OpenCode). DeepSeek Harness sibling: [byjameson/SuperAgent-DSH](https://github.com/byjameson/SuperAgent-DSH).

## Install

```sh
npx superagent-codex                    # one-command installer
# or:
codex plugin marketplace add byjameson/SuperAgent-Codex
codex plugin add superagent@superagent-marketplace
```

Or from a local clone:

```sh
git clone https://github.com/byjameson/SuperAgent-Codex
codex plugin marketplace add ./SuperAgent-Codex
codex plugin add superagent@superagent-marketplace
```

Also published on npm as [`superagent-codex`](https://www.npmjs.com/package/superagent-codex) (the package root contains the marketplace catalog and plugin):

```sh
npm install superagent-codex
codex plugin marketplace add ./node_modules/superagent-codex
codex plugin add superagent@superagent-marketplace
```

The npm package also exposes the compiled adapter modules for programmatic use: `superagent-codex`, `superagent-codex/hook`, `superagent-codex/mcp`, `superagent-codex/plugin`, and `superagent-codex/core`.

Validated live with Codex CLI `0.179.0` on OpenAI (desktop app auth, isolated `CODEX_HOME`): MCP `memory` stored a project fact and a fresh session recalled it without tools (`0` adapter errors); PostToolUse large-output compression was verified live with a lowered threshold (archive note replaces tool output, full original archived). See [`docs/CODEX_LIVE_E2E.md`](https://github.com/byjameson/SuperAgent-OpenCode/blob/main/docs/CODEX_LIVE_E2E.md).

Restart Codex and review/trust the plugin's hooks (`/hooks` in the CLI, or Settings → Hooks in the desktop app). Plugin-bundled hooks are not trusted automatically.

## Layout

```text
.agents/plugins/marketplace.json          marketplace catalog (source ./plugins/superagent)
plugins/superagent/
  .codex-plugin/plugin.json               manifest (mcpServers + hooks)
  .mcp.json                               stdio MCP server (memory, memory_search, history)
  hooks/hooks.json                        SessionStart, UserPromptSubmit, PostToolUse, Stop, SessionEnd
  hooks/codex-hook.mjs                    hook wrapper -> dist/adapters/codex/hook.js
  dist/core/                              shared SuperAgent core (SQLite/FTS5 memory, archive, journal, checkpoints)
  dist/adapters/codex/                    Codex hook CLI + MCP stdio server
```

## Configuration

Configuration is read from `<dataDir>/config.json` (see the main repository's [`examples/config.json`](https://github.com/byjameson/SuperAgent-OpenCode/blob/main/examples/config.json)) or `ADAPTIVE_MEMORY_CONFIG`. Data dir defaults to `~/.superagent/engine`; set `ADAPTIVE_MEMORY_DIR` in the environment or in `.mcp.json`/hooks if you want a custom location.

## Compaction and system prompt behavior

- Native Codex compaction stays active (summary LLM not replaced). `PreCompact`/`PostCompact` hooks record compaction lifecycle metrics; `SessionStart` with `source: "compact"` re-injects the project memory block via `additionalContext` (`codex.injectMemoryOnCompact`, default `true`).
- `PostToolUse` compresses very large tool outputs into an archive note via Codex hook `decision: "block"` feedback (`codex.compressToolOutputs`, default `true`; threshold `codex.compressToolOutputChars`, default `20000`); the note says the tool already ran and is not a failure, and the original stays in the lossless archive (`history` tool). This reduces in-flight context growth but does not rewrite older history or replace compaction summaries.
- The host system prompt is not replaced. The memory block is injected as hook `additionalContext` on `UserPromptSubmit` and after compaction.

## Limitations

- Codex hooks can add context but cannot rewrite the outgoing request or replace native compaction (unlike the OpenCode plugin's context compiler and deterministic compaction replacement). This adapter focuses on durable memory, lossless archive and recall.
- MCP tool calls use the latest hook session context stored in the shared database; concurrent Codex sessions can share it.
- Hook commands require `node` on `PATH` (Node.js >= 24 recommended; core uses `node:sqlite`). The bundled `dist/` is compiled JS — no build step is needed.

## Privacy and safety

- Local SQLite only; no network calls or telemetry from the core or adapter.
- Archive is lossless by default; enable `retention.redactSecrets` in config for pattern-based secret redaction at ingest.
- The database and plain backups are not encrypted; use OS disk encryption for at-rest protection. See the [security audit and encryption options](https://github.com/byjameson/SuperAgent-OpenCode/blob/main/docs/SECURITY_AUDIT.md).
- Memory/tool writes cannot self-assign user/project trust or pin records without grounding in an original user message or archived output.

## Connect & support

If SuperAgent helps you, you can support its development:

- **GitHub Sponsors (preferred):** https://github.com/sponsors/byjameson
- **Crypto donations** — double-check the network and full address before sending; crypto transfers are irreversible:
  - **EVM-compatible networks** (Ethereum, BNB Smart Chain, Polygon, Optimism, Arbitrum One, Base, Avalanche C-Chain): `0xa4dEc84Fe6F13c8A3b8707446D6892a6E272285c`
  - **Solana:** `EDqs8w4JkS5vAAfxmsB7fAQwoauEYufYXvMWFW9aYPdc`
  - **Bitcoin:** `bc1qsq4mdtf0dlfvppllqwdaknxrq6xkjgsrx6ctgm`

Donations fund development time, compute, and maintenance. They do not buy influence over results, reviews, or roadmap decisions.

**Connect:** [GitHub](https://github.com/byjameson) · [X](https://x.com/aigokhan) · [LinkedIn](https://www.linkedin.com/in/g%C3%B6khan-cava-874a32157/) · [dev.to](https://dev.to/mycute_97b39c4e34027570f9) · [Instagram](https://instagram.com/quantsinner) · [Medium](https://medium.com/@myredditacc9393) · gokhancava@gmail.com

## License

MIT — see [`LICENSE`](LICENSE).

**SuperAgent-Codex** — a 2027 gift to humanity by [Gökhan Çava](https://github.com/byjameson).
