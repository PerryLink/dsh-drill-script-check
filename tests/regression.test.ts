import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'drill-script-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-drill-script-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: total duration header', () => {
  it('accepts the Chinese total-duration header alias', async () => {
    const material = {
      演练名称: '泄漏演练',
      组织单位: '应急部',
      演练总时长: '15',
      rows: [
        { 序号: '1', 演练阶段: '预警', 脚本内容: '发现泄漏', 指挥人: '张', 计划时长: '10' },
      ],
    }
    const report = await run(material, { onlyRules: ['DR-005'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'DR-005')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('10')
  })
})
