# Spec Delta

## ADDED Requirements

### Requirement: Presets hors du verrou de version
Le verrou de version SHALL porter sur la configuration décrite par le schéma embarqué et SHALL NOT s'étendre aux températures de preset. Une température de preset n'a pas de version de configuration : le dashboard SHALL ne lui appliquer aucune vérification de version propre, et SHALL laisser son écriture au chemin d'enregistrement, qui peut la refuser pour ses propres raisons.

#### Scenario: Écriture d'une température de preset
- **WHEN** une température de preset est enregistrée par la commande d'enregistrement
- **THEN** aucune vérification de version n'est faite sur la température elle-même, seule la décision prise par l'enregistrement de la configuration s'applique

#### Scenario: Configuration en lecture seule
- **WHEN** la configuration d'un thermostat est en lecture seule
- **THEN** aucune température de preset n'est appliquée, parce que l'enregistrement de la configuration a refusé, et non parce que la température aurait sa propre règle de version

#### Scenario: Absence de version à comparer
- **WHEN** l'administrateur modifie une température de preset alors que la version de configuration de l'entrée change de version mineure
- **THEN** la température reste modifiable : une version mineure de configuration ne concerne que le schéma, pas les entités `number` des presets
