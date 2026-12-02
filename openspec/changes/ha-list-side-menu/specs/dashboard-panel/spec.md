## ADDED Requirements

### Requirement: Menu de gauche dessiné avec la liste de navigation de Home Assistant
Le menu de gauche SHALL dessiner ses entrées avec la liste de navigation que Home Assistant utilise pour sa barre latérale (`ha-list-base` et `ha-list-item-button`) quand ces deux composants sont définis, et avec des liens HTML sinon. Les deux rendus SHALL montrer les mêmes informations : icône, titre, statut et texte lu par un lecteur d'écran, mise en évidence de l'entrée courante, couleur secondaire d'une entrée éteinte. Le dashboard SHALL ne plus dépendre de `ha-md-list-item`.

#### Scenario: Home Assistant 2026.11
- **WHEN** l'administrateur ouvre la configuration d'un thermostat sur Home Assistant 2026.11, sans avoir ouvert d'autre page avant
- **THEN** chaque entrée du menu est un élément de la liste de navigation de Home Assistant, avec l'apparence des entrées de la barre latérale de Home Assistant (survol, ondulation, focus)

#### Scenario: Version de Home Assistant sans liste de navigation
- **WHEN** la liste de navigation de Home Assistant n'est pas définie
- **THEN** le menu affiche ses liens HTML, avec les mêmes titres, statuts, mise en évidence et entrées éteintes

#### Scenario: Entrée courante
- **WHEN** l'utilisateur ouvre une section
- **THEN** son entrée a la couleur d'accent du thème et une barre à gauche, et un lecteur d'écran l'annonce comme la page courante

#### Scenario: Titre long
- **WHEN** le titre d'une entrée est plus long que la largeur du menu
- **THEN** il passe à la ligne au lieu d'être coupé par des points de suspension, et le statut reste visible à droite

#### Scenario: Ouverture dans un nouvel onglet
- **WHEN** l'utilisateur clique sur une entrée en tenant la touche Ctrl, ou avec le bouton du milieu
- **THEN** le navigateur ouvre la section dans un nouvel onglet, et le dashboard ne change pas de page

#### Scenario: Navigation au clavier
- **WHEN** l'utilisateur atteint le menu avec la touche Tab puis appuie sur Entrée sur une entrée
- **THEN** la section de cette entrée s'ouvre

#### Scenario: Focus dans le tiroir
- **WHEN** le tiroir du menu s'ouvre sur un téléphone
- **THEN** le focus va sur l'entrée courante, quel que soit le rendu du menu
