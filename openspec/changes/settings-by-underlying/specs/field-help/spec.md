# Spec Delta

## ADDED Requirements

### Requirement: Valve curve in each card
Each card of a valve (valve regulation over a climate, underlyings over a valve) SHALL show its own `valve_curve` diagram, drawn with the minimum and maximum openings of that card and the settings shared by all the valves (opening threshold, maximum closing, regulation threshold). It SHALL redraw while any of these values is edited, and SHALL be visible without opening any help.

#### Scenario: Two valves with different openings
- **WHEN** the first card has a minimum opening of 10 and the second a minimum opening of 30
- **THEN** the curve of the first card starts its opening at 10 % and the curve of the second card at 30 %

#### Scenario: Shared setting changed
- **WHEN** the administrator changes the opening threshold
- **THEN** the curves of every card move their closed zone together

#### Scenario: Card on a phone
- **WHEN** the tab is shown on a screen 375 px wide
- **THEN** the diagram of each card is shown under the fields of the card, in the width of the card

### Requirement: Valve curve as a step line
The `valve_curve` diagram SHALL draw, against the opening asked by the algorithm (0 to 100 %), the opening sent to the valve as a step line: closed (to 100 − maximum closing) below the opening threshold raised to the regulation threshold, then steps whose width is the regulation threshold, each step at the opening of the continuous curve from the minimum to the maximum opening. The continuous curve SHALL stay visible as context.

#### Scenario: Regulation threshold of 10 %
- **WHEN** the regulation threshold is 10 %, the opening threshold 0, the minimum opening 0 and the maximum opening 100
- **THEN** the step line stays at 0 below 10 %, then rises in steps of 10 % of asked opening

#### Scenario: Regulation threshold above the opening threshold
- **WHEN** the regulation threshold is 15 % and the opening threshold 5 %
- **THEN** the closed zone ends at 15 %, as Versatile Thermostat raises the opening threshold to the regulation threshold

#### Scenario: No regulation threshold
- **WHEN** the regulation threshold is 0
- **THEN** the step line follows the continuous curve, without steps

#### Scenario: Highlight of the regulation threshold
- **WHEN** the focus is in the regulation threshold field
- **THEN** the width of the steps is highlighted in the diagram of each card

## MODIFIED Requirements

### Requirement: Schéma d'un groupe de champs
Un groupe de champs liés à un même schéma SHALL afficher ce schéma dans la grille de la section, après les champs du groupe, visible sans ouvrir d'aide : à côté des champs sur un écran large, sous les champs sur un écran étroit. Une section héritée SHALL afficher le schéma de son groupe après les valeurs centrales. Un champ du groupe rangé dans « Paramètres avancés » SHALL montrer le schéma dans son panneau d'aide. Les champs d'une vanne ne forment pas un groupe de la section : leur schéma `valve_curve` est affiché dans chaque carte de vanne.

#### Scenario: Groupe de vanne sur écran large
- **WHEN** l'onglet type d'un thermostat sur vanne est affiché sur un écran de 1440 px de large
- **THEN** le schéma `valve_curve` est affiché dans chaque carte de vanne, à côté de ses champs d'ouverture, et se redessine pendant leur saisie ou celle des réglages communs

#### Scenario: Téléphone
- **WHEN** le même onglet est affiché sur un écran de 375 px de large
- **THEN** le schéma de chaque carte est affiché sous ses champs d'ouverture, dans la largeur de la carte

#### Scenario: Section TPI héritée
- **WHEN** l'onglet TPI d'un thermostat qui utilise la configuration TPI centrale est affiché
- **THEN** le schéma `tpi_formula` est affiché après les valeurs centrales

#### Scenario: Champ avancé d'un groupe
- **WHEN** l'administrateur ouvre l'aide du seuil TPI haut dans « Paramètres avancés »
- **THEN** le panneau d'aide du champ montre le schéma `tpi_thresholds`

### Requirement: Association des schémas aux champs natifs
Chaque champ natif dont le réglage est illustré par un schéma de la bibliothèque SHALL afficher ce schéma dans son panneau d'aide. Les scénarios ci-dessous fixent l'association de chaque schéma.

#### Scenario: Schémas du TPI
- **WHEN** l'utilisateur ouvre l'aide de la durée de cycle, des coefficients TPI, des délais minimaux d'activation et de désactivation ou des seuils TPI
- **THEN** le panneau montre respectivement `tpi_cycle`, `tpi_formula`, `min_on_off` ou `tpi_thresholds`

#### Scenario: Schémas de la régulation
- **WHEN** l'utilisateur ouvre l'aide des ouvertures minimales et maximales, du seuil d'ouverture ou de la fermeture maximale d'une vanne, du seuil ou de la période de régulation, ou du mode de régulation automatique
- **THEN** le panneau montre `valve_curve` pour les champs de vanne, `send_threshold` pour la période et pour le seuil d'un thermostat qui ne commande pas de vanne, `correction` pour le mode de régulation

#### Scenario: Seuil de régulation d'une vanne
- **WHEN** l'utilisateur ouvre l'aide du seuil de régulation d'un thermostat sur vanne, ou d'un thermostat sur climate en régulation par vanne
- **THEN** le panneau montre `valve_curve`, avec les valeurs de la première vanne

#### Scenario: Schémas des fonctionnalités
- **WHEN** l'utilisateur ouvre l'aide des délais d'ouverture, des seuils ou de la durée maximale de détection automatique d'ouverture, des délais de mouvement, du délai ou des pourcentages de sécurité, de la durée de dérogation manuelle, ou des seuils, du délai et de la tolérance de panne de chauffage
- **THEN** le panneau montre respectivement `window_delay`, `window_slope`, `motion`, `safety`, `override` ou `failure`

#### Scenario: Plusieurs interrupteurs
- **WHEN** l'utilisateur ouvre l'aide des entités sous-jacentes d'un thermostat sur interrupteur
- **THEN** le panneau montre `stagger`, qui illustre le décalage des démarrages entre interrupteurs

#### Scenario: Schéma d'une vanne
- **WHEN** l'utilisateur ouvre l'aide du seuil d'ouverture d'un thermostat sur vanne
- **THEN** le panneau montre la courbe en escalier de l'ouverture envoyée en fonction de l'ouverture demandée, avec l'ouverture minimale, l'ouverture maximale, la zone fermée et les marches du seuil de régulation
