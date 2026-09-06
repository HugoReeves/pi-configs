---
name: prd-implementer
description: Translates an existing PRD into an engineering implementation plan and, when requested, implements the feature in the codebase. Use when the user says implement this PRD, build from PRD, execute the PRD, turn a PRD into tickets, or create an implementation plan from a PRD.
---

# PRD Implementer

Turns PRD requirements into scoped engineering work without inventing new product scope.

## What this skill does
Given a PRD, this skill:
- turns requirements into an actionable engineering plan (tickets, milestones, testing, rollout)
- optionally implements the work in the repository when the user requests execution

## When to use
Use when the user provides (or references) a PRD and asks to:
- create an implementation plan / engineering plan
- implement the feature described in the PRD
- break the PRD into tasks and start coding

Do NOT use when the user asks to write a PRD from scratch (use `prd-author`) or to critique/edit an existing PRD (use `prd-reviewer`).

## Input contract
Minimum:
- A PRD (full text or a pointer like "use the PRD above")

Optional but helpful:
- Target repo/path(s)
- Timeline/phase expectations (MVP vs later)
- Constraints: security/privacy/compliance, performance targets, deployment environment
- Definition of done expectations (tests, docs, monitoring)

## Workflow
1) Parse the PRD and extract:
   - MUST requirements (functional + non-functional)
   - acceptance criteria
   - open questions / assumptions
2) Decide intent from the user's request:
   - If the user asked for a plan: produce the plan only.
   - If the user asked to implement: plan first, then implement.
   - If ambiguous: default to plan-first, and list the single missing decision (plan-only vs implement).
3) Validate feasibility against the repo:
   - identify impacted modules
   - identify dependencies, migrations, permissions, and rollout constraints
4) Produce outputs using the formats below.
5) If implementing:
   - keep changes aligned with PRD; do not add scope
   - run relevant tests/lint/build where reasonable
   - report what changed, and what's left

## Output formats
Choose ONE of these based on user intent.

### A) Engineering Plan (Proposal; non-normative)
Provide:
- Scope mapping: PRD requirement -> planned work item(s)
- Milestones (M1/M2/M3) with "done" conditions
- Ticket list (atomic outcomes)
- Testing plan (unit/integration/e2e)
- Data plan (migrations, backfills, retention) if applicable
- Rollout plan (feature flags, staged release, telemetry, rollback)
- Risk register (top 3-8 risks + mitigations)

Rules:
- If anything conflicts with the PRD, call it out and propose a resolution.
- Keep architecture choices as proposals, not requirements.

### B) Plan + Implementation
1) Provide the Engineering Plan (above).
2) Implement incrementally:
   - start with scaffolding and high-risk paths
   - keep commits small if committing is requested
   - ensure acceptance criteria are provably met (tests where possible)
3) End with:
   - what is implemented
   - what remains
   - how to verify (commands)

## Style rules
- Be explicit about "normative" (PRD requirements) vs "proposal" (engineering approach).
- Don’t invent new requirements; if something is missing, treat it as an open question.
- Prefer checklists and pass/fail phrasing for verification steps.

## Done State

- Planned work maps back to concrete PRD requirements and acceptance criteria.
- Open questions are surfaced instead of silently converted into scope.
- If implementation was requested, code changes and verification steps are reported clearly.
