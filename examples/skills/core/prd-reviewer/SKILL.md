---
name: prd-reviewer
description: Reviews existing PRDs and specs like a senior PM plus eng lead, flags ambiguity, missing requirements, scope risks, and edge cases, and outputs a revised PRD (v2) plus a scorecard. Use when the user asks to review a PRD, critique a spec, tighten requirements, or revise an existing product document.
---

# PRD Reviewer

Reviews an existing PRD and returns a sharper, implementation-ready revision.

## What this skill does
This skill produces:
- a structured critique (ambiguity, scope, risks, testability)
- missing requirements and edge cases
- improved success metrics and acceptance criteria
- a revised PRD (v2) with edits applied

## When to Use

- User already has a PRD draft, spec draft, or product document and wants it to be:
- clearer
- harder to misinterpret
- more measurable
- ready for engineering + AI coding agents
- User asks to review a PRD, critique a spec, improve requirements, or rewrite an existing product document.

## Workflow

1. Read the full PRD before proposing changes.
2. Score the current draft for clarity, completeness, testability, scope control, metrics quality, risk coverage, and operational readiness.
3. Identify the highest-impact ambiguities, missing requirements, edge cases, and sequencing problems.
4. Rewrite the PRD in full without changing the author's intent unless a proposed expansion is explicitly labeled optional.

## Input contract
Paste the PRD (or point to PRD.md content in context).
Optionally include:
- target platform constraints
- launch deadline
- any "must not change" constraints
- stakeholders / decision maker (if relevant)

## Output format (always)
Return **four sections**, in this order:

### A) PRD Scorecard (0–5 each)
Provide a table with short justifications:
- Clarity / Unambiguity
- Completeness
- Testability
- Scope control (non-goals, boundaries)
- Metrics quality
- Risk coverage (edge cases, failure modes)
- Operational readiness (logging, rollout, monitoring)

### B) Findings
Split into these buckets:

#### 1) Ambiguities / Missing Decisions
- Each item must include:
  - what is unclear
  - why it matters
  - a proposed resolution (or question)

#### 2) Missing Requirements
- Functional gaps
- Non-functional gaps (perf/security/privacy/observability)

#### 3) Edge Cases / Failure Modes
- concrete scenarios

#### 4) Scope & Sequencing
- suggest MVP vs later phases
- identify scope creep

#### 5) Metrics & Acceptance Criteria Improvements
- propose measurable thresholds
- strengthen pass/fail criteria

### C) Suggested Rewrites (surgical)
Provide 5–15 bullet “replace this with that” improvements for the highest-impact lines/sections.

### D) Revised PRD (v2)
Rewrite the PRD in full, applying your improvements.
Rules:
- Preserve the author’s intent.
- Do not introduce major new scope unless you label it as "Proposed expansion" and keep it optional.
- If information is missing, keep a clearly-labeled "Assumption:" and list it in Open Questions.

## Style rules
- Be direct; avoid fluff.
- Prefer crisp “The system must…” requirements.
- Make acceptance criteria objective and testable.

## Done State

- The scorecard explains where the draft is weak.
- Findings call out ambiguous decisions, missing requirements, and edge cases with concrete impact.
- Suggested rewrites focus on the highest-value fixes.
- The revised PRD is consistent with the original intent and is more actionable for engineering.
