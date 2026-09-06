---
name: repo-init
description: Initializes new repositories with git, nix flakes, direnv, and language-specific tooling (Python/UV, Rust/Cargo, Go, TypeScript/Bun). Use when bootstrapping a new repo, scaffolding a fresh project, or adding nix/direnv to an existing codebase.
---

# Repo Init

Initialize a new project with a complete development environment: git, nix flakes for reproducibility, direnv for auto-activation, and language-specific tooling.

This optional skill is intentionally Nix-first. Use it only when the user has chosen Nix and direnv.
It is not required to adopt the rest of this Pi reference setup.

## When to Use

- User says: "new project", "init repo", "set up project", "create new repo", "start a new repository"
- Setting up any fresh codebase from scratch
- Adding nix/direnv to an existing project

## When NOT to Use

- Project already has nix/direnv configured (use existing setup)
- User wants to add a single dependency (not a full init)
- Legacy project without nix support needed

## Quick Start

```bash
# 1. Create and enter project
mkdir my-project && cd my-project

# 2. Initialize git
git init

# 3. Resolve this installed skill's directory before copying templates
# For a project-local installation, use the actual directory of this SKILL.md instead.
for candidate in \
  "$HOME/.pi/agent/skills/repo-init" \
  "$HOME/.agents/skills/repo-init" \
  "$HOME/.claude/skills/repo-init" \
  "$HOME/.config/opencode/skills/repo-init"
do
  if [ -f "$candidate/SKILL.md" ]; then
    SKILL_ROOT="$candidate"
    break
  fi
done

[ -n "${SKILL_ROOT:-}" ] || {
  echo "repo-init skill files not found in standard skill locations"
  exit 1
}

# 4. Copy templates
cp "$SKILL_ROOT/templates/flake.nix.example" flake.nix
cp "$SKILL_ROOT/templates/.envrc.example" .envrc
cp "$SKILL_ROOT/.gitignore.example" .gitignore

# 5. Allow direnv
direnv allow

# 6. Bootstrap and enter nix shell FIRST
# (installs toolchain declared in flake before project init commands)
nix develop

# 7. Language setup (see below)
```

## Interactive Setup Workflow

1. Ask user: **What language?** (Python, Rust, Go, Node.js, or None/Generic)
2. Ask user: **Project name?** (used for pyproject.toml, Cargo.toml, etc.)
3. Ask user: **Add pre-commit hooks?** (recommended: yes)
4. Create `flake.nix` + `.envrc`, then run `direnv allow`
5. Enter nix shell with `nix develop` (or `direnv exec . <cmd>`)
6. Only after shell is active, run language-specific init commands

## Repo-Local Shared Skills Layout (Codex/OpenCode/Pi/Claude)

When initializing a repository that will include custom skills, use `.agents/skills` as the canonical directory and symlink compatible paths to it:

```bash
mkdir -p .agents/skills .claude .pi
ln -sfn ../.agents/skills .claude/skills
ln -sfn ../.agents/skills .pi/skills
```

Store each skill at `.agents/skills/<name>/SKILL.md`. This keeps one copy of each skill while enabling discovery across harnesses.

## Critical Ordering Rule

Always establish the nix dev environment before any language scaffolding.

- Correct order: finalize `flake.nix` -> `.envrc` -> `direnv allow` -> `nix develop` -> language init commands
- Incorrect order: running `uv init`, `bun init`, etc. before nix shell activation

## Language-Specific Setup

### Python (UV + Ruff)

Prerequisite: nix shell is active (`nix develop` has already run).

```bash
# Initialize UV project
uv init
uv venv
uv sync

# Copy pre-commit hooks
cp "$SKILL_ROOT/templates/pre-commit-python.yaml" .pre-commit-config.yaml
```

**Python Commands:**
```bash
uv add <pkg>           # Add dependency
uv add --dev <pkg>     # Add dev dependency
uv sync                # Sync from lock file
uv run <cmd>           # Run in venv
ruff check .           # Lint
ruff check --fix .     # Auto-fix
ruff format .          # Format
```

### Rust (Cargo)

Prerequisite: nix shell is active (`nix develop` has already run).

```bash
# Create cargo project
cargo init --name my-project
cargo build
```

### Go

Prerequisite: nix shell is active (`nix develop` has already run).

```bash
# Initialize go module
go mod init github.com/user/project
go mod tidy
```

### TypeScript (Bun)

Prerequisite: nix shell is active (`nix develop` has already run).

Important: ensure `flake.nix` includes Bun/Node tooling before entering the shell.
If you changed `flake.nix` after `nix develop`, restart or refresh the environment
before running `bun init` (for example `direnv reload`, `nix develop`, or `direnv exec . bun init`).

```bash
# Ensure flake.nix includes Bun tooling, then enter/refresh shell
nix develop

# Initialize Bun project
bun init
```

**Bun Commands:**
```bash
bun install <pkg>    # Add dependency
bun run <cmd>        # Run script
bun test             # Run tests
bunx <pkg>           # Run binary
```

## Core Templates

### .gitignore

Copy from: `$SKILL_ROOT/.gitignore.example`

### .envrc

```bash
use flake
watch_file flake.nix
```

### flake.nix (Generic)

```nix
{
  description = "Development environment";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = nixpkgs.legacyPackages.${system};
      in
      {
        devShells.default = pkgs.mkShell {
          buildInputs = with pkgs; [
            git
            direnv
            pre-commit
          ];

          shellHook = ''
            [ -d .git ] && pre-commit install 2>/dev/null || true
          '';
        };
      });
}
```

## Pre-commit Hooks

Default hooks in `./templates/pre-commit.yaml`:
- trailing-whitespace
- check-yaml
- check-added-large-files
- detect-private-key
- nixpkgs-fmt

Python-specific hooks (add via `./templates/pre-commit-python.yaml`):
- ruff (linting)
- ruff-format (formatting)

Copy `templates/pre-commit.yaml` to `.pre-commit-config.yaml` for non-Python repos when pre-commit is requested.

## Commit Initial Project

After setup, make an initial commit:

```bash
git add .
git commit -m "chore: initial setup with nix flake and direnv"
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| direnv not activating | Run `direnv allow` |
| nix flake not found | Run `nix develop` to test |
| pre-commit not running | Run `pre-commit install` |
| venv out of sync | `rm -rf .venv && uv sync` |
| flake update needed | `nix flake update` |

## Example Output

After running this skill, the project should have:

```
my-project/
├── .git/
├── .gitignore
├── .envrc
├── flake.nix
├── flake.lock (after nix develop)
└── [language files: pyproject.toml, Cargo.toml, go.mod, package.json]
```

## Rules

- ALWAYS use nix flakes for new projects (reproducibility)
- ALWAYS use direnv for auto-activation
- ALWAYS initialize git before copying templates
- ALWAYS enter nix shell before language init commands
- Make an initial commit only when the user requests a full bootstrap workflow, as defined in Done State.

## Done State

- The repo has `git`, `flake.nix`, `.envrc`, and any requested language scaffolding.
- `direnv allow` and `nix develop` succeed.
- Pre-commit is configured when requested.
- The initial project state is committed if the user asked for a full bootstrap workflow.
