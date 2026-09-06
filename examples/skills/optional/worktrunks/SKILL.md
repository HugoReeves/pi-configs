---
name: worktrunks
description: Manages git worktrees for parallel development. Use when switching between branches in a worktree, creating worktrees, or managing multiple working directories with git worktrees. ALWAYS consult this skill before performing git worktree operations.
---

# Worktrunks

CLI tool for managing git worktrees. Enables parallel development by creating separate working directories for each branch.

Requires Git and the `wt` CLI. Inspect the user's Worktrunk configuration before choosing a worktree path.
A `.worktrees/` directory inside each repository is one possible layout, not an assumed upstream default.

Reference: https://worktrunk.dev/

## Rules and Constraints

- ALWAYS use a separate worktree for separate branches when parallel work is required.
- NEVER share one worktree between multiple agents.
- ALWAYS check the current worktree state with `wt list` before creating or removing worktrees.
- NEVER remove a worktree with uncommitted changes unless the user explicitly approves that cleanup.

## Core Commands

### Switch

Switch to a worktree; creates it if needed.

```bash
wt switch feature-branch          # Switch to existing or create new worktree
wt switch --create new-feature    # Create new branch and worktree
wt switch --create fix --base production   # Branch from specific base
wt switch -                       # Previous worktree (like cd -)
wt switch ^                       # Default branch (main/master)
wt switch pr:123                  # GitHub PR #123
wt switch mr:101                  # GitLab MR !101
```

### List

View all worktrees and their status.

```bash
wt list                           # List all worktrees
wt list --branches                # Include branches without worktrees
wt list --remotes                 # Include remote branches
```

### Remove

Delete worktrees when done.

```bash
wt remove feature-branch          # Remove specific worktree
wt remove --all                   # Remove all worktrees except default branch
wt remove --force                 # Force removal even if uncommitted changes exist
```

### Merge

Integrate changes back to the default branch.

```bash
wt merge feature-branch           # Merge worktree into default branch
wt merge --squash                 # Squash commits before merging
```

## Shortcuts

| Shortcut | Meaning |
|----------|---------|
| `^`      | Default branch (main/master) |
| `@`      | Current branch/worktree |
| `-`      | Previous worktree (like `cd -`) |
| `pr:N`   | GitHub PR #N's branch |
| `mr:N`   | GitLab MR !N's branch |

## Common Patterns

Create a feature branch from main and switch to it:
```bash
wt switch --create feature-x --base ^
```

Return to main and clean up:
```bash
wt switch ^
wt remove feature-x
```

Quick branch hopping:
```bash
wt switch -                       # Toggle between last two worktrees
```
