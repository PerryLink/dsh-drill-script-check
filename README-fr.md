# dsh-drill-script-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

## Présentation

`dsh-drill-script-check` est un plugin DeepSeek Harness (DSH) hors ligne et en lecture seule pour les responsables sécurité et coordinateurs d'exercices d'urgence. Il lit un scénario d'exercice JSON ou YAML (en-tête + une ligne par étape) et évalue 8 règles configurables (`DR-001`–`DR-008`) couvrant la complétude phase/scénario, les commandants désignés, les niveaux de réponse autorisés, les ressources requises, la somme des durées, les critères de contrôle, l'unicité des numéros d'étape et les métadonnées d'en-tête.

![Carte d'outil dsh-drill-script-check](docs/assets/dsh-drill-script-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-drill-script-check
```

### 2. Lancer la vérification rapide hors ligne

Exécutez l'exemple inclus (`samples/quickstart/input/DR-001-unsafe.json`) :

```bash
node samples/quickstart/run.mjs
```

Résumé attendu : `drill_script_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Capture d'exécution rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

Dans le chat DeepSeek Harness, saisissez :

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## Fonctionnalités clés

- **8 règles configurables de scénario d'exercice (`DR-001`–`DR-008`)** : Vérifie les champs phase/scénario, les commandants, les niveaux de réponse propres à l'organisation (`DR-003`), les ressources des étapes scénarisées (`DR-004`), la somme des durées par rapport au total d'en-tête (`DR-005`), les critères de décision, l'unicité des numéros d'étape et l'en-tête.
- **Pack de règles piloté par les données** : Toutes les règles et tolérances résident dans `rules/drill-script-check.yaml` et sont validées au chargement sans toucher au TypeScript.
- **Signalement transparent `skipped`** : Les règles non configurées telles que `DR-003` (`values` vide par défaut) sont consignées dans `skipped[]` au lieu de passer silencieusement.
- **Conservation des en-têtes d'origine** : Reconnaît les alias chinois et anglais sans tenir compte de la casse ni de la ponctuation et cite les noms de colonnes d'origine dans le rapport.

## Fonctionnement

![Diagramme de flux dsh-drill-script-check](docs/assets/dsh-drill-script-check-flow-v5-light.svg)

1. Analyse en lecture seule l'en-tête et les lignes d'étapes JSON/YAML depuis `file` ou `material`.
2. Normalise 11 champs canoniques (3 d'en-tête et 8 d'étape) tout en conservant les libellés d'origine.
3. Évalue `DR-001`–`DR-008`, y compris la somme des `durationMin` face à `totalDurationMin` (`DR-005`), et sépare `issues[]` et `skipped[]`.
4. Renvoie un rapport `markdown`, `reportJson` et les compteurs `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle |
| --- | --- | --- |
| `drill_script_check` | `R0` (lecture seule) | Lit un scénario d'exercice JSON/YAML local et renvoie les écarts ligne par ligne et les totaux |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres, correspondances de champs et options des 8 règles.

## Configuration

Aperçu des principales options de configuration :

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/drill-script-check.yaml` | Chemin du pack de règles YAML relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs de règles désactivées (listées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des IDs de règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note facultative ajoutée à chaque motif `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Consultez [docs/configuration.md](docs/configuration.md) pour les paramètres par règle (`values`, `tolerance`, `fields`).

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule et hors ligne** : Lit uniquement le fichier ou texte fourni ; n'écrit jamais sur disque, n'accède pas au réseau et n'appelle aucun modèle externe.
- **Signalement d'écarts uniquement** : Ne juge pas la pertinence opérationnelle des actions, la suffisance des ressources ni la justesse du niveau de réponse.
- **Niveaux de réponse par organisation** : `DR-003` est livré avec `values` vide et renvoie `skipped` tant que votre grille de niveaux n'est pas configurée.
- **Ressources conditionnelles** : `DR-004` exige la colonne `resource` uniquement lorsque `script` est renseigné.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (compatible avec le mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)

## Extensions et utilisation avancée

- **Configurer vos niveaux de réponse** : Copiez `rules/drill-script-check.yaml`, renseignez `values` dans `DR-003` et pointez `rulesFile` vers ce fichier.
- **Sortie JSON pour CI** : Exécutez `node samples/quickstart/run.mjs --json` pour obtenir un résumé exploitable par script.
- **Désinstallation** : Exécutez `dsh plugin --profile <name> remove dsh-drill-script-check`.

## FAQ

**1. Pourquoi `DR-003` reste-t-il dans `skipped` alors que j'ai saisi un niveau de réponse ?**
`DR-003` est livré avec `values` vide afin de ne pas deviner la classification de votre organisation ; renseignez `values` pour l'activer.

**2. Une phase peut-elle comporter plusieurs lignes d'action ?**
Oui ; attribuez à chaque ligne un `stepNo` distinct afin que `DR-007` ne signale pas de doublon.

**3. Pourquoi `DR-005` signale-t-il un écart sur la durée totale ?**
`DR-005` additionne tous les `durationMin` des lignes et compare le total à `totalDurationMin` d'en-tête (tolérance par défaut `0.01`).

## Écosystème et interopérabilité

Appartient à la famille de plugins DSH PerryLink et n'enregistre que `drill_script_check`, sans occuper de clés partagées. À associer avec `dsh-emergency-plan`, `dsh-hidden-risk-map` et `dsh-safety-brief-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`.

Publié sous licence [Apache-2.0](LICENSE).
