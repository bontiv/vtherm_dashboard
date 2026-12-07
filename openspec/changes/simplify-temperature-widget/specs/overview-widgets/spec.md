# Spec Delta

## MODIFIED Requirements

### Requirement: Composants de présentation
Le dashboard SHALL fournir aux widgets natifs une jauge (valeur, bornes, repère facultatif, unité), une barre simple, une barre segmentée, une icône d'état (icône, libellé, infobulle), une ligne de valeur (libellé, valeur, unité) et l'âge relatif. Chacun SHALL utiliser le composant de Home Assistant correspondant quand il est défini, et un dessin de repli sinon, sauf la jauge, qui SHALL toujours utiliser son propre dessin pour garder le même aspect quoi que Home Assistant ait chargé. Chaque composant SHALL exposer un nom accessible et une valeur textuelle. Une jauge SHALL écrire sa valeur une seule fois et SHALL marquer son repère par une flèche posée sur l'arc.

#### Scenario: Jauge avec repère
- **WHEN** une jauge reçoit la valeur 19,5, les bornes 7 et 35 et le repère 21
- **THEN** la jauge indique la position de 19,5 et marque 21 par une flèche, et son nom accessible dit « 19,5 sur une plage de 7 à 35, consigne 21 »

#### Scenario: Valeur écrite une fois
- **WHEN** une jauge reçoit la valeur 19,5 en °C avec le repère 21
- **THEN** « 19,5 °C » est écrit une seule fois, sous l'arc, suivi de la ligne « consigne 21 °C »

#### Scenario: Repère en flèche
- **WHEN** une jauge reçoit le repère 21 sur les bornes 7 et 35
- **THEN** une flèche pleine, du côté intérieur de l'arc, pointe vers l'extérieur à mi-course de l'arc, et aucun trait ne traverse l'arc

#### Scenario: Barre segmentée
- **WHEN** une barre segmentée reçoit 186 s « actif » et 114 s « arrêt »
- **THEN** deux segments proportionnels sont dessinés avec leur libellé et leur valeur en texte

#### Scenario: Composant de Home Assistant absent
- **WHEN** `ha-gauge` est défini ou ne l'est pas
- **THEN** la jauge est dessinée par son propre arc, avec le même dessin et le même nom accessible dans les deux cas

### Requirement: Widget Température
Le widget `core.widget.temperature` SHALL montrer sur une jauge (bornes `min_temp` et `max_temp`) la température courante de l'entité `climate` et la consigne en repère, puis la température extérieure du thermostat, avec l'unité de Home Assistant. Il SHALL montrer la consigne régulée seulement quand son capteur existe. Il SHALL NOT montrer de ligne « demandée → appliquée » : la jauge marque la consigne qui s'applique, et le widget Alertes dit quelle fonction l'a changée.

#### Scenario: Valeurs affichées
- **WHEN** la température courante est 19,5, la consigne 21 et la température extérieure 6,2, en °C
- **THEN** la jauge montre 19,5 avec le repère 21 et la ligne extérieure affiche « 6,2 °C »

#### Scenario: Consigne modifiée par une fonction
- **WHEN** la consigne demandée est 21 et que la consigne appliquée est 17 à cause d'une fenêtre ouverte
- **THEN** la jauge marque 17, et le widget n'affiche ni « 21 → 17 °C » ni la ligne « demandée → appliquée »

#### Scenario: Consigne identique
- **WHEN** les consignes demandée et appliquée sont égales
- **THEN** la jauge marque cette consigne et le widget n'affiche pas la ligne « demandée → appliquée »

#### Scenario: Pas de capteur extérieur
- **WHEN** le thermostat n'a pas de température extérieure
- **THEN** la ligne extérieure affiche « — » et la jauge reste affichée

#### Scenario: Température indisponible
- **WHEN** l'état de l'entité `climate` est `unavailable`
- **THEN** la jauge affiche « — » avec la mention « indisponible »
