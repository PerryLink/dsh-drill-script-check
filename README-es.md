# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## Descripción general

`dsh-drill-script-check` es un complemento sin conexión y de solo lectura de DeepSeek Harness (DSH) para responsables de seguridad y coordinadores de simulacros de emergencia. Lee guiones de simulacro en JSON o YAML (encabezado + una fila por paso) y evalúa 8 reglas configurables (`DR-001`–`DR-008`) que cubren integridad de fase/guion, comandantes designados, niveles de respuesta permitidos, recursos necesarios, suma de duraciones, criterios de verificación, unicidad de número de paso y metadatos del encabezado.

![Tarjeta de herramienta dsh-drill-script-check](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. Ejecutar la verificación rápida sin conexión

Ejecuta el ejemplo incluido (`samples/quickstart/input/DR-001-unsafe.json`):

```bash
node samples/quickstart/run.mjs
```

Resumen esperado: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar en una sesión de DSH

Escribe en el chat de DeepSeek Harness:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Capacidades principales

- **8 reglas configurables de guion de simulacro (`DR-001`–`DR-008`)**: Comprueba campos de fase/guion, comandantes, niveles de respuesta definidos por la organización (`DR-003`), recursos para pasos con acción (`DR-004`), suma de duraciones frente al total del encabezado (`DR-005`), criterios de decisión, números de paso únicos y metadatos del encabezado.
- **Paquete de reglas basado en datos**: Todas las reglas y umbrales residen en `rules/drill-script-check.yaml` y se validan al cargar, permitiendo adaptar plantillas sin editar TypeScript.
- **Reporte transparente de `skipped`**: Las comprobaciones sin configurar como `DR-003` (`values` vacío por defecto) se registran en `skipped[]` en lugar de aprobarse en silencio.
- **Conservación de nombres de columna**: Reconoce alias en chino e inglés sin distinguir mayúsculas ni signos y refiere las columnas originales en los hallazgos.

## Cómo funciona

![Diagrama de flujo de dsh-drill-script-check](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Analiza en modo solo lectura el encabezado y las filas de pasos JSON/YAML desde `file` o `material`.
2. Normaliza 11 campos canónicos (3 del encabezado y 8 por paso) conservando los nombres originales.
3. Evalúa `DR-001`–`DR-008`, sumando `durationMin` frente a `totalDurationMin` (`DR-005`), y separa `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown`, `reportJson` y el resumen `summary`.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `drill_script_check` | `R0` (solo lectura) | Lee un guion de simulacro JSON/YAML local y devuelve hallazgos por fila y resumen |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros completos, mapeo de campos y opciones de las 8 reglas.

## Configuración

Resumen de las opciones principales del complemento:

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas desactivadas (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo de `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo cooperativo en milisegundos |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros por regla (`values`, `tolerance`, `fields`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee el archivo o texto indicado; nunca escribe en disco, accede a la red ni llama a modelos externos.
- **Solo informe de discrepancias**: No evalúa si las acciones de emergencia son operativamente adecuadas, si los recursos bastan o si el nivel de respuesta es correcto.
- **Niveles de respuesta por organización**: `DR-003` viene con `values` vacío y reporta `skipped` hasta configurar la escala de tu organización.
- **Requisito condicional de recursos**: `DR-004` exige la columna `resource` solo en filas donde `script` no está vacío.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado en `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)

## Extensiones y uso avanzado

- **Configurar niveles de respuesta**: Copia `rules/drill-script-check.yaml`, rellena `values` en `DR-003` y apúntalo con `rulesFile`.
- **Salida JSON para automatización**: Ejecuta `node samples/quickstart/run.mjs --json` en flujos CI.
- **Desinstalar**: Ejecuta `dsh plugin --profile <name> remove dsh-drill-script-check`.

## Preguntas frecuentes

**1. ¿Por qué `DR-003` aparece en `skipped` aunque rellené el nivel de respuesta?**
`DR-003` trae `values` vacío para no asumir la clasificación de tu organización; configura `values` para activarlo.

**2. ¿Puede una fase dividirse en varias filas de acción?**
Sí; asigna a cada fila un `stepNo` único para que `DR-007` no marque números de paso duplicados.

**3. ¿Por qué `DR-005` señala una diferencia en la duración total?**
`DR-005` suma todos los `durationMin` de las filas y los compara con `totalDurationMin` del encabezado (tolerancia predeterminada `0.01`).

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y registra únicamente `drill_script_check` sin ocupar claves compartidas. Combina con `dsh-emergency-plan`, `dsh-hidden-risk-map` y `dsh-safety-brief-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

Licenciado bajo [Apache-2.0](LICENSE).
