# Spec Delta

## ADDED Requirements

### Requirement: Thermostat list by floor
The list by floor SHALL group the thermostats by floor of Home Assistant, each group having a heading with the icon and the name of the floor. The floors SHALL be ordered from the top floor down. Inside a floor, the thermostats SHALL be ordered by room name, then by name. The thermostats of an area without floor SHALL form a "No floor" group after the floors, and the thermostats without area a last "No area" group.

#### Scenario: Top floor first
- **WHEN** the area "Bedroom" is on the first floor (level 1) and the area "Living room" on the ground floor (level 0)
- **THEN** the group of the first floor comes before the group of the ground floor

#### Scenario: Rooms inside a floor
- **WHEN** the ground floor has the areas "Office" and "Kitchen", with the thermostats "Radiator" in "Office" and "Floor heating" in "Kitchen"
- **THEN** under the heading of the ground floor, "Floor heating" comes before "Radiator", because "Kitchen" comes before "Office"

#### Scenario: Floor without level
- **WHEN** a floor of Home Assistant has no level
- **THEN** its group comes after the floors that have a level, the floors without level being ordered by name

#### Scenario: Area without floor
- **WHEN** a thermostat is in an area that is on no floor, while other areas are on floors
- **THEN** it appears in the "No floor" group, after the floors and before the "No area" group

#### Scenario: Renamed floor
- **WHEN** the administrator renames a floor or changes its icon in Home Assistant while the list by floor is displayed
- **THEN** the heading of the floor shows the new name and icon without reloading the page

#### Scenario: Floor icon
- **WHEN** a floor has no icon of its own in Home Assistant
- **THEN** its heading shows a default floor icon

## MODIFIED Requirements

### Requirement: Liste des thermostats par pièce
La liste par pièce SHALL regrouper les thermostats par pièce, chaque groupe ayant un en-tête avec l'icône et le nom de la pièce, et ses thermostats triés par nom. Les groupes SHALL être ordonnés par étage, de l'étage le plus haut au plus bas, puis par nom de pièce ; quand des étages existent, l'en-tête SHALL indiquer l'étage. Les thermostats sans pièce SHALL former un dernier groupe « Sans pièce ».

#### Scenario: Plusieurs thermostats dans une pièce
- **WHEN** deux thermostats sont dans la pièce « Salon »
- **THEN** ils apparaissent tous deux sous l'en-tête « Salon », triés par nom

#### Scenario: Étages
- **WHEN** la pièce « Chambre » est au premier étage et « Salon » au rez-de-chaussée
- **THEN** le groupe « Chambre » précède le groupe « Salon », et chaque en-tête indique son étage

#### Scenario: Sans pièce
- **WHEN** un thermostat n'a de pièce ni par son appareil ni par son entité
- **THEN** il apparaît dans le groupe « Sans pièce », en dernier, sans lien pour lui attribuer une pièce

#### Scenario: Aucune pièce dans la maison
- **WHEN** aucun thermostat n'a de pièce
- **THEN** la liste est affichée sans en-tête de groupe, triée par nom, et sans le choix de l'ordre

### Requirement: Choix du regroupement
Quand au moins un thermostat a une pièce, la liste des thermostats SHALL proposer un choix entre « Par étage », « Par pièce » et « Par nom ». « Par étage » SHALL n'être proposé que si au moins une pièce des thermostats est sur un étage. Le regroupement par défaut SHALL être « Par étage », ou « Par pièce » quand « Par étage » n'est pas proposé. Le choix SHALL être mémorisé dans le navigateur de l'utilisateur et la liste SHALL fonctionner avec le regroupement par défaut quand la mémorisation est impossible.

#### Scenario: Première ouverture
- **WHEN** l'administrateur ouvre l'onglet Thermostats sans avoir jamais choisi d'ordre, et que des pièces sont sur des étages
- **THEN** la liste est regroupée par étage et le choix « Par étage » est sélectionné

#### Scenario: Liste par nom
- **WHEN** l'administrateur choisit « Par nom »
- **THEN** la liste affiche tous les thermostats triés par nom, sans en-tête de pièce

#### Scenario: Retour sur la page
- **WHEN** l'administrateur revient sur l'onglet Thermostats après avoir choisi « Par nom »
- **THEN** la liste est toujours triée par nom

#### Scenario: Choix « Par pièce » conservé
- **WHEN** l'administrateur avait choisi « Par pièce » avant l'ajout du choix « Par étage »
- **THEN** la liste est toujours regroupée par pièce

#### Scenario: Maison sans étage
- **WHEN** des thermostats ont une pièce mais qu'aucune de ces pièces n'est sur un étage
- **THEN** le choix ne propose que « Par pièce » et « Par nom », et la liste est regroupée par pièce, même si « Par étage » avait été mémorisé

#### Scenario: Navigation privée
- **WHEN** le navigateur refuse l'accès au stockage local
- **THEN** la liste est regroupée par étage, ou par pièce quand la maison n'a pas d'étage, et le choix fonctionne pour la durée de la page

### Requirement: Pièce dans le sélecteur de thermostat
Le sélecteur de thermostat du menu de gauche SHALL ordonner les thermostats comme la liste regroupée par pièce et SHALL afficher chaque thermostat sous la forme « pièce · nom », ou par son seul nom quand il n'a pas de pièce.

#### Scenario: Sélecteur
- **WHEN** l'administrateur ouvre le sélecteur de thermostat
- **THEN** les thermostats du premier étage précèdent ceux du rez-de-chaussée, et chacun est libellé avec sa pièce
