# Codex for Vicinae

A [Vicinae](https://vicinae.com/) extension for starting, resuming, and querying [OpenAI Codex](https://developers.openai.com/codex/) from the launcher.

## Features

- Start a new interactive Codex CLI session in a terminal.
- Resume the latest Codex session without opening the session picker.
- Browse saved Codex sessions by title, working directory, and start time.
- Resume or fork an existing Codex session.
- Run a one-off sandboxed web-search prompt and read the answer directly in Vicinae.

## Requirements

- Vicinae
- Node.js and npm
- OpenAI Codex CLI available on your `PATH`, or configured through the extension preferences

## Commands

| Command | Description |
| --- | --- |
| `Start Codex Session` | Opens a form for an optional prompt and working directory, then launches Codex in a terminal. |
| `Search with Codex` | Runs an ephemeral, read-only, sandboxed `codex --search exec` prompt and renders the answer inside Vicinae. |
| `Resume Codex Session` | Lists saved Codex sessions and lets you resume or fork one. |
| `Resume Last Codex Session` | Resumes the most recent Codex session directly. |

## Preferences

| Preference | Default | Description |
| --- | --- | --- |
| `Codex Executable` | `codex` | Command or executable path used to start Codex. |
| `Sessions Directory` | `~/.codex/sessions` | Directory containing Codex JSONL session files. |
| `Default Working Directory` | `~` | Directory used when starting a new interactive session. |

Paths beginning with `~` are expanded to the current user's home directory.

## Install From Source

```bash
git clone https://github.com/<owner>/<repo>.git
cd <repo>
npm install
npm run build
```

The Vicinae build command installs the extension into Vicinae's local extension directory.

## Development

```bash
npm install
npm run dev
```

Useful checks:

```bash
npm run typecheck
npm run build
```

## Privacy And Safety

- Interactive session commands launch the Codex CLI in a terminal and use the working directory you choose.
- `Search with Codex` uses `codex --search exec --ephemeral` with a read-only sandbox and runs from `/tmp`.
- The extension reads Codex session JSONL files from the configured sessions directory to build the session picker.
- The extension does not intentionally collect telemetry or store additional session data.

## License

MIT
