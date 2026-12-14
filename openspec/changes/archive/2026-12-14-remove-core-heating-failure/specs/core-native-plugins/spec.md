# Spec Delta

## MODIFIED Requirements

### Requirement: Liste et identifiants des plugins natifs
Le dashboard SHALL fournir les plugins natifs `core`, `core_tpi`, `core_presets`, `core_window`, `core_motion`, `core_power`, `core_presence`, `core_central_boiler`, `core_valve_regulation`, `core_sync_temp`, `core_humidity`, `core_advanced`, `core_lock` et `core_complements` (voir la spec `complements-catalog`). Les identifiants de plugins commençant par `core` SHALL être réservés aux plugins natifs.

#### Scenario: Identifiant réservé
- **WHEN** un plugin tiers tente de s'enregistrer avec l'identifiant `core_custom`
- **THEN** l'enregistrement est refusé avec une erreur explicite

#### Scenario: Dépendance au plugin de base
- **WHEN** le dashboard charge les plugins natifs autres que `core`
- **THEN** chacun requiert `core` et est chargé après lui

### Requirement: Ordre des onglets du config flow
Les menus d'un thermostat et de la Configuration SHALL ranger les onglets natifs, dans cet ordre, sous « Paramètres généraux » : principal, sous-jacents, presets, TPI, régulation par vanne, avancé ; puis sous « Fonctionnalités » : chaudière centrale, ouverture, mouvement, puissance, présence, synchronisation de température, verrouillage, humidité. L'ordre SHALL venir de positions déclaratives.

#### Scenario: Ordre par défaut
- **WHEN** un thermostat dont toutes les fonctionnalités sont activées est ouvert sans plugin tiers
- **THEN** la vue d'ensemble est en tête sans groupe, puis les onglets suivent l'ordre indiqué sous les intitulés « Paramètres généraux » et « Fonctionnalités », avec la même mise en forme que les groupes du menu de la Configuration

#### Scenario: Configuration centrale
- **WHEN** l'administrateur ouvre le menu de la Configuration d'une configuration centrale existante
- **THEN** il voit sous « Paramètres généraux » : principal, presets, TPI, avancé ; puis sous « Fonctionnalités » les sections de fonctionnalités de la configuration centrale, dont le verrouillage

#### Scenario: Insertion tierce
- **WHEN** un plugin tiers déclare `after: core_tpi.tab.main`
- **THEN** son onglet suit immédiatement l'onglet TPI

#### Scenario: Insertion tierce dans un groupe
- **WHEN** un plugin tiers déclare `after: core_tpi.tab.main` et le groupe partagé « Paramètres généraux »
- **THEN** son onglet suit l'onglet TPI sans couper le groupe en deux intitulés

### Requirement: Onglets des fonctionnalités éteintes
Les onglets natifs liés à une fonctionnalité (ouverture, mouvement, puissance, présence, chaudière centrale) SHALL, quand la fonctionnalité s'applique au type mais est désactivée, rester listés avec le statut éteinte au lieu d'être masqués, et SHALL déclarer la valeur d'activation de leur fonctionnalité.

#### Scenario: Onglet ouverture éteint
- **WHEN** un thermostat dont la fonctionnalité d'ouverture est désactivée est ouvert
- **THEN** l'onglet ouverture figure dans le menu avec le statut éteinte

#### Scenario: Chaudière centrale
- **WHEN** la configuration générale est ouverte avec la chaudière centrale désactivée
- **THEN** l'onglet de la chaudière centrale figure dans son menu avec le statut éteinte

### Requirement: Activation des fonctionnalités par leur onglet
Chaque fonctionnalité que Versatile Thermostat propose pour le type de la configuration (ouverture, mouvement, puissance et présence pour tous ; chaudière centrale pour la configuration générale) SHALL s'activer et se désactiver par l'interrupteur de son onglet. La valeur SHALL être enregistrée dans l'étape « features » du config flow. L'enregistrement d'une fonctionnalité active SHALL aussi soumettre le formulaire de son onglet, et SHALL renvoyer son interrupteur dans l'étape « features » à chaque enregistrement de son onglet.

#### Scenario: Activation d'une fonctionnalité
- **WHEN** l'administrateur active la fonctionnalité mouvement par l'interrupteur de l'onglet mouvement, puis enregistre
- **THEN** l'onglet mouvement passe du statut éteinte à son statut calculé, affiche ses champs, et Versatile Thermostat reçoit `use_motion_feature` dans l'étape « features »

#### Scenario: Valeurs affichées enregistrées à l'activation
- **WHEN** l'administrateur active la fonctionnalité d'ouverture de la configuration générale sans modifier ses champs, puis enregistre
- **THEN** la configuration générale enregistre les délais d'ouverture et de fermeture (30), les seuils d'ouverture (3) et de fermeture (0), la durée maximale (30) et l'action « éteindre » que l'onglet affichait

#### Scenario: Fonctionnalité gardée active après l'activation
- **WHEN** l'administrateur a activé la fonctionnalité d'ouverture de la configuration générale, puis rouvre la section et modifie le seuil d'ouverture
- **THEN** l'enregistrement réussit et le nouveau seuil est enregistré

#### Scenario: Réparation d'une fonctionnalité enregistrée sans ses valeurs
- **WHEN** la configuration générale a la fonctionnalité d'ouverture active sans aucun seuil enregistré, et l'administrateur enregistre la section d'ouverture
- **THEN** l'enregistrement réussit, sans l'erreur « Cette section ne s'applique pas à ce thermostat », et les valeurs de la section sont enregistrées

#### Scenario: Désactivation d'une fonctionnalité
- **WHEN** l'administrateur décoche l'interrupteur affiché au-dessus de l'onglet mouvement actif
- **THEN** l'onglet repasse au statut éteinte, ses champs disparaissent, et les actions « Enregistrer » et « Annuler » sont au pied de la carte de l'interrupteur pour enregistrer la modification sur place

#### Scenario: Fonctionnalité non applicable
- **WHEN** un thermostat `over_switch` est ouvert
- **THEN** aucun onglet ne propose la synchronisation de température interne

### Requirement: Widgets de fonctions des plugins natifs
Les plugins `core_window`, `core_motion`, `core_power` et `core_lock` SHALL déclarer chacun un widget de la vue d'ensemble d'un thermostat dans leur liste `thermostat_widget`, d'identifiant `<plugin>.widget.window`, `.motion`, `.overpowering` et `.lock`.

#### Scenario: Plugin à plusieurs widgets
- **WHEN** le dashboard charge le plugin `core_power`
- **THEN** il enregistre le widget `core_power.widget.overpowering` du thermostat, sans retirer ses widgets globaux ou d'énergie déclarés par d'autres changes

#### Scenario: Plugin retiré
- **WHEN** le plugin `core_motion` est désactivé
- **THEN** le widget Mouvement n'apparaît plus et les autres gardent leur place

### Requirement: Link to the replacing plugin
Each deprecation notice SHALL link to the page of the replacing plugin in the Add-ons catalog of the dashboard: `jmcollin78/vtherm_climate_replication` for the switch that follows the underlying temperature. Following the link SHALL NOT leave the dashboard.

#### Scenario: Open the replacing plugin
- **GIVEN** the deprecation notice of the switch that follows the underlying temperature is shown on the Underlyings tab of a climate thermostat
- **WHEN** the user follows its link
- **THEN** the dashboard opens the page of the add-on `jmcollin78/vtherm_climate_replication` in its Add-ons catalog, from which it can be installed

#### Scenario: Unsaved changes
- **GIVEN** the section has unsaved changes
- **WHEN** the user follows the link of the notice
- **THEN** the dashboard asks before leaving the section, as for any other navigation

#### Scenario: Plugin missing from the catalog
- **GIVEN** the catalog of the add-ons cannot be read or does not hold the replacing plugin
- **WHEN** the user follows the link of the notice
- **THEN** the Add-ons page says that the add-on is not found and offers to go back to the catalog

## REMOVED Requirements

### Requirement: Plugin `core_heating_failure`
**Reason**: Versatile Thermostat 13 delegates heating failure detection to the external `vtherm_heating_failure_detection` plugin and removes the core `heating_failure_detection` configuration step, schemas, and feature toggle.
**Migration**: Install `jmcollin78/vtherm_heating_failure_detection`, which provides its own configuration and binary sensor. Third-party UI plugins placing relative to `core_heating_failure.tab.main` or `core_heating_failure.general.main` must target another anchor such as `core_humidity.tab.main` or `core_lock.tab.main`.

### Requirement: Notice on the deprecated features of the core
**Reason**: `core_heating_failure` was the last core feature-switch section carrying a deprecation notice; removing `core_heating_failure` leaves only the `Follow underlying temp change` notice on `core.tab.type` (covered by `Notice on the switch that follows the underlying temperature`).
**Migration**: Install `jmcollin78/vtherm_heating_failure_detection` directly from the Add-ons catalog.

### Requirement: Deprecated features stay usable
**Reason**: With `core_heating_failure` removed, no deprecated core feature switch remains in the dashboard configuration.
**Migration**: Use `jmcollin78/vtherm_heating_failure_detection` for heating failure detection configuration.
