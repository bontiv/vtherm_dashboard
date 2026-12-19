# Spec Delta

## ADDED Requirements

### Requirement: Animations des actions HVAC des tuiles de thermostat
La liste des thermostats SHALL afficher une animation discrète dans le fond des tuiles actives quand les animations sont activées, en suivant l’attribut `hvac_action` de l’entité `climate`.

#### Scenario: Chauffage actif
- **WHEN** l’attribut `hvac_action` vaut `heating` ou `preheating` et que les animations sont activées
- **THEN** la tuile affiche l’ambiance animée des flammes sans masquer son nom, ses températures, son action, son preset ni ses alertes

#### Scenario: Refroidissement actif
- **WHEN** l’attribut `hvac_action` vaut `cooling` et que les animations sont activées
- **THEN** la tuile affiche l’ambiance animée du givre

#### Scenario: Ventilation seule active
- **WHEN** l’attribut `hvac_action` vaut `fan` ou `fan_only` et que les animations sont activées
- **THEN** la tuile affiche l’ambiance animée du vent

#### Scenario: Action passive ou absente
- **WHEN** l’action vaut `idle`, `off`, `unavailable`, ou une valeur inconnue
- **THEN** aucune animation d’action active n’est affichée

#### Scenario: Préférence d’animation désactivée
- **WHEN** l’utilisateur désactive les animations dans les paramètres
- **THEN** toutes les tuiles utilisent le rendu statique existant sans animation

#### Scenario: Préférence réduite du système
- **WHEN** l’utilisateur du navigateur a demandé des animations réduites
- **THEN** les tuiles ne jouent aucune animation même si la préférence dashboard est activée

### Requirement: Réglage des animations des tuiles
La page Apparence SHALL offrir un réglage nommé « Animations des tuiles » activé par défaut, persisté uniquement dans le navigateur de l’utilisateur et appliqué sans recharger la page.

#### Scenario: Valeur par défaut
- **WHEN** aucune préférence valide n’est enregistrée dans le navigateur
- **THEN** les animations sont considérées comme activées

#### Scenario: Désactivation
- **WHEN** l’utilisateur désactive le réglage
- **THEN** le choix est enregistré et les tuiles existantes perdent leur animation immédiatement

#### Scenario: Réactivation
- **WHEN** l’utilisateur réactive le réglage
- **THEN** le choix est enregistré et les tuiles actives retrouvent leur animation immédiatement

#### Scenario: Chargement direct de la page
- **WHEN** l’utilisateur recharge ou ouvre directement la page Apparence
- **THEN** le contrôle reflète la préférence enregistrée dans le navigateur
