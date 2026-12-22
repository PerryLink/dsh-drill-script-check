# dsh-drill-script-check 配置与规则参考

本文档列出 `dsh-drill-script-check` 的插件配置项、工具输入参数、脚本字段映射及 8 条内置规则（`DR-001`–`DR-008`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用规则会在报告 `skipped` 中列明 |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-drill-script-check
      name: dsh-drill-script-check
      config:
        onlyRules: [DR-001, DR-004, DR-005, DR-007]
        skipNotes: 本机构实施细则 2026 版
```

## 工具参数（`drill_script_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 演练脚本路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 演练脚本文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 字段映射

表头与环节行字段匹配忽略大小写、空格、下划线与连字符，并在报告中保留脚本原始列名：

- **表头字段**：`drillName`（演练名称）、`drillType`（演练类型）、`organizer`（组织单位）、`plannedAt`（计划时间）、`totalDurationMin`（演练总时长 / 总时长 / 演练时长）
- **环节行字段**：`stepNo`（序号）、`phase`（演练阶段）、`script`（脚本内容）、`commander`（指挥人）、`participants`（参演人员）、`resource`（所需资源）、`durationMin`（计划时长）、`level`（响应级别）、`checkpoint`（关键节点）

## 规则一览（`rules/drill-script-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `DR-001` | 演练阶段与脚本内容至少填写一项 | `warn` | `derived-from-principle` | — |
| `DR-002` | 每个环节明确指挥人 | `warn` | `derived-from-principle` | — |
| `DR-003` | 响应级别取自本机构配置的取值清单（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `values`（如 `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`） |
| `DR-004` | 有脚本动作（`script` 非空）的环节列明所需资源 | `warn` | `derived-from-principle` | `conditionField` / `requiredFields` |
| `DR-005` | 各环节 `durationMin` 合计等于表头 `totalDurationMin` | `warn` | `derived-from-principle` | `field` / `headerField` / `tolerance`（默认 `0.01`） |
| `DR-006` | 关键节点写明判定条件 | `warn` | `derived-from-principle` | — |
| `DR-007` | 环节序号 `stepNo` 在脚本内唯一 | `warn` | `derived-from-principle` | — |
| `DR-008` | 表头声明演练名称与组织单位 | `warn` | `derived-from-principle` | `fields`（默认 `[drillName, organizer]`） |
