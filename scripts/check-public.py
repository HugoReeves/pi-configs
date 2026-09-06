#!/usr/bin/env python3
"""Check publishable working-tree files. This is not a complete secret or history audit."""

import json
import os
from pathlib import Path
import re
import subprocess
import sys

BLOCKED_NAMES = {
    "auth.json", "models.json", "models-store.json", "settings.json", "trust.json",
}
BLOCKED_DIRS = {"sessions", "logs", "cache", "projects", "node_modules"}
BLOCKED_SUFFIXES = {".jsonl", ".log", ".age", ".pem", ".key", ".core", ".dmp", ".backup", ".bak"}
PATTERNS = {
    "absolute user path": r"/(?:home|Users)/[\w.-]+",
    "machine-specific store path": r"/nix/" + r"store/[a-z0-9]{20,}",
    "email address (review attribution separately)": r"[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}",
    "private key": r"-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----",
    "common API token": r"\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})",
    "credential-bearing URL": r"https?://[^\s/@:]+:[^\s/@]+@",
    "IPv4 address (review public examples separately)": r"\b(?:\d{1,3}\.){3}\d{1,3}\b",
}


def content_issues(text, private_terms=()):
    issues = [name for name, pattern in PATTERNS.items() if re.search(pattern, text)]
    if any(term.casefold() in text.casefold() for term in private_terms if term):
        issues.append("private blocklist term")
    return issues


def path_issues(path):
    issues = []
    if (path.name in BLOCKED_NAMES or re.fullmatch(r"core(?:\.\d+)?", path.name)
            or set(path.parts) & BLOCKED_DIRS
            or path.suffix in BLOCKED_SUFFIXES
            or ((path.name == ".env" or path.name.startswith(".env."))
                and path.name != ".env.example")
            or ".local." in path.name):
        issues.append("private or generated file")
    return issues


def main():
    root = Path(__file__).resolve().parents[1]
    try:
        private_terms = json.loads(os.environ.get("PUBLIC_PRIVATE_TERMS", "[]"))
        if not isinstance(private_terms, list) or not all(isinstance(x, str) for x in private_terms):
            raise ValueError("expected a JSON array of strings")
    except (ValueError, TypeError):
        print("PUBLIC_PRIVATE_TERMS must be a JSON array of private strings.", file=sys.stderr)
        return 2
    result = subprocess.run(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=root, check=True, capture_output=True,
    )
    names = sorted(set(os.fsdecode(p) for p in result.stdout.split(b"\0") if p))
    failed = False
    checked = 0
    for name in names:
        path = root / name
        # Tracked deletions are not part of the proposed working tree.
        if not path.exists() and not path.is_symlink():
            continue
        checked += 1
        issues = path_issues(Path(name)) + content_issues(name, private_terms)
        if path.is_symlink():
            # Review portable symlinks manually when adding shared skill directories.
            issues.append("symlink requires explicit review")
        elif path.is_file():
            try:
                issues += content_issues(path.read_text(encoding="utf-8"), private_terms)
            except UnicodeDecodeError:
                issues.append("binary file requires manual review")
        else:
            issues.append("non-file entry requires manual review")
        if issues:
            failed = True
            # Do not print matching content, which could itself expose a secret.
            print(f"{name}: {', '.join(issues)}")
    if failed:
        return 1
    print(f"Checked {checked} working-tree files. No configured patterns matched.")
    print("Git history, ignored files, and staged-only content were not audited.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
