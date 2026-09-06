# Exa search reference

Optional custom extension. It registers `exa_search` and uses native `fetch`.
The source comes from the materialised setup. The only export change replaces system-manager-specific credential guidance.
Original custom source is covered by the adjacent MIT `LICENSE`, also present at the repository root.

It imports Pi's bundled AI, coding-agent, and TUI packages. No separate Exa SDK is needed.
Stock Pi 0.84.4 exposes the APIs used here; see the [root README](../../../README.md#checks) for checks and limits.

Before copying it, confirm that the reader wants Exa and has no conflicting `exa_search` tool.
Review the source, choose an extension location, and supply `EXA_API_KEY` privately before starting Pi.
Copy `index.ts` and retain the adjacent `LICENSE` notice in the chosen extension directory only after approval.
Do not overwrite an existing license; keep a distinct notice filename if needed. Do not copy the whole reference repository.

Search requests go to `https://api.exa.ai/search`. Do not include private code or personal data in queries without approval.
Long results spill to temporary files. Those files are runtime data and must not enter this repository.
The optional exa-search skill documents normal use and a `curl`/`jq` fallback.

API requests were not sent during export validation. API keys and live account configuration are not included.
