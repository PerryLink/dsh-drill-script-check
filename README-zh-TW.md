# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## 簡介

`dsh-drill-script-check` 是一款面向安全管理員與應急管理崗的 DeepSeek Harness（DSH）純本地唯讀核對外掛。外掛讀取 JSON 或 YAML 格式的應急演練腳本（演練表頭 + 每個環節一行），依據隨包規則庫 `rules/drill-script-check.yaml`（`DR-001`–`DR-008`）逐條核對演練階段/腳本內容、指揮人、回應級別口徑、所需資源、各環節計畫時長合計、關鍵節點判定條件、環節序號唯一性與表頭要素，輸出精確到行與欄的複核差異清單。

![dsh-drill-script-check 工具卡片截圖](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. 執行離線快速驗證

倉庫附帶最小範例 `samples/quickstart/input/DR-001-unsafe.json`，可直接執行離線驗證腳本：

```bash
node samples/quickstart/run.mjs
```

預期輸出摘要為 `drill_script_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 工作階段中呼叫

在 DeepSeek Harness 對話中輸入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 核心能力

- **8 條可配置演練腳本規則（`DR-001`–`DR-008`）**：涵蓋演練階段/腳本內容齊備、指揮人明確、本機構回應級別取值校核（`DR-003`）、腳本動作資源配套（`DR-004`）、各環節計畫時長與表頭總時長合計一致（`DR-005`）、關鍵節點判定條件、環節序號唯一與表頭聲明。
- **規則與程式碼分離**：全部規則與閾值定義在 `rules/drill-script-check.yaml`，載入期校驗引文與依據類型，更換 YAML 即可適配本單位演練範本。
- **透明的 `skipped` 機制**：未配置本單位回應分級清單時，`DR-003` 自動寫入 `skipped` 而非靜默通過，避免遺漏未檢項。
- **保留原始欄名**：中英文欄名匹配忽略大小寫、空白、底線與連字號，報告直接指回原始欄名並附解析 `warnings`。

## 工作原理

![dsh-drill-script-check 核驗流程圖](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. 唯讀解析 `file` 路徑或 `material` 內聯文字中的 JSON/YAML 演練腳本表頭與環節清單。
2. 歸一化 11 個規範欄位（表頭 3 項核心欄位 + 8 個環節欄位），保留原始表頭名。
3. 依序執行 `DR-001`–`DR-008` 規則，對 `DR-005` 彙總各環節 `durationMin` 與表頭 `totalDurationMin` 比對，輸出 `issues[]` 與 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `drill_script_check` | `R0`（純唯讀） | 讀取本地 JSON/YAML 應急演練腳本並輸出逐行差異報告與彙總計數 |

完整的工具參數、欄位映射及全部 8 條規則參數請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項概覽如下：

| 配置項 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數（如 `DR-003` 的 `values`、`DR-005` 的 `tolerance`、`DR-008` 的 `fields`）及完整覆蓋範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **唯讀與零外聯**：僅讀取呼叫方指定的腳本檔案或內聯文字，不寫盤、不連網、不呼叫模型，不修改原件。
- **僅列腳本內部差異**：不判定應急處置動作是否符合預案、所列資源是否充足、時間安排是否合理或回應級別選擇是否準確，結論留給安全審核人。
- **回應分級需按機構配置**：`DR-003` 出廠 `values` 為空（預設寫入 `skipped`），需在規則庫中填入本單位分級口徑（如 `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`）後啟用。
- **純告知性環節不強制列資源**：`DR-004` 僅在 `script` 欄非空時要求填寫 `resource` 欄。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）

## 擴展與進階

- **配置本單位回應分級**：複製 `rules/drill-script-check.yaml` 並在 `DR-003` 中填入 `values` 清單，透過 `rulesFile` 指向該檔案即可生效。
- **腳本化驗證**：使用 `node samples/quickstart/run.mjs --json` 可輸出機器可讀 JSON 摘要，便於接入 CI 預檢。
- **解除安裝外掛**：執行 `dsh plugin --profile <name> remove dsh-drill-script-check` 或從 profile patch 刪除對應條目。

## FAQ

**1. 為什麼我填寫了回應級別，`DR-003` 仍顯示 `skipped`？**
`DR-003` 的 `values` 出廠為空，未配置本單位回應分級清單前會主動寫入 `skipped` 提示未執行，而非靜默通過。

**2. 同一階段拆分了多個動作行，序號重複會報錯嗎？**
會。`DR-007` 要求 `stepNo` 在腳本內唯一，避免環節統計與時長合計失真；同一階段拆成多行時為每行分配獨立序號即可。

**3. `DR-005` 提示時長合計不一致，常見原因是什麼？**
通常是漏錄了某個環節、個別環節 `durationMin` 錄入有誤，或表頭 `totalDurationMin` 未同步更新（預設容差 `0.01`）。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，僅註冊獨立工具 `drill_script_check`，不佔用共享服務鍵、slot 或路由，可與 `dsh-emergency-plan`、`dsh-hidden-risk-map`、`dsh-safety-brief-check` 等應急與安全外掛協同使用。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 會依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
