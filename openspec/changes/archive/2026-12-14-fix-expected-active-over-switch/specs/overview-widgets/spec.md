# Spec Delta

## MODIFIED Requirements

### Requirement: Widget Équipements
Le widget `core.widget.devices` SHALL montrer par une icône et le nom de l'entité l'état de chaque équipement sous-jacent, si l'équipement est actif ou devrait l'être (`is_device_active`, `should_device_be_active`, `nb_device_actives`) et le mode de ventilation (`fan_mode`) quand il existe. Il SHALL être masqué quand le thermostat n'a aucun équipement sous-jacent publié. Il SHALL NOT montrer l'alerte « attendu actif, éteint » pour un thermostat `over_switch` : pour un interrupteur, `should_device_be_active` dit que le cycle en cours a une part ON, pas que l'interrupteur devrait être allumé maintenant, et Versatile Thermostat ne publie pas si la part ON est en cours.

#### Scenario: Deux équipements
- **WHEN** un thermostat a deux interrupteurs, l'un allumé et l'autre éteint
- **THEN** le widget affiche deux icônes avec leur nom et leur état

#### Scenario: Équipement attendu actif mais éteint
- **WHEN** un thermostat `over_climate` ou `over_valve` a `should_device_be_active` vrai et `is_device_active` faux
- **THEN** le widget affiche une alerte « attendu actif, éteint »

#### Scenario: Interrupteur éteint pendant la part OFF du cycle
- **WHEN** un thermostat `over_switch` a `should_device_be_active` vrai et `is_device_active` faux
- **THEN** le widget n'affiche pas l'alerte « attendu actif, éteint » et affiche « aucun équipement actif »

#### Scenario: Équipement indisponible
- **WHEN** l'état d'un équipement sous-jacent est `unavailable`
- **THEN** son icône affiche « indisponible » et les autres équipements restent affichés

#### Scenario: Ventilation
- **WHEN** le thermostat `over_climate` a un `fan_mode` égal à `auto`
- **THEN** le widget affiche l'icône de ventilation et « Auto »
