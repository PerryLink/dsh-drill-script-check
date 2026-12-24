# dsh-drill-script-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local somente leitura offline
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,115** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-drill-script-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-drill-script-check` é um plugin verificador offline e somente leitura para DeepSeek Harness (DSH) voltado a profissionais de segurança e coordenadores de simulados de emergência. Ele lê um roteiro de simulado em JSON ou YAML (cabeçalho mais uma linha por etapa) e avalia 8 regras configuráveis (`DR-001` a `DR-008`) cobrindo completude de fase/roteiro, comandantes designados, listas permitidas de níveis de resposta, recursos necessários, soma de durações, critérios de verificação, unicidade dos números de etapa e declarações do cabeçalho.

![Captura do cartão de ferramenta dsh-drill-script-check](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

Ou instalar pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-drill-script-check
```

### 2. Executar a verificação rápida offline

Execute o exemplo incluído (`samples/quickstart/input/DR-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Saída resumida esperada: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

Peça ao DeepSeek Harness para executar `drill_script_check` no seu roteiro de simulado:

```text
Run drill_script_check on samples/quickstart/input/DR-001-unsafe.json.
```

## Capacidades principais

- **8 regras configuráveis de roteiro de simulado (`DR-001`–`DR-008`)**: verifica campos de fase/roteiro, comandantes, níveis de resposta definidos pela organização (`DR-003`), recursos para etapas com roteiro (`DR-004`), soma das durações frente à duração total do cabeçalho (`DR-005`), critérios de decisão em checkpoints, unicidade de etapas e metadados do cabeçalho.
- **Pacote de regras orientado a dados**: todas as regras e limiares ficam em `rules/drill-script-check.yaml` e são validados no carregamento para adaptar modelos sem editar TypeScript.
- **Relato transparente de omissões**: verificações não configuradas como `DR-003` (`values` vazio por padrão) aparecem em `skipped[]` em vez de passar silenciosamente.
- **Preservação de cabeçalhos originais**: reconhece aliases em chinês e inglês ignorando maiúsculas e pontuação, citando os nomes originais das colunas nos achados.

## Como funciona

![Diagrama de fluxo de trabalho dsh-drill-script-check](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Analisa o cabeçalho e as linhas de etapa do roteiro JSON ou YAML a partir de `file` ou `material` inline.
2. Normaliza 11 campos canônicos (3 do cabeçalho e 8 das etapas) preservando os rótulos originais das colunas.
3. Avalia `DR-001`–`DR-008`, somando `durationMin` frente a `totalDurationMin` (`DR-005`), enviando achados para `issues[]` e verificações não executáveis para `skipped[]`.
4. Retorna relatório estruturado em `markdown`, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Nome da ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `drill_script_check` | `R0` (somente leitura) | Lê um roteiro local JSON/YAML de simulado de emergência e retorna achados por linha e contagens resumidas |

Para parâmetros completos da ferramenta, mapeamento de campos e opções de regras, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listados em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de permissão de IDs de regras a executar; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros de regras (`values`, `tolerance`, `conditionField`, `fields`) e exemplos de sobrescrita.

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas o arquivo ou texto inline fornecido; nunca grava em disco, acessa a rede ou chama modelos externos.
- **Apenas relato de discrepâncias**: não avalia se as ações de emergência são operacionalmente adequadas, se os recursos são suficientes ou se os níveis de resposta estão corretos.
- **Níveis de resposta definidos pela organização**: `DR-003` vem com `values` vazio e relata `skipped` até que você configure a taxonomia de níveis da sua organização.
- **Requisito condicional de recursos**: `DR-004` exige a coluna `resource` apenas nas linhas onde `script` está preenchido.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)

## Extensões e uso avançado

- **Configurar níveis de resposta**: copie `rules/drill-script-check.yaml`, preencha `values` em `DR-003` (ex.: `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`) e aponte `rulesFile` para seu arquivo personalizado.
- **Saída JSON para automação**: execute `node samples/quickstart/run.mjs --json` para emitir resumos legíveis por máquina em pipelines de CI.
- **Desinstalar**: execute `dsh plugin --profile <name> remove dsh-drill-script-check` ou remova a entrada do patch do perfil.

## Perguntas frequentes

**1. Por que `DR-003` aparece em `skipped` mesmo quando meu roteiro preenche níveis de resposta?**  
`DR-003` vem com `values` vazio para não supor a taxonomia da sua organização; configure `values` no pacote de regras para habilitá-lo.

**2. Uma fase do simulado pode abranger várias linhas de ação?**  
Sim — atribua a cada linha um `stepNo` único para que `DR-007` não sinalize números de etapa duplicados.

**3. Por que `DR-005` sinalizou uma divergência de duração?**  
`DR-005` soma todos os valores `durationMin` das linhas e compara com `totalDurationMin` no cabeçalho (tolerância padrão `0.01`). Verifique etapas ausentes ou um total desatualizado.

## Ecossistema e interoperabilidade

Este plugin pertence à família PerryLink DSH e registra apenas a ferramenta `drill_script_check`, sem ocupar chaves de serviço, slots ou rotas compartilhadas. Combine-o com `dsh-emergency-plan`, `dsh-hidden-risk-map` e `dsh-safety-brief-check`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob a Licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
