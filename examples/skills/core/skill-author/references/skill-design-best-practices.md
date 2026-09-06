# Skill Design Best Practices

Source inspiration: https://x.com/trq212/status/2033949937936085378

## 1) Start with high-value skill types

Prioritize skills that repeatedly save time or improve reliability:

- **Knowledge skills**: encode internal library/CLI/design-system usage and edge cases.
- **Verification skills**: codify test/validation flows (often the highest ROI).
- **Data/monitoring skills**: standardize queries, dashboards, and analysis workflows.
- **Workflow automation skills**: turn repeated multi-step tasks into one command.
- **Scaffolding skills**: generate boilerplate that still needs natural-language constraints.
- **Code quality/review skills**: style, testing standards, adversarial review loops.
- **Delivery skills**: PR babysitting, deploy orchestration, rollback guardrails.
- **Debugging/on-call skills**: symptom-to-investigation playbooks and structured reports.
- **Maintenance/ops skills**: destructive workflows with explicit safety guardrails.

## 2) Design around “folder, not file”

A skill should be treated as a **package** of context and tools, not just markdown:

- Include `references/`, `examples/`, `scripts/`, `assets/`, templates, helper libs.
- Use **progressive disclosure**: keep core instructions concise, link deeper docs as needed.
- Give the model discoverable structure so it can load details when relevant.

## 3) Put your best signal in Gotchas

Gotchas are often the highest-signal section.

- Document real failure modes the agent repeatedly hits.
- Keep gotchas concrete and testable.
- Continuously update as new edge cases appear.

## 4) Prefer “guidance + flexibility” over rigid scripts

Because skills are reused across situations:

- Avoid over-specific instructions that break outside narrow cases.
- Provide constraints, goals, and decision rules instead of brittle exact steps.
- Let the agent adapt while still respecting your standards.

## 5) Include setup and user-specific config explicitly

For skills needing user/environment context:

- Store configuration in a local file (e.g., `config.json`).
- If config is missing, instruct the agent to ask setup questions.
- Use structured prompts/questions when choices must be explicit.

## 6) Write trigger descriptions for discovery, not summaries

Skill descriptions are scanned at session start to decide whether to invoke a skill.

- Write descriptions as **“when to use this skill”**.
- Include trigger conditions, scope, and exclusions.
- Avoid vague marketing text.

## 7) Add lightweight memory when useful

Some skills benefit from state/history:

- Store logs/history for continuity (e.g., previous standups).
- Use stable storage paths for persistent data (for example, a plugin-specific data directory).
- Assume local skill-directory data may be replaced on upgrades.

## 8) Give the agent code, not just prose

Provide scripts/libraries so the model composes instead of rebuilding boilerplate:

- Helper functions for common data access and transformations.
- Reusable scripts for verification and reporting.
- This improves speed, consistency, and depth of analysis.

## 9) Use skill-scoped hooks for situational guardrails

Enable opinionated hooks only when the skill is active:

- Safety hooks for dangerous commands/actions.
- Scope restrictions (e.g., edit/write only in certain directories).
- Keep heavy constraints optional so they don’t burden all sessions.

## 10) Share and curate skills intentionally

Balance distribution with context quality:

- Small teams: repo-local skills can work well.
- At scale: marketplace/internal distribution gives selective install.
- Add curation to avoid redundant/low-quality skills.
- Promote experimentally first, then elevate skills with proven traction.

## 11) Instrument usage and improve based on evidence

Track invocation patterns to find:

- Popular, high-impact skills.
- Under-triggered skills that may need better descriptions.
- Redundant or low-value skills to prune.

## Practical authoring checklist

When creating a new skill, verify:

- [ ] Skill fits a clear high-value category.
- [ ] Description clearly states trigger conditions.
- [ ] `Gotchas` section exists and reflects real failure modes.
- [ ] Skill folder includes references/examples/scripts/templates as needed.
- [ ] Instructions are flexible enough for varied contexts.
- [ ] Setup/config flow is explicit for user-specific values.
- [ ] Verification path is included (assertions, checks, or test driver).
- [ ] Optional memory/state handling is deliberate and safely stored.
- [ ] Optional hooks provide safety without global friction.
- [ ] Usage can be measured and iterated over time.
