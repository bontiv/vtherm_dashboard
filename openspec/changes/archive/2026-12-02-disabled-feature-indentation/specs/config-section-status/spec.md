# Spec Delta

## MODIFIED Requirements

### Requirement: Sections des fonctionnalités éteintes
Une section qui représente une fonctionnalité désactivée SHALL rester dans le menu avec le statut éteinte, grisée et alignée sur les autres entrées. Ouverte, elle SHALL afficher une courte explication de la fonctionnalité et un interrupteur d'activation, sans ses champs. Activer cet interrupteur SHALL modifier, dans le brouillon, la valeur de l'étape du config flow qui la porte (« features », ou « Sous-jacents » pour la synchronisation de la température), et afficher les champs de la section.

#### Scenario: Entrée éteinte alignée
- **WHEN** le menu de la configuration d'un thermostat montre l'entrée « Ouverture » éteinte entre deux entrées activées
- **THEN** l'icône, le titre et le statut de « Ouverture » commencent à la même position horizontale que ceux des entrées activées, et seuls la couleur secondaire et le statut « Off » la distinguent

#### Scenario: Entrée héritée éteinte alignée
- **WHEN** une entrée a le statut héritée éteinte « Central (off) »
- **THEN** elle est dans la couleur secondaire et alignée sur les autres entrées, comme une entrée éteinte

#### Scenario: Entrée éteinte sans les composants de Home Assistant
- **WHEN** le menu est dessiné avec ses liens de repli, parce que les composants de liste de Home Assistant ne sont pas définis
- **THEN** le lien d'une entrée éteinte a la même marge intérieure gauche que celui d'une entrée activée

#### Scenario: Découverte de la détection d'ouverture
- **WHEN** l'administrateur ouvre la section « Ouverture » d'un thermostat dont la fonctionnalité est éteinte
- **THEN** la section montre l'explication et l'interrupteur, et aucun champ de détection

#### Scenario: Activation sur place
- **WHEN** l'administrateur active l'interrupteur de la section « Ouverture »
- **THEN** les champs de la section apparaissent, l'interrupteur reste au-dessus d'eux pour désactiver la fonctionnalité, et le pied de la carte indique « Modifications non enregistrées »

#### Scenario: Actions d'une section éteinte
- **WHEN** la section d'une fonctionnalité éteinte est ouverte, par exemple juste après que l'administrateur l'a éteinte
- **THEN** les actions « Enregistrer » et « Annuler » sont au pied de la même carte que le titre, l'explication et l'interrupteur, actives dès que le brouillon a une modification

#### Scenario: Fonctionnalité non applicable
- **WHEN** une fonctionnalité ne s'applique pas au type du thermostat, comme le démarrage et l'arrêt automatiques pour `over_switch`
- **THEN** sa section n'apparaît pas dans le menu

#### Scenario: Synchronisation de la température éteinte
- **WHEN** l'administrateur ouvre la section « Synchronisation de la température » d'un thermostat `over_climate` qui ne synchronise pas sa température
- **THEN** l'entrée a le statut éteinte, la section montre l'explication et l'interrupteur, et l'activer coche la même option dans l'onglet « Sous-jacents »

#### Scenario: Synchronisation pour un autre type
- **WHEN** le thermostat est de type `over_switch` ou `over_valve`
- **THEN** la section « Synchronisation de la température » n'apparaît pas dans le menu
