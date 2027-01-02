# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## Visão geral

`dsh-drill-script-check` é um plugin offline e somente leitura do DeepSeek Harness (DSH) para responsáveis de segurança e coordenadores de simulados de emergência. Ele lê roteiros de simulado em JSON ou YAML (cabeçalho + uma linha por etapa) e avalia 8 regras configuráveis (`DR-001`–`DR-008`) cobrindo integridade de fase/roteiro, comandantes designados, níveis de resposta permitidos, recursos necessários, soma de durações, critérios de ponto de controle, unicidade do número da etapa e metadados do cabeçalho.

![Cartão de ferramenta dsh-drill-script-check](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. Executar a verificação rápida offline

Execute a amostra incluída (`samples/quickstart/input/DR-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs
```

Resumo esperado: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão do DSH

No chat do DeepSeek Harness, envie:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Principais recursos

- **8 regras configuráveis de roteiro (`DR-001`–`DR-008`)**: Verifica campos de fase/roteiro, comandantes, níveis de resposta da organização (`DR-003`), recursos para etapas com ação (`DR-004`), soma de durações frente ao total do cabeçalho (`DR-005`), critérios de decisão, números de etapa únicos e metadados do cabeçalho.
- **Pacote de regras orientado a dados**: Todas as regras e limites ficam em `rules/drill-script-check.yaml` e são validados no carregamento, permitindo adaptar modelos sem alterar TypeScript.
- **Relatório transparente de `skipped`**: Regras não configuradas como `DR-003` (`values` vazio por padrão) entram em `skipped[]` em vez de passarem silenciosamente.
- **Preservação de nomes de coluna**: Reconhece aliases em chinês e inglês ignorando maiúsculas/sinais e referencia os nomes originais das colunas nos achados.

## Como funciona

![Fluxo de trabalho dsh-drill-script-check](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Analisa em modo somente leitura o cabeçalho e as linhas de etapas JSON/YAML a partir de `file` ou `material`.
2. Normaliza 11 campos canônicos (3 de cabeçalho e 8 de etapa) mantendo os rótulos originais.
3. Avalia `DR-001`–`DR-008`, somando `durationMin` frente a `totalDurationMin` (`DR-005`), separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown`, `reportJson` e contagens em `summary`.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `drill_script_check` | `R0` (somente leitura) | Lê um roteiro de simulado JSON/YAML local e retorna achados por linha e resumo |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros completos, mapeamento de campos e opções das 8 regras.

## Configuração

Resumo das principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Caminho do pacote YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras desativadas (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo de `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de tempo em milissegundos |

Veja [docs/configuration.md](docs/configuration.md) para parâmetros por regra (`values`, `tolerance`, `fields`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas o arquivo ou texto fornecido; nunca grava em disco, acessa a rede ou chama modelos externos.
- **Apenas relatório de discrepâncias**: Não julga se as ações de emergência são adequadas, se os recursos bastam ou se o nível de resposta é apropriado.
- **Níveis de resposta por organização**: `DR-003` vem com `values` vazio e reporta `skipped` até que a taxonomia da organização seja configurada.
- **Exigência condicional de recursos**: `DR-004` exige a coluna `resource` apenas nas linhas em que `script` está preenchido.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão em `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)

## Extensões e uso avançado

- **Configurar níveis de resposta**: Copie `rules/drill-script-check.yaml`, preencha `values` em `DR-003` e aponte `rulesFile` para o arquivo.
- **Saída JSON para automação**: Execute `node samples/quickstart/run.mjs --json` em pipelines CI.
- **Desinstalar**: Execute `dsh plugin --profile <name> remove dsh-drill-script-check`.

## FAQ

**1. Por que `DR-003` aparece em `skipped` mesmo com o nível de resposta preenchido?**
`DR-003` vem com `values` vazio para não presumir a classificação da sua organização; configure `values` para ativá-lo.

**2. Uma fase do simulado pode ter várias linhas de ação?**
Sim; atribua a cada linha um `stepNo` único para que `DR-007` não aponte duplicidade.

**3. Por que `DR-005` acusou divergência na duração total?**
`DR-005` soma todos os `durationMin` das linhas e compara com `totalDurationMin` do cabeçalho (tolerância padrão `0.01`).

## Ecossistema e interoperabilidade

Integra a família de plugins DSH da PerryLink e registra apenas `drill_script_check`, sem ocupar chaves compartilhadas. Combina com `dsh-emergency-plan`, `dsh-hidden-risk-map` e `dsh-safety-brief-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

Licenciado sob [Apache-2.0](LICENSE).
