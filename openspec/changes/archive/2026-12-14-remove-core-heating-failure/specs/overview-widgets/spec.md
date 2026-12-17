# Spec Delta

## MODIFIED Requirements

### Requirement: Place des widgets de fonctions
Les widgets de fonctions SHALL se placer après le widget Preset dans cet ordre, par placements déclaratifs : fenêtre, mouvement, délestage, verrouillage. Un widget masqué SHALL garder sa place.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions sont actives
- **THEN** les cartes de fonctions suivent la carte Preset dans l'ordre : Fenêtre, Mouvement, Délestage, Verrouillage

#### Scenario: Fenêtre masquée
- **WHEN** la détection de fenêtre est éteinte
- **THEN** Mouvement garde sa place relative après Preset

### Requirement: Langues, thème et écran étroit des widgets de fonctions
Chaque widget de fonction SHALL avoir son titre et tous ses libellés en anglais, français et allemand, SHALL utiliser les couleurs du thème clair et sombre, et SHALL rester lisible à 375 px.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les titres et les libellés des quatre widgets sont allemands

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** les icônes d'alerte, les jauges et les barres utilisent les couleurs du thème

#### Scenario: Mobile
- **WHEN** la vue d'un thermostat est affichée à 375 px
- **THEN** les quatre cartes tiennent en une colonne sans texte coupé

### Requirement: Taille des widgets de fonctions
Les quatre widgets de fonctions SHALL occuper une colonne et une rangée de la grille, et SHALL ne déclarer aucune `size`.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px avec les quatre fonctions actives
- **THEN** chaque carte de fonction occupe une seule colonne

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne, dans l'ordre des placements

#### Scenario: Widget d'un seul état
- **WHEN** le widget Verrouillage est affiché à 1 440 px dans une rangée où aucune carte n'est plus haute que 120 px
- **THEN** sa carte mesure 120 px de haut

## REMOVED Requirements

### Requirement: Widget Panne de chauffage
**Reason**: Versatile Thermostat 13 delegates heating failure detection to the external `vtherm_heating_failure_detection` plugin, and the native `core_heating_failure` plugin is removed from the dashboard.
**Migration**: Install `jmcollin78/vtherm_heating_failure_detection` for heating and cooling failure detection. Third-party UI plugins placing relative to `core_heating_failure.widget.failure` must target another anchor such as `core_lock.widget.lock`. `core.widget.summary` continues to surface active heating and cooling failure alerts from `heating_failure_detection_manager`.
