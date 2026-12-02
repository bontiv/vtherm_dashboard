# Spec Delta

## MODIFIED Requirements

### Requirement: Widget Énergie du thermostat
Le widget `core_power.widget.energy` SHALL montrer la puissance moyenne du cycle (capteur `mean_power_cycle`) sur une courbe de 24 heures et l'énergie consommée (capteur `energy`) en compteur avec l'unité du capteur. La courbe SHALL être tracée en paliers : chaque valeur tient jusqu'à l'échantillon suivant, et la dernière jusqu'à la fin de la fenêtre. Il SHALL être masqué quand ni l'un ni l'autre capteur n'existe.

#### Scenario: Valeurs affichées
- **WHEN** la puissance moyenne du cycle est 420 W et l'énergie 12,4 kWh
- **THEN** le widget affiche « 420 W », « 12,4 kWh » et la courbe des 24 dernières heures

#### Scenario: Courbe en paliers
- **WHEN** la puissance moyenne du cycle passe de 300 W à 420 W entre deux cycles
- **THEN** la courbe reste à 300 W jusqu'à l'instant du nouvel échantillon, monte à la verticale jusqu'à 420 W, puis reste à 420 W jusqu'à la fin de la fenêtre, sans rampe entre les deux valeurs

#### Scenario: Curseur sur un palier
- **WHEN** le curseur est placé entre deux échantillons de la courbe
- **THEN** il lit la valeur de l'échantillon précédent, celle que montre le palier

#### Scenario: Température extérieure inchangée
- **WHEN** le widget Température extérieure est affiché
- **THEN** sa courbe reste tracée en ligne entre les échantillons

#### Scenario: Puissance de l'appareil non renseignée
- **WHEN** aucun capteur d'énergie ni de puissance moyenne n'existe
- **THEN** le widget est masqué

#### Scenario: Compteur indisponible
- **WHEN** le capteur d'énergie est `unavailable`
- **THEN** le compteur affiche « — » et la courbe reste affichée

### Requirement: Widget Puissance demandée à la chaudière
Le widget `core_central_boiler.widget.boiler_power` SHALL montrer la puissance totale demandée (capteur `total_power_active_boiler`) sur une jauge dont le repère est le seuil de puissance, et sa courbe sur 24 heures. La courbe SHALL être tracée en paliers : chaque valeur tient jusqu'à l'échantillon suivant, et la dernière jusqu'à la fin de la fenêtre. Il SHALL être masqué quand ce capteur n'existe pas.

#### Scenario: Valeur et seuil
- **WHEN** la puissance demandée est 1 800 W et le seuil 1 000 W
- **THEN** la jauge affiche « 1 800 W » avec le repère « 1 000 W »

#### Scenario: Courbe en paliers
- **WHEN** la puissance demandée passe de 500 W à 1 800 W parce qu'un thermostat de plus demande la chaudière
- **THEN** la courbe reste à 500 W jusqu'à l'instant du nouvel échantillon, monte à la verticale jusqu'à 1 800 W, puis reste à 1 800 W jusqu'à la fin de la fenêtre, et le seuil reste une règle horizontale

#### Scenario: Seuil de puissance inutilisé
- **WHEN** le capteur de puissance n'existe pas
- **THEN** le widget est masqué

#### Scenario: Unité kW
- **WHEN** le capteur est en kW
- **THEN** la valeur, le repère et la courbe sont en kW
