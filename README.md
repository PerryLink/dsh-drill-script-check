# dsh-drill-script-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,115**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-drill-script-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-drill-script-check` 是一款面向安全管理员与应急管理岗的 DeepSeek Harness（DSH）纯本地只读核对插件。插件读取 JSON 或 YAML 格式的应急演练脚本（演练表头 + 每个环节一行），依据随包规则库 `rules/drill-script-check.yaml`（`DR-001`–`DR-008`）逐条核对演练阶段/脚本内容、指挥人、响应级别口径、所需资源、各环节计划时长合计、关键节点判定条件、环节序号唯一性与表头要素，输出精确到行与栏的复核差异清单。

![dsh-drill-script-check 工具卡片截图](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/DR-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-drill-script-check
```

### 2. 运行离线快速验证

仓库附带最小样例 `samples/quickstart/input/DR-001-unsafe.json`，可直接运行离线验证脚本：

```bash
node samples/quickstart/run.mjs
```

预期输出摘要为 `drill_script_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `drill_script_check` 工具：

```text
请用 drill_script_check 核对 samples/quickstart/input/DR-001-unsafe.json 这份应急演练脚本。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **8 条可配置演练脚本规则（`DR-001`–`DR-008`）**：覆盖演练阶段/脚本内容齐备、指挥人明确、本机构响应级别取值校核（`DR-003`）、脚本动作资源配套（`DR-004`）、各环节计划时长与表头总时长合计一致（`DR-005`）、关键节点判定条件、环节序号唯一与表头声明。
- **规则与代码分离**：全部规则与阈值定义在 `rules/drill-script-check.yaml`，加载期校验引文与依据类型，更换 YAML 即可适配本单位演练模板。
- **透明的 `skipped` 机制**：未配置本单位响应分级清单时，`DR-003` 自动写入 `skipped` 而非静默通过，避免遗漏未检项。
- **保留原始列名**：中英文列名匹配忽略大小写、空格、下划线与连字符，报告直接指回原始列名并附解析 `warnings`。

## 工作原理

![dsh-drill-script-check 核验流程图](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. 只读解析 `file` 路径或 `material` 内联文本中的 JSON/YAML 演练脚本表头与环节列表。
2. 归一化 11 个规范字段（表头 3 项核心字段 + 8 个环节字段），保留原始表头名。
3. 依次执行 `DR-001`–`DR-008` 规则，对 `DR-005` 汇总各环节 `durationMin` 与表头 `totalDurationMin` 比对，输出 `issues[]` 与 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `drill_script_check` | `R0`（纯只读） | 读取本地 JSON/YAML 应急演练脚本并输出逐行差异报告与汇总计数 |

完整的工具参数、字段映射及全部 8 条规则参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `DR-003` 的 `values`、`DR-005` 的 `tolerance`、`DR-008` 的 `fields`）及完整覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **只读与零外联**：仅读取调用方指定的脚本文件或内联文本，不写盘、不联网、不调用模型，不修改原件。
- **仅列脚本内部差异**：不判定应急处置动作是否符合预案、所列资源是否充足、时间安排是否合理或响应级别选择是否准确，结论留给安全审核人。
- **响应分级需按机构配置**：`DR-003` 出厂 `values` 为空（默认写入 `skipped`），需在规则库中填入本单位分级口径（如 `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`）后启用。
- **纯告知性环节不强制列资源**：`DR-004` 仅在 `script` 栏非空时要求填写 `resource` 栏。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）

## 扩展与进阶

- **配置本单位响应分级**：复制 `rules/drill-script-check.yaml` 并在 `DR-003` 中填入 `values` 列表，通过 `rulesFile` 指向该文件即可生效。
- **脚本化验证**：使用 `node samples/quickstart/run.mjs --json` 可输出机器可读 JSON 摘要，便于接入 CI 预检。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-drill-script-check` 或从 profile patch 删除对应条目。

## FAQ

**1. 为什么我填写了响应级别，`DR-003` 仍显示 `skipped`？**  
`DR-003` 的 `values` 出厂为空，未配置本单位响应分级清单前会主动写入 `skipped` 提示未执行，而非静默通过。

**2. 同一阶段拆分了多个动作行，序号重复会报错吗？**  
会。`DR-007` 要求 `stepNo` 在脚本内唯一，避免环节统计与时长合计失真；同一阶段拆成多行时为每行分配独立序号即可。

**3. `DR-005` 提示时长合计不一致，常见原因是什么？**  
通常是漏录了某个环节、个别环节 `durationMin` 录入有误，或表头 `totalDurationMin` 未同步更新（默认容差 `0.01`）。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，仅注册独立工具 `drill_script_check`，不占用共享服务键、slot 或路由，可与 `dsh-emergency-plan`、`dsh-hidden-risk-map`、`dsh-safety-brief-check` 等应急与安全插件协同使用。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
