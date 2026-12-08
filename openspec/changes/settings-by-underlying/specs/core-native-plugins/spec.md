# Spec Delta

## MODIFIED Requirements

### Requirement: Onglet type d'un thermostat sur vanne
Pour un thermostat `over_valve`, l'onglet "type" SHALL proposer les entités de vanne (nombres, obligatoires), la fonction proportionnelle, le mode climatisation, le seuil, la période de régulation, le seuil d'ouverture (0 à 100) et la fermeture maximale (0 à 100), communs à toutes les vannes, puis une carte par vanne avec son ouverture minimale et son ouverture maximale (entiers en %), comme le décrit la spec `ha-native-controls`.

#### Scenario: Ouvertures hors limites
- **WHEN** une ouverture maximale dépasse la valeur maximale de la vanne ou n'est pas supérieure à l'ouverture minimale
- **THEN** l'erreur correspondante est affichée sur le champ

#### Scenario: Trop de valeurs
- **WHEN** la liste des ouvertures contient plus de valeurs que de vannes
- **THEN** l'erreur "nombre de valeurs incorrect" est affichée

#### Scenario: Une carte par vanne
- **WHEN** l'onglet type d'un thermostat sur vanne avec deux vannes est affiché
- **THEN** le seuil d'ouverture et la fermeture maximale sont affichés une seule fois, et les ouvertures minimale et maximale sont dans deux cartes, une par vanne

### Requirement: Plugin `core_valve_regulation`
Le plugin `core_valve_regulation` SHALL fournir l'onglet de régulation par vanne d'un thermostat `over_climate` en régulation "vanne" : la fonction proportionnelle, le seuil de régulation (en %), le seuil d'ouverture et la fermeture maximale, communs à toutes les vannes, puis une carte par entité sous-jacente avec son entité d'ouverture (obligatoire), son entité de fermeture (facultative), son ouverture minimale et son ouverture maximale, comme le décrit la spec `ha-native-controls`.

#### Scenario: Cardinalité
- **WHEN** le nombre d'entités d'ouverture diffère du nombre d'entités sous-jacentes
- **THEN** l'erreur "nombre d'entités incorrect" est affichée

#### Scenario: Entités de fermeture
- **WHEN** des entités de fermeture sont renseignées en nombre différent des entités sous-jacentes
- **THEN** la même erreur est affichée

#### Scenario: Une carte par sous-jacent
- **WHEN** l'onglet de régulation par vanne d'un thermostat avec deux climates sous-jacents est affiché
- **THEN** il montre deux cartes, chacune avec le nom de son climate, et l'administrateur choisit l'entité d'ouverture de chaque climate dans sa carte, sans se soucier d'un ordre

#### Scenario: Aucun sous-jacent
- **WHEN** le thermostat n'a encore aucune entité sous-jacente
- **THEN** l'onglet indique qu'il faut d'abord choisir les sous-jacents, à la place des cartes

#### Scenario: Seuil de régulation dans les réglages communs
- **WHEN** l'administrateur change le seuil de régulation dans l'onglet de régulation par vanne
- **THEN** l'onglet des sous-jacents montre la même valeur, le brouillon n'a qu'une valeur, et l'enregistrement l'envoie à l'étape des sous-jacents de Versatile Thermostat, qui la porte

#### Scenario: Seuil de régulation refusé
- **WHEN** Versatile Thermostat refuse le seuil de régulation à l'enregistrement
- **THEN** l'erreur est affichée sur ce champ dans l'onglet de régulation par vanne comme dans l'onglet des sous-jacents

#### Scenario: Unité du seuil de régulation
- **WHEN** le thermostat sur climate est en régulation par vanne
- **THEN** le seuil de régulation est saisi en %, dans l'onglet de régulation par vanne comme dans l'onglet des sous-jacents

### Requirement: Plugin `core_sync_temp`
Le plugin `core_sync_temp` SHALL fournir l'onglet de synchronisation de la température interne de l'équipement, affiché quand l'option est active : la synchronisation par calibration (défaut oui), commune à tous les équipements, puis une carte par entité sous-jacente avec son entité de synchronisation (obligatoire), comme le décrit la spec `ha-native-controls`.

#### Scenario: Cardinalité
- **WHEN** le nombre d'entités de synchronisation diffère du nombre d'entités sous-jacentes
- **THEN** l'erreur "nombre d'entités incorrect" est affichée

#### Scenario: Une carte par sous-jacent
- **WHEN** l'onglet de synchronisation d'un thermostat avec deux climates sous-jacents est affiché
- **THEN** il montre deux cartes, chacune avec le nom de son climate, et l'administrateur choisit l'entité de synchronisation de chaque climate dans sa carte, sans se soucier d'un ordre
