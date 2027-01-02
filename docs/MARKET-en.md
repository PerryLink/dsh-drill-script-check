# Drill Script Check (dsh-drill-script-check)

An offline, read-only DeepSeek Harness (DSH) checker plugin for safety officers and emergency drill coordinators. It reads JSON or YAML emergency drill scripts (header + one row per step) and evaluates 8 configurable rules (`DR-001`–`DR-008`) across drill phase/script completeness, designated commanders, organization-defined response levels, required resources, step duration totals, checkpoint criteria, unique step numbers, and header declarations.

## When to Use

- Pre-drill script reviews to catch missing commanders, missing resources on scripted steps, duplicate `stepNo` values, or step duration sums that do not match header `totalDurationMin`.
- Enforcing organization-specific response-level taxonomies in `DR-003` (`values`); reports `skipped` until configured rather than passing silently.
- Running offline JSON summaries via `node samples/quickstart/run.mjs --json` in local pre-check workflows.

## Try This First After Install

> Run this check on the bundled sample and tell me how many issues were found and their severity levels.

Evaluates `samples/quickstart/input/DR-001-unsafe.json` (or run `node samples/quickstart/run.mjs`) with expected summary `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

## Core Capabilities

- **8 Configurable Drill Rules (`DR-001`–`DR-008`)**: Defined in `rules/drill-script-check.yaml`; swap rule packs via `rulesFile` without editing TypeScript.
- **Duration Roll-Up & Unique Step Checks**: Sums row `durationMin` against header `totalDurationMin` (default tolerance `0.01`) and enforces unique `stepNo` values.
- **Original Column Preservation**: Matches Chinese and English column aliases across 11 canonical fields while referencing the script's original column names in findings.
- **Read-Only & Offline**: Registers the `R0` read-only tool `drill_script_check` with zero disk writes, network requests, or external model calls.

## Scope & Boundaries

- Reports only verifiable internal script discrepancies. It does not judge whether emergency actions are operationally sound, resources are sufficient, or response levels are appropriate; final judgment stays with safety reviewers.
