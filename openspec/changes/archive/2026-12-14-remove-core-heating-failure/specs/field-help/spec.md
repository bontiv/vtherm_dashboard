# Spec Delta

## MODIFIED Requirements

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
- **WHEN** l'utilisateur ouvre l'aide des délais d'ouverture, des seuils ou de la durée maximale de détection automatique d'ouverture, des délais de mouvement, du délai ou des pourcentages de sécurité, ou de la durée de dérogation manuelle
- **THEN** le panneau montre respectivement `window_delay`, `window_slope`, `motion`, `safety` ou `override`

#### Scenario: Plusieurs interrupteurs
- **WHEN** l'utilisateur ouvre l'aide des entités sous-jacentes d'un thermostat sur interrupteur
- **THEN** le panneau montre `stagger`, qui illustre le décalage des démarrages entre interrupteurs

#### Scenario: Schéma d'une vanne
- **WHEN** l'utilisateur ouvre l'aide du seuil d'ouverture d'un thermostat sur vanne
- **THEN** le panneau montre la courbe en escalier de l'ouverture envoyée en fonction de l'ouverture demandée, avec l'ouverture minimale, l'ouverture maximale, la zone fermée et les marches du seuil de régulation
