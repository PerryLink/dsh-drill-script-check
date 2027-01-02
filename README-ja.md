# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## 概要

`dsh-drill-script-check` は、安全管理者および防災訓練担当者向けの DeepSeek Harness（DSH）オフライン読み取り専用チェックプラグインです。JSON または YAML 形式の緊急訓練シナリオ（ヘッダー＋各ステップ行）を読み込み、同梱ルールパック `rules/drill-script-check.yaml`（`DR-001`–`DR-008`）に基づいて訓練フェーズ・シナリオ内容、指揮者、対応レベル許容値、必要リソース、各ステップ所要時間合計、チェックポイント判定条件、ステップ番号の一意性、ヘッダー項目を点検し、行・列単位の差分リストを出力します。

![dsh-drill-script-check ツールカード](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. オフラインクイックスタートを実行

同梱サンプル `samples/quickstart/input/DR-001-unsafe.json` でオフライン検証を実行します：

```bash
node samples/quickstart/run.mjs
```

期待されるサマリー：`drill_script_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![クイックスタート実行スクリーンショット](docs/assets/quickstart.png)

### 3. DSH セッション内で呼び出す

DeepSeek Harness のチャットで次のように入力します：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 主な機能

- **8 つの設定可能な訓練シナリオ規則（`DR-001`–`DR-008`）**：フェーズ／シナリオ欠落、指揮者指定、組織定義の対応レベル（`DR-003`）、シナリオ実行リソース（`DR-004`）、各ステップ所要時間合計とヘッダー合計時間の照合（`DR-005`）、判定条件、ステップ番号の一意性、ヘッダー宣言を検証します。
- **データ駆動のルールパック**：すべての規則としきい値は `rules/drill-script-check.yaml` に定義されており、TypeScript を変更せず組織のテンプレートに合わせられます。
- **透明な `skipped` 報告**：`DR-003`（既定では `values` が空）など未設定ルールは無言通過せず `skipped[]` に明記されます。
- **元の列名を保持**：日本語・中国語・英語の列別名を大文字小文字や記号の違いを無視して照合し、報告では元の列名を参照します。

## 仕組み

![dsh-drill-script-check ワークフロー図](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` から JSON/YAML 訓練シナリオのヘッダーとステップ行を読み取り専用で解析します。
2. 元の列名を保持したまま 11 の正規フィールド（ヘッダー 3 項目＋ステップ 8 項目）へ正規化します。
3. `DR-001`–`DR-008` を順に評価し、`DR-005` で各行の `durationMin` 合計とヘッダー `totalDurationMin` を比較して `issues[]` と `skipped[]` を生成します。
4. `markdown` レポート、`reportJson`、`summary` 件数を返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0` レベル）を 1 つ登録します：

| ツール名 | 権限レベル | 主な役割 |
| --- | --- | --- |
| `drill_script_check` | `R0`（読み取り専用） | ローカルの JSON/YAML 緊急訓練シナリオを読み取り、行単位の差分レポートと集計件数を出力 |

ツール引数、フィールド対応、全 8 ルールのパラメータ詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主な設定項目の概要は以下の通りです：

| 設定項目 | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | プラグインルートからのルールパック相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象を限定するルール ID 一覧（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に追記する組織メモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール単位のパラメータ（`DR-003` の `values`、`DR-005` の `tolerance`、`DR-008` の `fields`）は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **読み取り専用・完全オフライン**：指定されたファイルまたはインライン文字列のみを読み取り、書き込み・通信・外部モデル呼び出しは行いません。
- **シナリオ内部の差分報告のみ**：応急処置の妥当性、リソースの十分性、時間配分や対応レベルの適切性は判定しません。判断は安全レビュー担当者が行います。
- **対応レベルは組織ごとに設定が必要**：`DR-003` は初期状態で `values` が空のため `skipped` となります。組織の等級一覧を設定すると有効になります。
- **リソース必須条件**：`DR-004` は `script` 列が入力されている行に対してのみ `resource` 列を求めます。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（純粋 ESM）

## 拡張と応用

- **自組織の対応レベルを設定**：`rules/drill-script-check.yaml` を複製して `DR-003` の `values` を埋め、`rulesFile` で指定します。
- **CI 向け JSON 出力**：`node samples/quickstart/run.mjs --json` で機械可読なサマリーを出力できます。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-drill-script-check` を実行します。

## FAQ

**1. 対応レベルを入力したのに `DR-003` が `skipped` になるのはなぜですか？**
`DR-003` の `values` は初期状態で空のため、組織の等級リストを設定するまで無言通過を防ぎ `skipped` として報告します。

**2. 1 つの訓練フェーズを複数行に分ける場合、ステップ番号が重複すると指摘されますか？**
はい。`DR-007` は集計や時間合計のずれを防ぐため `stepNo` の一意性を求めます。各行に固有の番号を割り当ててください。

**3. `DR-005` で所要時間合計の不一致が出る主な原因は何ですか？**
ステップの記載漏れ、個別行の `durationMin` 入力誤り、またはヘッダー `totalDurationMin` の更新漏れ（既定許容差 `0.01`）が一般的です。

## エコシステムと相互運用性

PerryLink DSH プラグイン群に属し、独立した `drill_script_check` ツールのみを登録します。`dsh-emergency-plan`、`dsh-hidden-risk-map`、`dsh-safety-brief-check` 等と併用可能です。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順次実行します。

本プロジェクトは [Apache-2.0](LICENSE) ライセンスで公開されています。
