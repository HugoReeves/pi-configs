#!/usr/bin/env python3
"""Check the reference tree without loading plugins or contacting providers."""

import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
SKILLS = {
    "grilling", "grill-me", "prd-author", "prd-implementer", "prd-reviewer",
    "show-me", "skill-author", "background-terminals", "exa-search", "worktrunks",
    "repo-init", "directory-discovery", "agent-vault", "diagnose-crash", "omarchy",
}
AGENTS = {"Explore", "general-purpose", "critic", "workhorse", "visual-expert"}
PROMPTS = {"dev-manager", "sparring-partner", "steel-and-stress"}


def frontmatter(text):
    if not text.startswith("---\n") or "\n---\n" not in text[4:]:
        raise ValueError("missing frontmatter fences")
    header = text.split("\n---\n", 1)[0][4:]
    # Extract only top-level keys. Full YAML/resource validation belongs to Pi.
    return dict(re.findall(r"^([a-z][a-z_-]*):[ \t]*(.*)$", header, re.MULTILINE))


def local_links(text):
    # Do not interpret illustrative Markdown in fenced examples as actual links.
    text = re.sub(r"(?ms)^(`{3,}|~{3,}).*?^\1[^\n]*$", "", text)
    for match in re.finditer(r"\[[^\]\n]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)", text):
        target = match.group(1).strip("<>").split("#", 1)[0]
        if target and not re.match(r"[a-zA-Z][a-zA-Z0-9+.-]*:", target):
            yield unquote(target)


def main():
    errors = []
    for name in ["package.json", ".pi", ".agents", "extensions", "skills", "prompts", "themes"]:
        if (ROOT / name).exists():
            errors.append(f"{name}: unexpected installer/package/discovery path")
    skills = list((ROOT / "examples/skills").glob("*/*/SKILL.md"))
    names = []
    for path in skills:
        try:
            fields = frontmatter(path.read_text())
        except ValueError as error:
            errors.append(f"{path.relative_to(ROOT)}: {error}")
            continue
        name = fields.get("name", "")
        names.append(name)
        if name != path.parent.name or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            errors.append(f"{path.relative_to(ROOT)}: invalid skill name")
        if not fields.get("description"):
            errors.append(f"{path.relative_to(ROOT)}: missing description")
    if set(names) != SKILLS or len(names) != len(SKILLS):
        errors.append("skill selection does not match the agreed 15 unique entries")
    agents = list((ROOT / "examples/agents").glob("*/*.md"))
    if {path.stem for path in agents} != AGENTS:
        errors.append("agent selection differs from the agreed five roles")
    for path in agents:
        if "model" in frontmatter(path.read_text()):
            errors.append(f"{path.relative_to(ROOT)}: default agent has a fixed model")
    if {p.stem for p in (ROOT / "examples/prompts").glob("*.md")} != PROMPTS:
        errors.append("prompt selection differs from the agreed three prompts")
    for path in ROOT.rglob("*"):
        if ".git" in path.relative_to(ROOT).parts or "__pycache__" in path.parts:
            continue
        if path.is_symlink():
            errors.append(f"{path.relative_to(ROOT)}: reference symlinks are not permitted")
        elif path.is_file() and path.suffix == ".json":
            try:
                json.loads(path.read_text())
            except (ValueError, UnicodeError) as error:
                errors.append(f"{path.relative_to(ROOT)}: invalid JSON ({error})")
        elif path.is_file() and path.suffix == ".md":
            for target in local_links(path.read_text()):
                if not (path.parent / target).exists():
                    errors.append(f"{path.relative_to(ROOT)}: missing local link {target}")
    template = ROOT / "examples/skills/optional/repo-init/templates/pre-commit-python.yaml"
    if not template.read_text().startswith("repos:\n"):
        errors.append("Python pre-commit template must have a top-level repos mapping")
    if errors:
        print("\n".join(errors))
        return 1
    print(f"Reference structure valid: {len(skills)} skills, {len(agents)} agents, {len(PROMPTS)} prompts.")
    print("JSON and local Markdown links checked. Plugins were not executed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
