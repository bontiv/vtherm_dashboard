## MODIFIED Requirements

### Requirement: Validation HACS
Le workflow SHALL exécuter la HACS Action pour la catégorie `integration`, sans exclure aucun de ses contrôles (le contrôle des marques inclus), et échouer si elle signale une erreur.

#### Scenario: Dépôt non conforme à HACS
- **WHEN** `hacs.json` est invalide ou la structure du dépôt ne respecte pas les règles de HACS
- **THEN** le job `hacs` échoue et le workflow échoue

#### Scenario: Dépôt conforme
- **WHEN** le dépôt respecte les règles de HACS
- **THEN** le job `hacs` réussit

#### Scenario: Contrôle dépendant des réglages GitHub
- **WHEN** la HACS Action échoue sur un contrôle qui dépend des réglages du dépôt (description, topics, issues activées)
- **THEN** le message indique le contrôle en cause, et le réglage est corrigé sur GitHub sans exclure le contrôle

#### Scenario: Aucune exclusion
- **WHEN** on lit l'étape de la HACS Action dans `.github/workflows/ci.yml`
- **THEN** elle n'a pas d'entrée `ignore:`

## REMOVED Requirements

### Requirement: Marque fournie par l'intégration
**Reason**: Le contrôle des marques de la HACS Action réussit pour cette intégration (`<Validation brands> completed`), son exclusion était inutile.
**Migration**: Aucune. Le contrôle s'exécute comme les autres, et l'icône reste dans `custom_components/vtherm_dashboard/brand/`.
