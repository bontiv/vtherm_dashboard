# Spec Delta

## MODIFIED Requirements

### Requirement: Tuiles des thermostats
La liste de l'onglet Thermostats SHALL présenter chaque thermostat par une tuile qui montre son nom, l'icône de son type, la température de la pièce et la consigne, l'action en cours (chauffe, refroidissement, repos, arrêt) et le preset actif, lus en direct dans l'état de son entité climate. Dans la liste par étage, la tuile SHALL aussi montrer le nom de la pièce du thermostat. Une tuile « Nouveau thermostat » SHALL ouvrir la page de création. Les tuiles SHALL passer à la ligne selon la largeur disponible.

#### Scenario: Tuiles par pièce
- **WHEN** la liste est regroupée par pièce
- **THEN** chaque groupe de pièce présente ses thermostats en tuiles, et le choix « Par nom » présente toutes les tuiles triées par nom

#### Scenario: Tuiles par étage
- **WHEN** la liste est regroupée par étage
- **THEN** chaque groupe d'étage présente ses thermostats en tuiles, et chaque tuile indique le nom de sa pièce, en direct quand la pièce est renommée

#### Scenario: Nouveau thermostat
- **WHEN** l'administrateur choisit la tuile « Nouveau thermostat », en fin de liste
- **THEN** la page de création d'un thermostat s'ouvre

#### Scenario: État en direct
- **WHEN** la température de la pièce d'un thermostat change dans Home Assistant
- **THEN** sa tuile affiche la nouvelle température sans rechargement

#### Scenario: Thermostat qui chauffe
- **WHEN** l'action de l'entité climate d'un thermostat est « chauffe »
- **THEN** sa tuile l'indique par un texte et une pastille de la couleur de chauffe du thème

#### Scenario: Entité indisponible
- **WHEN** l'entité climate d'un thermostat est indisponible ou introuvable
- **THEN** la tuile affiche le nom, le type et la mention « indisponible », et reste cliquable

#### Scenario: Téléphone
- **WHEN** la liste est affichée sur un écran de 360 px de large
- **THEN** les tuiles occupent la largeur de l'écran, une par ligne, sans débordement horizontal
