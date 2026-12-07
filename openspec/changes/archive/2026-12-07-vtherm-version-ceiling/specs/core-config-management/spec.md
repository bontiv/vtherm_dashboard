# Spec Delta

## ADDED Requirements

### Requirement: Alignement de la version minimale de vtherm_api
Le dashboard SHALL déclarer une version minimale de `vtherm_api` identique à celle que son `manifest.json` exige, et une divergence SHALL faire échouer la suite de tests avant publication.

#### Scenario: Version minimale alignée
- **WHEN** la version minimale déclarée par le code est égale au requirement `vtherm_api` du manifeste
- **THEN** la vérification faite au chargement porte la même exigence que le paquet installé par Home Assistant et aucun contrôle supplémentaire n'est requis

#### Scenario: Divergence entre le code et le manifeste
- **WHEN** le manifeste exige une version de `vtherm_api` différente de la version minimale déclarée par le code
- **THEN** la suite de tests échoue en nommant les deux valeurs
