# pi-configs

My `pi-coding-agent` configs.

## Included

- `subagent/index.ts` and `subagent/agents.ts` — my Pi subagent extension
- `subagent/agents/*.md` — my configured subagents (`scout`, `planner`, `reviewer`, `worker`)
- `subagent/prompts/*.md` — optional workflow prompts built around those agents
- `prompts/fresh-eyes.md` — a standalone “fresh eyes” prompt

## Install

From the repository root:

```bash
mkdir -p ~/.pi/agent/extensions/subagent
ln -sf "$(pwd)/subagent/index.ts" ~/.pi/agent/extensions/subagent/index.ts
ln -sf "$(pwd)/subagent/agents.ts" ~/.pi/agent/extensions/subagent/agents.ts

mkdir -p ~/.pi/agent/agents
for f in subagent/agents/*.md; do
  ln -sf "$(pwd)/$f" ~/.pi/agent/agents/$(basename "$f")
done

mkdir -p ~/.pi/agent/prompts
for f in subagent/prompts/*.md; do
  ln -sf "$(pwd)/$f" ~/.pi/agent/prompts/$(basename "$f")
done
```

See `subagent/README.md` for more detail.
