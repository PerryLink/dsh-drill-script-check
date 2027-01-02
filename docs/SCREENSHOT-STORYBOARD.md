# dsh-drill-script-check 截图分镜（Screenshot Storyboard）

用于指导 DSH Desktop 市场详情页与多语言 README 展示图的统一取景与脱敏口径（1440x900，浅色主题，全部使用自带合成样例）。

## 镜头 1：工具卡片与规则概览
- **现有素材**：`docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png`
- **展示重点**：`drill_script_check` 工具卡片、R0 只读权限标识、8 条演练脚本规则概览（`DR-001`–`DR-008`）。

## 镜头 2：自带样例首句试跑结果
- **现有素材**：`docs/assets/quickstart.png`
- **输入样例**：`samples/quickstart/input/DR-001-unsafe.json`
- **提示词**：`用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。`
- **展示重点**：清晰呈现 `1 issue(s) — error 0, warn 1, info 0` 与 `skipped: 2`（含 `DR-003` 未配置响应分级清单的透明说明）。

## 镜头 3：演练脚本核验流程图
- **现有素材**：`docs/assets/dsh-drill-script-check-flow-v5-light.svg`
- **展示重点**：JSON/YAML 脚本表头与环节读取 → 11 个规范字段归一化 → `DR-001`–`DR-008` 逐条核对与时长合计比对 → `markdown` / `reportJson` / `summary` 输出。
