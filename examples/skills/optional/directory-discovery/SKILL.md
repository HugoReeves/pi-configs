---
name: directory-discovery
description: Locates development repositories, the personal vault, and the agent working vault. Use when cloning a repository, creating a project, choosing a checkout path, or finding notes, tasks, plans, or research.
---

# Directory Discovery

Use the user's chosen locations for development checkouts and personal notes.

## Setup

Read project and global instructions for `projectsRoot`, `personalVaultRoot`, and `agentVaultRoot`.
These are user preferences, not built-in Pi settings. Do not add unknown keys to Pi settings.
If a required location is missing, ask the user before creating or moving anything.
Keep these choices in the user's private instructions, not in this public reference repository.

## When to Use

- Cloning a repository or creating a project
- Asking where a repository or vault lives
- Choosing a checkout path
- Deciding whether a note belongs in the personal vault, agent vault, or a code repository

Do not use this skill for worktree layout. Use the `worktrunks` skill for that.

## Development Repositories

Keep new checkouts under the chosen `projectsRoot`, grouped by host and owner:

```text
<projectsRoot>/<host>/<owner>/<project-name>
```

Resolve the real root, host, and owner before running commands. The notation above is not an executable path.

### Rules

- ALWAYS search the configured development root for an existing checkout before creating another.
- ALWAYS use the host/owner layout for new checkouts unless the user explicitly chooses another path.
- NEVER invent a second checkout when the repository already exists.
- Do not move older checkouts that use another layout.
- Do not clone into the current directory or a temporary directory unless the user requests it.
- For system configuration repositories, locate the user's existing source instead of creating a second copy.

## Vaults

### Personal vault

Use `personalVaultRoot` for personal notes, life records, and long-term knowledge.
Do not store agent tasks, plans, or research there.

### Agent working vault

Use `agentVaultRoot` for cross-project agent tasks, plans, research, ideas, and session records.
Read that vault's `AGENTS.md` before writing.
If the work belongs to one code repository, keep it in that repository instead.

Do not invent another vault. If a configured vault is missing, stop and report the missing location.
Do not create a replacement without approval.
