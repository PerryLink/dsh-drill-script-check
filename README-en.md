# dsh-drill-script-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,115** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-drill-script-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-drill-script-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for safety officers and emergency drill coordinators. It reads a JSON or YAML emergency drill script (header plus one row per step) and evaluates 8 configurable rules (`DR-001` through `DR-008`) covering drill phase/script completeness, designated commanders, response-level allowlists, required resources, duration totals, checkpoint criteria, unique step numbers, and header declarations.

![dsh-drill-script-check tool card screenshot](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/DR-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-drill-script-check
```

### 2. Run the Offline Quickstart Check

Run the bundled fixture (`samples/quickstart/input/DR-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Expected summary output: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `drill_script_check` on your drill script:

```text
Run drill_script_check on samples/quickstart/input/DR-001-unsafe.json.
```

## Core Capabilities

- **8 Configurable Drill Script Rules (`DR-001`–`DR-008`)**: Checks phase/script fields, commanders, organization-defined response levels (`DR-003`), resources for scripted steps (`DR-004`), step duration sums against header total duration (`DR-005`), checkpoint decision criteria, unique step numbers, and header metadata.
- **Data-Driven Rule Pack**: All rules and thresholds live in `rules/drill-script-check.yaml` and are validated on load so organizations can adapt templates without editing TypeScript.
- **Transparent Skip Reporting**: Unconfigured checks such as `DR-003` (empty `values` by default) report themselves in `skipped[]` instead of passing silently.
- **Original Header Preservation**: Matches Chinese and English column aliases case- and punctuation-insensitively while referencing the script's original column names in findings.

## How It Works

![dsh-drill-script-check workflow diagram](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Parses the JSON or YAML drill script header and step rows from `file` or inline `material`.
2. Normalizes 11 canonical fields (3 key header fields and 8 step fields) while preserving original column labels.
3. Evaluates `DR-001`–`DR-008`, including summing step `durationMin` values against header `totalDurationMin` (`DR-005`), routing matches to `issues[]` and unrunnable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `drill_script_check` | `R0` (read-only) | Reads a local JSON/YAML emergency drill script and returns row-level findings and summary counts |

For full tool parameters, field mappings, and rule options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level parameters (`values`, `tolerance`, `conditionField`, `fields`) and override examples.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only the provided script file or inline text; never writes to disk, accesses the network, or calls external models.
- **Discrepancy Reporting Only**: Does not judge whether emergency actions are operationally sound, resources are sufficient, or response levels are appropriate.
- **Organization-Defined Response Levels**: `DR-003` ships with an empty `values` list and reports `skipped` until you configure your organization's response-level taxonomy.
- **Conditional Resource Requirement**: `DR-004` requires the `resource` column only on rows where `script` is populated.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (pure ESM)

## Extensions & Advanced Usage

- **Configure Response Levels**: Copy `rules/drill-script-check.yaml`, populate `values` under `DR-003` (e.g., `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`), and point `rulesFile` to your custom file.
- **JSON Output for Automation**: Run `node samples/quickstart/run.mjs --json` to emit machine-readable summaries in CI pipelines.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-drill-script-check` or remove the entry from your profile patch.

## FAQ

**1. Why is `DR-003` reported in `skipped` even though my script fills in response levels?**  
`DR-003` ships with an empty `values` list so it does not guess your organization's grading taxonomy; configure `values` in the rule pack to enable it.

**2. Can one drill phase span multiple action rows?**  
Yes—assign each row its own unique `stepNo` so `DR-007` does not flag duplicate step numbers.

**3. Why did `DR-005` flag a duration mismatch?**  
`DR-005` sums all row `durationMin` values and compares the sum against header `totalDurationMin` (default tolerance `0.01`). Check for missing steps or an outdated header total.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and registers only the namespaced `drill_script_check` tool without occupying shared service keys, slots, or routes. Pair it with `dsh-emergency-plan`, `dsh-hidden-risk-map`, and `dsh-safety-brief-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
