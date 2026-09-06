---
name: agent-vault
description: Routes agent tasks, plans, research, ideas, and session logs to a user-selected working vault. Use when capturing, storing, logging, or saving agent work, or deciding between a code repository and personal notes.
---

# Agent Vault

Cross-project agent working memory belongs in the user's chosen `agentVaultRoot`.
Use the `directory-discovery` skill to resolve it. Ask the user if it is not configured.
Read the vault's `AGENTS.md` before writing. Do not create a missing vault without approval.

Do not use this skill for personal notes. Those belong in the separate `personalVaultRoot`.
These location names are preferences in private instructions, not built-in Pi settings.

## When to Use

Use this skill when the user asks to:
- capture, store, log, or save a task, plan, research note, idea, or session record
- decide where agent working notes belong

## Routing

| The note is | Write it |
| --- | --- |
| Personal life, habits, journal, or long-term knowledge | Personal vault |
| Docs, plans, or PRDs that belong to one code repository | That repository |
| Cross-project agent task, plan, research, idea, or run log | Agent vault |

If unsure between the agent vault and a repository, prefer the repository when only it will use the note.

## How to write

1. Confirm the configured agent vault destination.
2. Read its `AGENTS.md`. If absent, ask for the desired note structure before writing.
3. Follow any capture skill that those instructions explicitly reference, if installed.
   If none exists, follow the vault's documented note format. Do not assume a `capture-work` skill is installed.
4. To change an existing open task, update that note. Do not create a duplicate.
5. NEVER write agent working notes into the personal vault.
6. NEVER store secrets, credentials, or private keys.

## Suggested vault map

Use this layout only if the user adopts it. Existing vault instructions take precedence.

- `act/task/` — one work item
- `act/plan/` — how to do the work
- `act/log/` — what happened
- `think/` — research, ideas, synthesis
- `inbox/` — only when the type is unclear

## Gotchas

- This skill only routes. The vault's own instructions define the note format.
- `directory-discovery` resolves locations. This skill decides when to write there.
- Copying this reference does not configure vault paths or create a vault.
