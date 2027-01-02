# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## Überblick

`dsh-drill-script-check` ist ein schreibgeschütztes Offline-Prüf-Plugin für DeepSeek Harness (DSH) für Sicherheitsbeauftragte und Notfallübungs-Koordinatoren. Es liest Notfallübungs-Drehbücher im JSON- oder YAML-Format (Kopfdaten + eine Zeile pro Schritt) und prüft 8 konfigurierbare Regeln (`DR-001`–`DR-008`): Vollständigkeit von Phase/Skript, Einsatzleitung, organisationsspezifische Reaktionsstufen, benötigte Ressourcen, Gesamtdauer-Abgleich, Prüfpunkt-Kriterien, eindeutige Schrittnummern und Kopfzeilen-Angaben.

![dsh-drill-script-check Werkzeugkarte](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. Offline-Schnelltest ausführen

Mitgeliefertes Beispiel (`samples/quickstart/input/DR-001-unsafe.json`) offline prüfen:

```bash
node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

Im DeepSeek-Harness-Chat eingeben:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Kernfunktionen

- **8 konfigurierbare Übungsskript-Regeln (`DR-001`–`DR-008`)**: Prüft Phase/Skript-Felder, Einsatzleitung, betriebseigene Reaktionsstufen (`DR-003`), Ressourcen für Skript-Schritte (`DR-004`), Summe der Schrittdauern gegen Kopf-Gesamtdauer (`DR-005`), Prüfpunkt-Kriterien, eindeutige Schrittnummern und Kopfdaten.
- **Datengetriebenes Regelpaket**: Alle Regeln und Toleranzen stehen in `rules/drill-script-check.yaml` und werden beim Laden validiert – anpassbar ohne TypeScript-Änderungen.
- **Transparente `skipped`-Berichte**: Unkonfigurierte Prüfungen wie `DR-003` (standardmäßig leere `values`) werden in `skipped[]` gemeldet, statt still zu bestehen.
- **Beibehaltung der Original-Spaltennamen**: Erkennt chinesische und englische Spalten-Aliase unabhängig von Groß-/Kleinschreibung oder Trennzeichen und nennt im Bericht die Original-Spaltennamen.

## Funktionsweise

![dsh-drill-script-check Ablaufdiagramm](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Liest Kopfdaten und Schrittzeilen aus JSON/YAML (`file` oder Inline-`material`) schreibgeschützt ein.
2. Normalisiert 11 kanonische Felder (3 Kopffelder + 8 Schrittfelder) unter Beibehaltung der ursprünglichen Spaltenbezeichnungen.
3. Prüft `DR-001`–`DR-008`, summiert dabei `durationMin` gegen `totalDurationMin` (`DR-005`), und trennt `issues[]` sowie `skipped[]`.
4. Gibt einen strukturierten `markdown`-Bericht, `reportJson` und `summary`-Zähler zurück.

## Befehle, Werkzeuge & UI

Registriert 1 schreibgeschütztes Werkzeug (`R0`) in DeepSeek Harness:

| Werkzeug | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `drill_script_check` | `R0` (schreibgeschützt) | Liest lokale JSON/YAML-Übungsskripte und liefert zeilenweise Abweichungen samt Zusammenfassung |

Alle Werkzeugparameter, Feldzuordnungen und Regeloptionen finden sich in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen im Überblick:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Pfad zum YAML-Regelpaket relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (werden unter `skipped` gelistet) |
| `onlyRules` | `string[]` | `[]` | Zulässige Regel-IDs; leer führt alle Regeln aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis zu jedem `skipped`-Grund |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitlimit in Millisekunden |

Regel-Parameter (`values`, `tolerance`, `fields`) stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützt & offline**: Liest nur die angegebene Datei oder Inline-Eingabe; schreibt nie auf Datenträger, greift nicht aufs Netzwerk zu und ruft keine externen Modelle auf.
- **Nur Abweichungsbericht**: Bewertet nicht, ob Notfallmaßnahmen fachlich richtig, Ressourcen ausreichend oder Reaktionsstufen angemessen sind.
- **Organisationsspezifische Reaktionsstufen**: `DR-003` wird mit leerer `values`-Liste ausgeliefert und meldet `skipped`, bis Ihre Stufensystematik eingetragen ist.
- **Bedingte Ressourcenpflicht**: `DR-004` verlangt die Spalte `resource` nur in Zeilen mit ausgefülltem `script`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit dem PTC-Standardmodus in `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)

## Erweiterungen & fortgeschrittene Nutzung

- **Reaktionsstufen konfigurieren**: `rules/drill-script-check.yaml` kopieren, `values` unter `DR-003` füllen und per `rulesFile` referenzieren.
- **JSON-Ausgabe für CI**: `node samples/quickstart/run.mjs --json` erzeugt maschinenlesbare Zusammenfassungen.
- **Deinstallieren**: `dsh plugin --profile <name> remove dsh-drill-script-check` ausführen.

## FAQ

**1. Warum steht `DR-003` unter `skipped`, obwohl ich Reaktionsstufen eingetragen habe?**
`DR-003` hat standardmäßig eine leere `values`-Liste, um keine fremde Klassifikation zu unterstellen; konfigurieren Sie `values`, um die Regel zu aktivieren.

**2. Darf eine Übungsphase mehrere Aktionszeilen umfassen?**
Ja – vergeben Sie für jede Zeile eine eindeutige `stepNo`, damit `DR-007` keine doppelten Schrittnummern meldet.

**3. Warum meldet `DR-005` eine Abweichung bei der Gesamtdauer?**
`DR-005` summiert alle Zeilenwerte von `durationMin` und vergleicht sie mit `totalDurationMin` im Kopf (Standardtoleranz `0.01`).

## Ökosystem & Interoperabilität

Teil der PerryLink-DSH-Plugin-Familie; registriert ausschließlich `drill_script_check` ohne geteilte Dienstschlüssel. Kombinierbar mit `dsh-emergency-plan`, `dsh-hidden-risk-map` und `dsh-safety-brief-check`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus.

Lizenziert unter [Apache-2.0](LICENSE).
