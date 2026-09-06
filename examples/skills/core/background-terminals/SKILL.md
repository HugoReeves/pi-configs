---
name: background-terminals
description: Guides use of background command tools for servers, watchers, builds, and other long-running work. Use only when a compatible background-terminal extension is installed.
---

# Background command reference

This is an original API usage guide, not a copy of the upstream skill.
The referenced extension has no published license at the recorded revision. This repository does not redistribute its code or skill.
Resolve the extension's licensing before adoption, or choose a licensed implementation.

## Execution choice

Use ordinary Bash for short, finite work. The reference setup limits foreground Bash to 1800 seconds.
For servers, watchers, and work expected to exceed that limit, use an available background tool instead.
If the required tools are missing, explain the dependency and stop rather than starting a blocking server.

## Tool contract

| Tool | Purpose |
| --- | --- |
| `bg_start` | Start a shell command with a descriptive `title`; set `working_dir` when needed. |
| `bg_status` | Read current status or output when it is needed for the task. |
| `bg_list` | List terminals owned by the current session. |
| `bg_kill` | Stop selected terminal IDs when work finishes or a command gets stuck. |

The reference implementation closes stdin, so commands cannot ask interactive questions.
It sends a completion message automatically. Continue useful work; do not poll merely to wait for that message.
It keeps full output in spill files and shows only an output tail in tool results.
The `/ps` interface lets the user inspect and stop terminals.
Shutdown and reload terminate session-owned processes. Do not promise persistence across Pi sessions.
Check for an existing server before starting another one.

Reference: `davis7dotsh/my-pi-setup`, commit `73bf4d826f39b5cab6b7865e706ba4a2669629ca`.
Facts describe the inspected setup, not a guarantee for another implementation.
