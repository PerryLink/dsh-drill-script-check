# dsh-drill-script-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,115** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-drill-script-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-drill-script-check` es un plugin verificador local y de solo lectura para DeepSeek Harness (DSH) dirigido a responsables de seguridad y coordinadores de simulacros de emergencia. Lee un guion de simulacro en JSON o YAML (encabezado más una fila por paso) y evalúa 8 reglas configurables (`DR-001` a `DR-008`) que cubren integridad de fases/guion, comandantes designados, listas permitidas de niveles de respuesta, recursos requeridos, suma de duraciones, criterios de verificación, unicidad de números de paso y declaraciones del encabezado.

![Captura de tarjeta de herramienta dsh-drill-script-check](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

O instalar desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-drill-script-check
```

### 2. Ejecutar la comprobación rápida sin conexión

Ejecuta el ejemplo incluido (`samples/quickstart/input/DR-001-unsafe.json`) sin conexión:

```bash
node samples/quickstart/run.mjs
```

Salida resumida esperada: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pide a DeepSeek Harness que ejecute `drill_script_check` en tu guion de simulacro:

```text
Run drill_script_check on samples/quickstart/input/DR-001-unsafe.json.
```

## Capacidades principales

- **8 reglas configurables de guiones de simulacro (`DR-001`–`DR-008`)**: comprueba campos de fase/guion, comandantes, niveles de respuesta definidos por la organización (`DR-003`), recursos para pasos con guion (`DR-004`), suma de duraciones frente a la duración total del encabezado (`DR-005`), criterios de decisión en puntos de control, unicidad de pasos y metadatos del encabezado.
- **Paquete de reglas basado en datos**: todas las reglas y umbrales viven en `rules/drill-script-check.yaml` y se validan al cargar para adaptar plantillas sin editar TypeScript.
- **Reporte transparente de omisiones**: comprobaciones sin configurar como `DR-003` (`values` vacío por defecto) se reportan en `skipped[]` en lugar de pasar en silencio.
- **Preservación de encabezados originales**: empareja alias en chino e inglés sin distinguir mayúsculas ni puntuación, citando los nombres de columna originales del guion en los hallazgos.

## Cómo funciona

![Diagrama de flujo de trabajo dsh-drill-script-check](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Analiza el encabezado y las filas de pasos del guion JSON o YAML desde `file` o `material` en línea.
2. Normaliza 11 campos canónicos (3 de encabezado y 8 de pasos) conservando las etiquetas originales.
3. Evalúa `DR-001`–`DR-008`, incluida la suma de `durationMin` frente a `totalDurationMin` (`DR-005`), enviando coincidencias a `issues[]` y comprobaciones no ejecutables a `skipped[]`.
4. Devuelve un informe estructurado `markdown`, `reportJson` y conteos `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Nombre de herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `drill_script_check` | `R0` (solo lectura) | Lee un guion local JSON/YAML de simulacro de emergencia y devuelve hallazgos por fila y conteos resumidos |

Para parámetros completos de la herramienta, mapeo de campos y opciones de reglas, consulta [docs/configuration.md](docs/configuration.md).

## Configuración

A continuación se resumen las opciones principales de configuración del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (listados en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros de reglas (`values`, `tolerance`, `conditionField`, `fields`) y ejemplos de sobrescritura.

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: lee únicamente el archivo o texto en línea proporcionado; nunca escribe en disco, accede a la red ni llama modelos externos.
- **Solo informe de discrepancias**: no juzga si las acciones de emergencia son operativamente adecuadas, si los recursos bastan o si los niveles de respuesta son correctos.
- **Niveles de respuesta definidos por la organización**: `DR-003` se distribuye con `values` vacío y reporta `skipped` hasta que configures la taxonomía de niveles de tu organización.
- **Requisito condicional de recursos**: `DR-004` exige la columna `resource` solo en filas donde `script` está relleno.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)

## Extensiones y uso avanzado

- **Configurar niveles de respuesta**: copia `rules/drill-script-check.yaml`, completa `values` en `DR-003` (p. ej., `[Ⅰ级, Ⅱ级, Ⅲ级, Ⅳ级]`) y apunta `rulesFile` a tu archivo personalizado.
- **Salida JSON para automatización**: ejecuta `node samples/quickstart/run.mjs --json` para emitir resúmenes legibles por máquina en pipelines CI.
- **Desinstalar**: ejecuta `dsh plugin --profile <name> remove dsh-drill-script-check` o elimina la entrada de tu parche de perfil.

## Preguntas frecuentes

**1. ¿Por qué `DR-003` aparece en `skipped` aunque mi guion indique niveles de respuesta?**  
`DR-003` viene con `values` vacío para no adivinar la escala de clasificación de tu organización; configura `values` en el paquete de reglas para activarlo.

**2. ¿Puede una fase de simulacro abarcar varias filas de acción?**  
Sí; asigna a cada fila su propio `stepNo` único para que `DR-007` no marque números de paso duplicados.

**3. ¿Por qué `DR-005` marcó una discrepancia de duración?**  
`DR-005` suma todos los valores `durationMin` de las filas y compara el total con `totalDurationMin` del encabezado (tolerancia por defecto `0.01`). Revisa pasos faltantes o un total desactualizado.

## Ecosistema e interoperabilidad

Este plugin pertenece a la familia PerryLink DSH y solo registra la herramienta `drill_script_check` sin ocupar claves de servicio, slots ni rutas compartidas. Combínalo con `dsh-emergency-plan`, `dsh-hidden-risk-map` y `dsh-safety-brief-check`. Consulta el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Licenciado bajo la Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
