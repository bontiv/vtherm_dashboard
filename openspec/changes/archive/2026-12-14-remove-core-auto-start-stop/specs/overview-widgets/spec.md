# Spec Delta

## MODIFIED Requirements

### Requirement: Place des widgets de fonctions
Les widgets de fonctions SHALL se placer après le widget Preset dans cet ordre, par placements déclaratifs : fenêtre, mouvement, délestage, verrouillage, panne de chauffage. Un widget masqué SHALL garder sa place.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions sont actives
- **THEN** les cartes de fonctions suivent la carte Preset dans l'ordre : Fenêtre, Mouvement, Délestage, Verrouillage, Panne de chauffage

#### Scenario: Fenêtre masquée
- **WHEN** la détection de fenêtre est éteinte
- **THEN** Mouvement garde sa place relative après Preset

### Requirement: Langues, thème et écran étroit des widgets de fonctions
Chaque widget de fonction SHALL avoir son titre et tous ses libellés en anglais, français et allemand, SHALL utiliser les couleurs du thème clair et sombre, et SHALL rester lisible à 375 px.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les titres et les libellés des cinq widgets sont allemands

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** les icônes d'alerte, les jauges et les barres utilisent les couleurs du thème

#### Scenario: Mobile
- **WHEN** la vue d'un thermostat est affichée à 375 px
- **THEN** les cinq cartes tiennent en une colonne sans texte coupé

### Requirement: Taille des widgets de fonctions
Les cinq widgets de fonctions SHALL occuper une colonne et une rangée de la grille, et SHALL ne déclarer aucune `size`.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px avec les cinq fonctions actives
- **THEN** chaque carte de fonction occupe une seule colonne

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne, dans l'ordre des placements

#### Scenario: Widget d'un seul état
- **WHEN** le widget Verrouillage est affiché à 1 440 px dans une rangée où aucune carte n'est plus haute que 120 px
- **THEN** sa carte mesure 120 px de haut

## REMOVED Requirements

### Requirement: Widget Arrêt et démarrage automatiques
**Reason**: Versatile Thermostat 13.0.0 removes core auto-start/stop, and the `vtherm_auto_start_stop` plugin ships its own overview widget (`vtherm_auto_start_stop.widget.auto_start_stop`).
**Migration**: Install `jmcollin78/vtherm_auto_start_stop` to display the auto-start/stop overview widget. Third-party UI plugins placing relative to `core_auto_start_stop.widget.auto_start_stop` must target another anchor such as `core_power.widget.overpowering` or `core_lock.widget.lock`. The HVAC reason texts (`hvac_off_auto_start_stop`, `hvac_fan_only_auto_start_stop`, `hvac_dry_auto_start_stop`) remain supported by `core.widget.mode` and `core.widget.alerts`.
