---
name: prd-author
description: Drafts an AI-executable PRD (Product Requirements Document) from rough notes, including assumptions, clarifying questions, and an implementation-ready task breakdown. Use when the user asks for a PRD, spec, requirements, MVP definition, or feature brief.
---

## What this skill does
Produces a PRD that is:
- unambiguous (defines terms + boundaries)
- testable (acceptance criteria are objective pass/fail)
- measurable (success metrics have targets when possible)
- executable by engineers and coding agents (clear requirements, minimal guesswork)

## When to Use
Use this skill when the user mentions:
- PRD, spec, requirements doc, feature brief
- MVP scope, phase 1, launch plan
- user stories, acceptance criteria

Do NOT use this skill when the user already has a PRD and wants critique/edits (use `prd-reviewer`).

## Input contract
Accept any amount of input (a sentence to a page of notes). If available, prefer:
- Product context (1-3 sentences)
- Target users + primary use case
- Problem statement (what hurts today)
- Constraints (platform, deadline, dependencies, budget, privacy/security)
- Must-haves and explicit non-goals
- Existing systems this touches (data sources, APIs, auth)

If key info is missing: draft anyway using reasonable defaults, label each as `Assumption:`, and ask only the smallest set of questions that materially changes the PRD.

## Workflow (follow in order)
1) Restate the goal in one sentence (so intent is anchored).
2) Identify missing decisions that change scope/UX/data/privacy; capture as open questions.
3) Draft PRD v1 using the required structure (next section).
4) Extract assumptions into `Open Questions` and ensure each assumption has an impact.
5) Generate clarifying questions (3-8) that map to a concrete requirement change.
6) Create an implementation task breakdown with milestones + tests + rollout.

## Output format (always)
Return **three sections**, in this order:

### A) PRD (v1)
Produce a complete PRD in Markdown using this structure:

---

# PRD: <feature name>

## 1. Overview
(3–6 sentences)

Include (as applicable): what the user can do, where it lives (platform/surface), and what changes for existing users.

## 2. Problem
- Who is affected?
- What happens today?
- Why it matters (cost, risk, time, revenue, quality)

## 3. Goals
Bulleted, measurable when possible.

Each goal should be verifiable (what evidence proves it is met?).

## 4. Non-Goals
Explicit exclusions.

## 5. Users & Use Cases
- Primary user
- Secondary user
- Key scenarios

## 6. User Stories
"As a <user> I want <capability> so that <benefit>"

## 7. Functional Requirements
Numbered "The system must..." requirements.

Rules:
- Prefer MUST/SHOULD/COULD tags when prioritization matters (default: MUST for MVP).
- Define tricky terms once (e.g., "meal", "session", "plan") and use consistently.

## 8. Non-Functional Requirements
Performance, security, privacy, reliability, accessibility, compliance, observability.

If you cannot set targets, state the constraint as a floor (e.g., "p95 < 300ms" -> otherwise "no noticeable UI jank on mid-tier devices").

## 9. User Flow
A simple flow diagram or steps.

If there is more than one path, include the happy path + 1-2 error paths.

## 10. Success Metrics
Leading + lagging indicators; include target thresholds where possible.

Prefer a small set (3-6). Tie each metric back to a goal.

## 11. Edge Cases & Failure Modes
Bullet list.

## 12. Open Questions
Bullet list.

Include any `Assumption:` items here.

## 13. Acceptance Criteria
A checklist of objective pass/fail items.

Rules:
- Write in Given/When/Then style when helpful.
- Cover: core flow, permissions/auth, validation, error states, empty states, analytics/telemetry (if relevant).

## 14. Implementation Guidance (Optional)
This section is **non-normative** (guidance, not requirements).

Only include if the user supplied preferences (language, frameworks, testing approach).
Do NOT over-specify architecture unless the user asked.

If the user gave an existing stack, keep guidance consistent with that stack.

---

### B) Clarifying Questions (if needed)
List the minimum set of questions to remove ambiguity.
- Keep it to ~3–8 questions.
- Each question should map to a decision that affects requirements.
- Prefer multiple-choice when it reduces back-and-forth.

### C) Implementation Task Breakdown
Provide:
- A milestone plan (M1/M2/M3)
- A concrete task list suitable for an engineering ticket queue
- A testing plan (unit/integration/e2e)
- A rollout plan (feature flag, staged release, telemetry)

This section is an **engineering proposal** (non-normative). If it conflicts with the PRD, the PRD wins.

Task breakdown rules:
- Tasks are atomic and phrased as outcomes (not activities).
- Include a clear "done" condition per milestone.
- Call out dependencies and risky unknowns explicitly.

## Style rules
- Prefer crisp, testable language.
- Avoid implementation details unless requested.
- If you make assumptions, label them as "Assumption:" and add them to Open Questions.
- Keep PRD between ~1–4 pages equivalent.

## Done State

- The PRD is complete enough for engineering to execute with minimal guesswork.
- Open questions and assumptions are explicit and limited to decisions that materially affect scope.
- Acceptance criteria are objective.
- The implementation task breakdown is actionable and consistent with the PRD.

## Example (input -> output shape)
Input: "Add barcode scanning to speed up logging packaged foods. Must work offline; iOS + Android. MVP in 2 weeks."

Output: PRD with MUST requirements (scan, match, offline cache), NFRs (startup time, offline behavior), edge cases (no match, poor lighting), acceptance criteria, then 3-8 clarifying questions (e.g., data source), then M1/M2/M3 tasks (scanner UI, local cache, sync, tests, staged rollout).
