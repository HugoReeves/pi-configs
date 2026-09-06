---
name: skill-author
description: Guide for writing high-quality agent skills (SKILL.md files). Load this when creating, reviewing, or improving skills for OpenCode or Claude-compatible agents.
---

# Skill Author

Load this skill when creating, reviewing, or improving agent skills.

## Reference Material

- Best practices for skill design: `references/skill-design-best-practices.md`
- Use this reference when drafting new skills or reviewing existing ones for quality.

## What Is a Skill?

A skill is a folder containing a `SKILL.md` file that provides on-demand instructions to an agent. Skills use **progressive disclosure** to manage context efficiently:

1. **Discovery**: At startup, only `name` and `description` from all skills are loaded (~50-100 tokens each)
2. **Activation**: When a task matches a description, the agent loads the full `SKILL.md` body
3. **Execution**: The agent follows instructions, optionally loading referenced files or running bundled scripts as needed

This means the description determines whether a skill ever gets used, the body determines whether the agent succeeds, and reference files provide depth without wasting context.

## Directory Structure

```
<skills-root>/<skill-name>/
├── SKILL.md           # Required: metadata + instructions
├── scripts/           # Optional: executable code
├── references/        # Optional: supplementary docs
└── assets/            # Optional: templates, schemas, data files
```

Preferred repo-local shared pattern:

- Canonical directory (real files): `.agents/skills/<name>/SKILL.md`
- Symlink for Claude compatibility: `.claude/skills -> ../.agents/skills`
- Symlink for Pi compatibility: `.pi/skills -> ../.agents/skills`

This keeps one source of truth while allowing all harnesses to discover the same skills.

Common skill roots:

| Scope   | Path                                         |
|---------|----------------------------------------------|
| Project | `.agents/skills/<name>/SKILL.md`             |
| Project | `.claude/skills/<name>/SKILL.md`             |
| Project | `.pi/skills/<name>/SKILL.md`                 |
| Project | `.opencode/skills/<name>/SKILL.md`           |
| Global  | `~/.claude/skills/<name>/SKILL.md`           |
| Global  | `~/.agents/skills/<name>/SKILL.md`           |
| Global  | `~/.pi/agent/skills/<name>/SKILL.md`         |
| Global  | `~/.config/opencode/skills/<name>/SKILL.md`  |

For project-local paths, agents generally walk up from the working directory to the git worktree root. Skill names should be unique across loaded locations.

## System Skills Location

When creating **system skills** (skills meant to persist in a user profile), write them in a version-controlled skill source the user has chosen.

Copy finished skill folders into that source explicitly. Do not treat a live runtime directory as the source of truth, and do not activate, register, or rebuild any agent configuration as part of authoring.

The skill is not available until the user copies it themselves into a location their agent already loads.

## Frontmatter

Every `SKILL.md` starts with YAML frontmatter between `---` fences.

### Required Fields

```yaml
---
name: my-skill-name
description: Extracts text and tables from PDF files, fills forms, merges documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction.
---
```

### Optional Fields

```yaml
---
name: pdf-processing
description: Extracts text and tables from PDF files, fills forms, merges documents.
license: Apache-2.0
compatibility: Requires poppler-utils and Python 3.10+
metadata:
  author: example-org
  version: "1.0"
---
```

| Field           | Required | Constraints                                                        |
|-----------------|----------|--------------------------------------------------------------------|
| `name`          | Yes      | 1-64 chars. Lowercase alphanumeric + hyphens. Must match dir name. |
| `description`   | Yes      | 1-1024 chars. No XML tags. What it does + when to use it.          |
| `license`       | No       | License name or reference to bundled LICENSE file.                  |
| `compatibility` | No       | 1-500 chars. Environment requirements (packages, network, etc.).   |
| `metadata`      | No       | String-to-string map for additional properties.                    |

Unknown frontmatter fields are ignored.

### Name Rules

- 1-64 characters
- Lowercase alphanumeric only, with single hyphens as separators
- No leading/trailing hyphens, no consecutive hyphens (`--`)
- No reserved words: "anthropic", "claude"
- Regex: `^[a-z0-9]+(-[a-z0-9]+)*$`
- MUST match the containing directory name exactly

**Naming conventions**: Consider using gerund form (verb + -ing) for clarity about the activity:
- Good gerund: `processing-pdfs`, `analyzing-spreadsheets`, `managing-databases`
- Good noun phrase: `pdf-processing`, `spreadsheet-analysis`
- Good action: `process-pdfs`, `analyze-spreadsheets`
- Bad: `helper`, `utils`, `tools`, `documents`, `data` (too vague)

## Writing the Description

The description is the **single most important line in the entire skill**. The agent reads it to decide whether to load the full SKILL.md from potentially 100+ available skills.

### Rules

1. **Answer two questions**: What does this skill do? When should the agent use it?
2. **ALWAYS write in third person.** The description is injected into the system prompt. First/second person causes discovery problems.
   - Good: "Processes Excel files and generates reports"
   - Bad: "I can help you process Excel files"
   - Bad: "You can use this to process Excel files"
3. **Include specific trigger keywords** that appear in user requests. If users say "deploy", "release", or "changelog", those words must be in the description.
4. **No XML tags** in the description.
5. **Front-load the most important words.** The agent may truncate or skim.
6. **Be specific, not vague.** "Generate Django REST Framework serializers and viewsets from model definitions" beats "Helps with code."

### Examples

Good:
- `"Extract text and tables from PDF files, fill forms, merge documents. Use when working with PDF files or when the user mentions PDFs, forms, or document extraction."`
- `"Generate descriptive commit messages by analyzing git diffs. Use when the user asks for help writing commit messages or reviewing staged changes."`
- `"REQUIRED for ANY changes to Hyprland, waybar, walker, or terminal config. Triggers: window rules, animations, keybindings, monitors, themes, wallpaper."`

Bad:
- `"Helps with documents"` -- too vague, no trigger
- `"Processes data"` -- meaningless
- `"Does stuff with files"` -- what stuff?

## Writing the Skill Body

The body is the instruction set injected into context when the skill is activated. Two core principles govern everything:

### Principle 1: Context Is a Shared Resource

Your skill shares the context window with everything else. Challenge every line: "Does the agent really need this? Can I assume it already knows this?" The agent is already good at coding and general knowledge. Only tell it what's **specific to your domain or workflow**.

### Principle 2: Set Appropriate Degrees of Freedom

Match instruction specificity to the task's fragility:

- **High freedom** (general guidance) -- multiple valid approaches, context-dependent decisions
- **Medium freedom** (templates with parameters) -- a preferred pattern exists but variation is acceptable
- **Low freedom** (exact scripts, no modifications) -- fragile operations where consistency is critical

Think of it as: narrow bridge with cliffs (low freedom) vs. open field (high freedom).

### Body Structure Template

```markdown
# Skill Name

Brief one-line summary.

## When to Use
- Bullet list of trigger scenarios
- When NOT to use this skill (if ambiguous)

## Key Concepts
Domain knowledge the agent needs. Define terms.

## Workflow
1. Step-by-step instructions
2. Numbered for clarity
3. Include validation after critical steps

## Rules and Constraints
- Hard rules with NEVER/ALWAYS/MUST
- Style requirements, naming conventions
- Security considerations

## Examples
Concrete input/output pairs. Agents learn from examples
more reliably than from abstract descriptions.

## Troubleshooting
Common failure modes and recovery steps.
```

Not every section is needed. Use what fits.

### Body Best Practices

1. **Be directive, not conversational.** Write "Run `npm test` before committing" not "You might want to consider running the tests."

2. **Use concrete examples liberally.** Show real file paths, real commands, real code. An example is worth a hundred words of explanation.

3. **State constraints explicitly.** "NEVER modify `config/production.yml`." Agents respond strongly to explicit prohibitions in caps.

4. **Front-load critical information.** Put rules and workflows early. Put troubleshooting and edge cases later.

5. **Use structured formatting.** Bullet lists, numbered steps, tables, and code blocks parse more reliably than dense prose.

6. **Keep it focused.** One skill = one concern. Two unrelated workflows = two skills.

7. **Specify the "done" state.** Tell the agent what success looks like.

8. **Anticipate agent mistakes.** Call out common pitfalls explicitly as warnings.

9. **Use consistent terminology.** Pick one term and stick with it. Don't alternate between "API endpoint", "URL", "API route", and "path".

10. **Avoid time-sensitive information.** Don't write "before August 2025, use the old API." If legacy info is needed, put it in a collapsible "Old patterns" section.

## Token Budget and Progressive Disclosure

**SKILL.md body MUST stay under 500 lines.** If your content exceeds this, split it into referenced files.

### How to Split Content

Keep the main `SKILL.md` as a high-level guide that points to detailed materials:

```markdown
# PDF Processing

## Quick start
[Core instructions here -- the 80% case]

## Advanced features
**Form filling**: See [references/FORMS.md](references/FORMS.md)
**API reference**: See [references/API.md](references/API.md)
**Examples**: See [references/EXAMPLES.md](references/EXAMPLES.md)
```

The agent loads reference files only when needed, so they consume zero context until accessed.

### Reference File Rules

- **Keep references one level deep from SKILL.md.** SKILL.md links to reference files directly. Reference files should NOT link to other reference files. Agents may partially read nested references, losing critical information.
- **Name files descriptively**: `form_validation_rules.md`, not `doc2.md`
- **Add a table of contents** to reference files longer than 100 lines so the agent can see the full scope even when previewing
- **Use forward slashes** in all paths: `references/guide.md`, never `references\guide.md`

### Domain-Specific Organization

For skills covering multiple domains, organize by domain to avoid loading irrelevant context:

```
bigquery-skill/
├── SKILL.md                  # Overview + navigation
└── references/
    ├── finance.md            # Revenue, billing metrics
    ├── sales.md              # Pipeline, opportunities
    └── product.md            # API usage, features
```

When a user asks about revenue, the agent reads only `references/finance.md`.

## Common Patterns

### Template Pattern

Provide output templates. Match strictness to requirements:

**Strict** (data formats, API responses):
```markdown
ALWAYS use this exact structure:
[template]
```

**Flexible** (reports, documentation):
```markdown
Here is a sensible default format. Adapt as needed:
[template]
```

### Examples Pattern (Input/Output Pairs)

Show the agent what good output looks like. This is standard prompt engineering and is highly effective in skills:

````markdown
## Commit message format

**Example 1:**
Input: Added user authentication with JWT tokens
Output:
```
feat(auth): implement JWT-based authentication
Add login endpoint and token validation middleware
```

**Example 2:**
Input: Fixed bug where dates displayed incorrectly
Output:
```
fix(reports): correct date formatting in timezone conversion
Use UTC timestamps consistently across report generation
```
````

### Conditional Workflow Pattern

Guide the agent through decision points:

```markdown
## Document modification

1. Determine modification type:
   **Creating new content?** → Follow "Creation workflow" below
   **Editing existing content?** → Follow "Editing workflow" below

2. Creation workflow:
   - Use docx-js library
   - Build document from scratch

3. Editing workflow:
   - Unpack existing document
   - Modify XML directly
   - Validate after each change
```

### Checklist Pattern (for Complex Workflows)

For multi-step tasks, provide a copyable checklist the agent can track progress against.

### Feedback Loop Pattern

Run validator, fix errors, repeat. This dramatically improves output quality:

```markdown
1. Make edits
2. Validate: `python scripts/validate.py output/`
3. If validation fails, fix issues and re-validate
4. Only proceed when validation passes
```

## Skills with Executable Scripts

### Solve, Don't Punt

Scripts should handle errors explicitly with helpful messages rather than failing and leaving the agent to guess. Catch `FileNotFoundError`, `PermissionError`, etc. and provide recovery or clear diagnostics.

### Document Magic Numbers

Every constant must be justified. `TIMEOUT = 47` with no explanation is a "voodoo constant." Write `REQUEST_TIMEOUT = 30  # HTTP requests typically complete within 30s`.

### Clarify Script Intent

State whether the agent should **execute** or **read** each script:
- "Run `scripts/analyze.py` to extract fields" (execute -- preferred, fewer tokens)
- "See `scripts/analyze.py` for the extraction algorithm" (read as reference)

### Plan-Validate-Execute Pattern

For complex or destructive operations, create a verifiable intermediate plan:

1. Analyze inputs -> produce `changes.json`
2. Validate: `python scripts/validate.py changes.json`
3. If invalid, revise and re-validate
4. Execute: `python scripts/apply.py changes.json`
5. Verify result

### List Dependencies

Don't assume packages are installed. State requirements explicitly. Use the `compatibility` frontmatter field for system-level requirements.

## Prompt Engineering Principles

Skills are prompts. All effective prompting principles apply:

- **Clarity over cleverness**: Eliminate ambiguity. "the file" -> "the `pyproject.toml` in the project root". One instruction per sentence.
- **Role and context setting**: Opening lines establish the domain. State assumptions: "This skill assumes the project uses Poetry."
- **Output specification**: If the skill produces artifacts, specify the exact format. Use templates: `gh release create v{{VERSION}} --title "{{TITLE}}"`
- **Guardrails**: State what the agent should NOT do. Use NEVER/ALWAYS/MUST for non-negotiable rules.

## Anti-Patterns to Avoid

1. **Vague descriptions** -- the #1 reason skills never get invoked
2. **First/second person in descriptions** -- write third person only
3. **Windows-style paths** -- always use forward slashes
4. **Too many options** -- provide a default, mention alternatives only when the default won't work
5. **Deeply nested references** -- keep all references one level from SKILL.md
6. **Time-sensitive content** -- avoid dates and "before/after" gates
7. **Over-explaining basics** -- the agent already knows how to code; tell it what's unique
8. **Dense prose** -- use structured formatting instead
9. **Inconsistent terminology** -- pick one term per concept
10. **No examples** -- always include at least one concrete input/output pair

## Evaluation-Driven Development

Build evaluations BEFORE writing extensive documentation:

1. **Identify gaps**: Run the agent on representative tasks without a skill. Document failures.
2. **Create evaluations**: Build 3+ test scenarios covering those gaps.
3. **Write minimal instructions**: Just enough to pass evaluations.
4. **Iterate**: Test, observe deviations, add clarifications, re-test. The best skills are written, tested, revised, and tested again.

If possible, test across multiple models -- less capable models reveal where guidance is insufficient, more capable models reveal where you're over-explaining.

## Permissions (OpenCode)

Control skill access in `opencode.json`:

```json
{
  "permission": {
    "skill": {
      "*": "allow",
      "internal-*": "deny",
      "experimental-*": "ask"
    }
  }
}
```

| Permission | Behavior                               |
|------------|----------------------------------------|
| `allow`    | Skill loads immediately                |
| `deny`     | Skill hidden from agent, access denied |
| `ask`      | User prompted before loading           |

Override per-agent in agent frontmatter or `opencode.json` agent config.

## Checklist Before Shipping

### Structure
- [ ] File is named `SKILL.md` (ALL CAPS)
- [ ] Frontmatter has `name` and `description`
- [ ] `name` matches directory name exactly
- [ ] `name` passes regex `^[a-z0-9]+(-[a-z0-9]+)*$`
- [ ] `name` contains no reserved words ("anthropic", "claude")
- [ ] Description contains no XML tags

### Description Quality
- [ ] Written in third person
- [ ] Specific enough for agent to know when to load
- [ ] Includes trigger keywords from likely user requests
- [ ] States both what the skill does and when to use it

### Body Quality
- [ ] Body is under 500 lines
- [ ] Overflow content split into reference files
- [ ] Reference files are one level deep (no nesting)
- [ ] Critical rules use NEVER/ALWAYS/MUST
- [ ] Concrete examples included (input/output pairs)
- [ ] Consistent terminology throughout
- [ ] No time-sensitive information
- [ ] Forward slashes in all file paths
- [ ] Structured formatting (headings, lists, code blocks)

### Testing
- [ ] Tested by invoking skill and observing agent behavior
- [ ] At least 3 evaluation scenarios created
- [ ] Verified skill activates for intended trigger phrases
- [ ] Verified skill does NOT activate for unrelated tasks
