# Spec Delta

## MODIFIED Requirements

### Requirement: Grille et taille des widgets
Le conteneur des widgets SHALL calculer le nombre de colonnes de la grille (colonnes de 280 px minimum) et la découper en rangées de 120 px. Chaque widget SHALL occuper la largeur de sa `size` limitée à ce nombre (`"full"` pour toute la rangée) et `rows` rangées, une sans `rows`. Une rangée SHALL grandir quand le contenu d'une carte est plus haut, sans le couper. Le conteneur SHALL ne pas réordonner les cartes pour combler les trous.

#### Scenario: Widget sur deux colonnes
- **WHEN** un widget déclare `columns: 2` et que la grille a quatre colonnes
- **THEN** sa carte occupe deux colonnes

#### Scenario: Largeur limitée à la grille
- **WHEN** un widget déclare `columns: 3` et que la grille n'a que deux colonnes
- **THEN** sa carte occupe deux colonnes et la grille ne déborde pas

#### Scenario: Toute la rangée
- **WHEN** un widget déclare `columns: "full"`
- **THEN** sa carte occupe toute la largeur de la grille, quel que soit le nombre de colonnes

#### Scenario: Hauteur minimale
- **WHEN** un widget déclare `rows: 2` et que son contenu tient dans cette hauteur
- **THEN** sa carte occupe deux rangées de la grille et mesure 256 px de haut (deux rangées de 120 px et un écart de 16 px)

#### Scenario: Widget sans taille
- **WHEN** un widget n'a pas de `size` et que son contenu tient dans 120 px
- **THEN** sa carte occupe une colonne et une rangée, et mesure 120 px de haut

#### Scenario: Contenu plus haut que ses rangées
- **WHEN** le contenu d'un widget est plus haut que les rangées qu'il occupe
- **THEN** sa carte grandit jusqu'à montrer tout son contenu, sans barre de défilement ni contenu coupé

#### Scenario: Widgets empilés à côté d'un graphique
- **WHEN** la grille a deux colonnes et que les placements donnent un widget de `rows: 2` dont le contenu tient dans 256 px, puis deux widgets sans `size` dont le contenu tient dans 120 px
- **THEN** les deux widgets sont l'un au-dessus de l'autre à côté du premier, et chacun mesure 120 px de haut

#### Scenario: Graphique plus haut que ses rangées
- **WHEN** un widget de `rows: 2` dessine un graphique plus haut que 256 px et que deux widgets sans `size` sont empilés à côté de lui
- **THEN** les deux rangées grandissent pour montrer tout le graphique, et les deux widgets empilés grandissent avec elles

#### Scenario: Écran étroit
- **WHEN** le dashboard est affiché à 375 px
- **THEN** toute largeur demandée est ramenée à une colonne et chaque carte garde le nombre de rangées de son `rows`

#### Scenario: Calcul du nombre de colonnes
- **WHEN** le conteneur mesure 1 440 px de large avec 16 px d'écart
- **THEN** la grille a quatre colonnes (partie entière de (1 440 + 16) / (280 + 16))

### Requirement: Taille des widgets de base
Les sept widgets de base SHALL occuper une colonne et une rangée de la grille, et SHALL ne déclarer aucune `size`.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px
- **THEN** chacune des cartes de base occupe une seule colonne

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne, dans le même ordre

### Requirement: Taille des widgets globaux
Les widgets Température extérieure et Puissance demandée à la chaudière SHALL occuper deux colonnes et deux rangées, le widget Chaudière centrale une colonne et deux rangées, et les widgets Mode central, Présence, Résumé des thermostats et Puissance du logement une colonne et une rangée. Sur un écran étroit, chaque widget SHALL occuper une colonne.

#### Scenario: Résumé sur une colonne
- **WHEN** la page Overview est affichée à 1 440 px
- **THEN** la carte du résumé occupe une colonne, après le mode central et la présence

#### Scenario: Courbe sur deux colonnes
- **WHEN** la page Overview est affichée à 1 440 px
- **THEN** la carte de la température extérieure occupe deux colonnes et deux rangées

#### Scenario: Écran étroit
- **WHEN** la page Overview est affichée à 375 px
- **THEN** toutes les cartes occupent une colonne et la carte de la chaudière garde ses deux rangées

### Requirement: Taille des widgets de fonctions
Les six widgets de fonctions SHALL occuper une colonne et une rangée de la grille, et SHALL ne déclarer aucune `size`.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px avec les six fonctions actives
- **THEN** chaque carte de fonction occupe une seule colonne

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne, dans l'ordre des placements

#### Scenario: Widget d'un seul état
- **WHEN** le widget Verrouillage est affiché à 1 440 px dans une rangée où aucune carte n'est plus haute que 120 px
- **THEN** sa carte mesure 120 px de haut

### Requirement: Taille des widgets de détail
Le widget Historique 24 h SHALL occuper deux colonnes et deux rangées, les widgets Apprentissage Auto TPI et Énergie du thermostat une colonne et deux rangées, et les autres widgets de détail une colonne et une rangée. Sur un écran étroit, chaque widget SHALL occuper une colonne en gardant ses rangées.

#### Scenario: Historique sur deux colonnes
- **WHEN** la vue d'un thermostat est affichée à 1 440 px
- **THEN** la carte de l'historique occupe deux colonnes et deux rangées, qui grandissent pour montrer ses courbes en entier

#### Scenario: Auto TPI sur deux lignes
- **WHEN** le widget Apprentissage Auto TPI est affiché
- **THEN** sa carte occupe une colonne et deux rangées

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** l'historique occupe une colonne et garde ses rangées

#### Scenario: Un widget large ne bloque pas les suivants
- **WHEN** l'historique de deux colonnes ne tient pas dans la rangée en cours
- **THEN** il passe à la rangée suivante dans l'ordre des placements

## ADDED Requirements

### Requirement: Graphique sur deux rangées au moins
Un widget natif qui dessine un graphique SHALL déclarer `rows` de 2 ou plus.

#### Scenario: Widget natif avec un graphique
- **WHEN** un widget natif dessine une courbe ou un graphique temporel
- **THEN** sa contribution déclare `rows` de 2 ou plus, et un test échoue sinon

#### Scenario: Widget natif sans graphique
- **WHEN** un widget natif ne dessine aucun graphique, comme le widget Verrouillage
- **THEN** cette règle ne lui impose aucune taille
