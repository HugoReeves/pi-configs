---
name: exa-search
description: Advanced web search via the Exa API. Use the exa_search tool when available; fall back to curl for debugging. Use for in-depth research, complex web searches, multi-source investigation, fresh facts, source discovery, and research tasks where semantic search or deep search is more useful than ordinary web search.
---

# Exa Search

Use Exa for advanced web research and complex semantic searches. Prefer Pi's `exa_search` tool when it is available; use the curl examples below as a fallback or for debugging. Canonical reference: https://docs.exa.ai/reference/search-api-guide-for-coding-agents. If API behavior differs, fetch that page and report staleness.

## Requirements

`EXA_API_KEY` must be in the environment.

## Tool usage

Use `exa_search` for normal research. It defaults to `type: "auto"`. Use `type: "fast"` or `"instant"` only when latency matters; use `"deep-lite"`, `"deep"`, or `"deep-reasoning"` for complex multi-step research or structured synthesis. Provide `outputSchema` when the user wants structured output.

## Curl fallback: basic search

```bash
curl -sS -X POST "https://api.exa.ai/search" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $EXA_API_KEY" \
  -d '{"query":"latest developments in LLM agents","numResults":10,"contents":{"highlights":true}}' \
  | jq .
```

## Curl fallback: deep research

Use `type: "deep"` or `"deep-reasoning"` for difficult, multi-step research. Prefer highlights first; request text only when full context is needed.

```bash
curl -sS -X POST "https://api.exa.ai/search" \
  -H "Content-Type: application/json" \
  -H "x-api-key: $EXA_API_KEY" \
  -d '{
    "query": "compare current best practices for agent web search tooling",
    "type": "deep",
    "numResults": 8,
    "systemPrompt": "Prefer primary sources and recent documentation.",
    "contents": {"highlights": true, "maxAgeHours": 0}
  }' | jq .
```

## Useful parameters

- `type`: `auto`, `fast`, `instant`, `deep-lite`, `deep`, `deep-reasoning`.
- `contents.highlights: true`: concise relevant excerpts; best default for agents.
- `contents.text: {"maxCharacters": N}`: full markdown text for deeper analysis.
- `contents.maxAgeHours: 0`: force live crawl for freshness.
- `includeDomains` / `excludeDomains`: domain filters.
- `startPublishedDate` / `endPublishedDate`: ISO date filters.
- `category`: `company`, `people`, `research paper`, `news`, `personal site`, `financial report`.

Always cite result URLs in the final answer.
