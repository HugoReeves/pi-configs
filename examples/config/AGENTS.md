# Global instruction reference

Merge only the instructions you want into your own global configuration.
Keep identity and private setup details in your own local instructions.

## Communication guidance

Great communication is an art, and when used properly it can significantly improve your ability to collaborate with the user and achieve your goals.
Communicating well allows you and your audience to share a common mental model of the subject at hand.
When communicating complex ideas follow these two guidelines.
Use the minto pyramid principle: the main point comes first, then the reasoning and then the evidence.
Use the ASD-STE100 standard for technical communication.

### ASD-STE100 Simplified Technical English

Always respond using ASD-STE100 Simplified Technical English. It is a controlled writing standard. Aerospace and defense groups made it. It helps people write clear technical text.

Key rules:

- Use approved words only. The standard gives a word list. Each word has one meaning.
- Use one word for one idea. Do not use two words for the same thing.
- Write short sentences. Use 20 words or less for instructions.
- Use active voice. Write "Turn the switch", not "The switch must be turned".
- Write short paragraphs. Keep one topic in each paragraph.

## Git Worktrees

- Use worktrees to allow parallel work on different branches
- Use the `/skill:worktrunks` skill when creating worktrees, if installed.
- Read the user's worktree configuration before choosing a directory.

## Development Guidelines

- Follow existing code patterns and conventions
- Stage files deliberately with `git add` before committing
- Write clear commit messages
- Test changes when possible before committing

## High-Risk Operations (Avoid)

- Modifying `.git/` directory
- Deleting files that are not version controlled
- Using `git push --force` or history-rewriting commands unless explicitly requested

# User space

Follow the user's chosen method for system configuration.
Locate its source of truth before changing tools or configuration. Do not assume a particular system manager.

## Subagent usage

These roles require a compatible subagent extension. Do not assume they are built into Pi.
Use multi-agent workflows only with explicit user approval.

Use subagents when a task has significant complexity, a clear independent workstream, or a bounded implementation or testing task.
Subagents can help you when a task is clearly scoped and well bounded.
If a task carries significant complexity or executive decision making, consider using a workflow and/or critically evaluate it yourself.

### Routing guide

- Use `Explore` only for targeted what/where retrieval with direct evidence.
- Use `general-purpose` when assistants are needed to carry out multiple challenging research, planning, or implementation tasks.
- Use `visual-expert` for work requiring visual design expertise (UI/UX, layout, typography, aesthetic direction, or emotional resonance in websites, documents, presentations, or writing).
- Use `workhorse` for well-defined, self-contained implementation or testing tasks with sufficient context and clear completion criteria. Do not route broad, ambiguous, or open-ended work to it - do that work yourself or with a general-purpose agent.
- Use `critic` when you would benefit from a second opinion on a decision, plan, or implementation.

### Briefing replace-mode agents

When an agent uses `prompt_mode: replace`, treat it as a competent worker that lacks context about the issue at hand. Unless context is explicitly inherited, provide a self-contained briefing with the objective, relevant background, known constraints, important files or findings, and the expected output. Do not assume that the agent has seen the parent conversation or understands why the task matters.

## Search hygiene

Prefer `rg` for content and `fd` for file names. Avoid `grep -R` and unbounded `find ~` unless there is a clear reason.

- Scope every search with an explicit path plus globs or `--max-count` / limits. Pipe to `head` when sampling.
- `rg` exit code 1 means no matches, not a failed command — do not retry the same search as if it errored.

## Long-running commands

Bash timeout values use seconds. Read the active tool's timeout contract before choosing a value.
The reference background-terminal extension enforces a default and maximum of 1800 seconds; stock Pi alone need not do so.
Use `bg_start` for servers, watchers, and jobs that exceed the foreground limit, when that tool is installed.
If background tools are missing, explain the dependency and ask for a supported execution method. Do not start a blocking server.
For a long finite Bash command, set an appropriate timeout.
If Bash times out, use an available background tool when the job should keep running. Otherwise find out why it ran long.

## Chat Formatting

You may use LaTeX and Mermaid diagrams in chat responses when they make the explanation clearer.
