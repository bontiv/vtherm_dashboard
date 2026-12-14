# Spec Delta

## MODIFIED Requirements

### Requirement: Liste et identifiants des plugins natifs
Le dashboard SHALL fournir les plugins natifs `core`, `core_tpi`, `core_presets`, `core_window`, `core_motion`, `core_power`, `core_presence`, `core_central_boiler`, `core_valve_regulation`, `core_sync_temp`, `core_humidity`, `core_advanced`, `core_lock`, `core_heating_failure` et `core_complements` (voir la spec `complements-catalog`). Les identifiants de plugins commençant par `core` SHALL être réservés aux plugins natifs.

#### Scenario: Identifiant réservé
- **WHEN** un plugin tiers tente de s'enregistrer avec l'identifiant `core_custom`
- **THEN** l'enregistrement est refusé avec une erreur explicite

#### Scenario: Dépendance au plugin de base
- **WHEN** le dashboard charge les plugins natifs autres que `core`
- **THEN** chacun requiert `core` et est chargé après lui

### Requirement: Ordre des onglets du config flow
Les menus d'un thermostat et de la Configuration SHALL ranger les onglets natifs, dans cet ordre, sous « Paramètres généraux » : principal, sous-jacents, presets, TPI, régulation par vanne, avancé ; puis sous « Fonctionnalités » : chaudière centrale, ouverture, mouvement, puissance, présence, synchronisation de température, verrouillage, humidité, panne de chauffage. L'ordre SHALL venir de positions déclaratives.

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
Les onglets natifs liés à une fonctionnalité (ouverture, mouvement, puissance, présence, chaudière centrale, détection de panne de chauffage) SHALL, quand la fonctionnalité s'applique au type mais est désactivée, rester listés avec le statut éteinte au lieu d'être masqués, et SHALL déclarer la valeur d'activation de leur fonctionnalité.

#### Scenario: Onglet ouverture éteint
- **WHEN** un thermostat dont la fonctionnalité d'ouverture est désactivée est ouvert
- **THEN** l'onglet ouverture figure dans le menu avec le statut éteinte

#### Scenario: Chaudière centrale
- **WHEN** la configuration générale est ouverte avec la chaudière centrale désactivée
- **THEN** l'onglet de la chaudière centrale figure dans son menu avec le statut éteinte

### Requirement: Activation des fonctionnalités par leur onglet
Chaque fonctionnalité que Versatile Thermostat propose pour le type de la configuration (ouverture, mouvement, puissance et présence pour tous ; panne de chauffage sans climate simple ; chaudière centrale pour la configuration générale) SHALL s'activer et se désactiver par l'interrupteur de son onglet. La valeur SHALL être enregistrée dans l'étape « features » du config flow. L'enregistrement d'une fonctionnalité active SHALL aussi soumettre le formulaire de son onglet, et SHALL renvoyer son interrupteur dans l'étape « features » à chaque enregistrement de son onglet.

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
Les plugins `core_window`, `core_motion`, `core_power`, `core_lock` et `core_heating_failure` SHALL déclarer chacun un widget de la vue d'ensemble d'un thermostat dans leur liste `thermostat_widget`, d'identifiant `<plugin>.widget.window`, `.motion`, `.overpowering`, `.lock` et `.failure`.

#### Scenario: Plugin à plusieurs widgets
- **WHEN** le dashboard charge le plugin `core_power`
- **THEN** il enregistre le widget `core_power.widget.overpowering` du thermostat, sans retirer ses widgets globaux ou d'énergie déclarés par d'autres changes

#### Scenario: Plugin retiré
- **WHEN** le plugin `core_motion` est désactivé
- **THEN** le widget Mouvement n'apparaît plus et les autres gardent leur place

### Requirement: Notice on the deprecated features of the core
The sections of the heating failure detection (thermostat and general configuration) SHALL show, in the card of the switch of their feature, a warning notice that the feature of the core is deprecated, will be removed in 2027 and should be replaced by the corresponding plugin. The notice SHALL be shown while the feature is off and while it is on.

#### Scenario: Feature off
- **GIVEN** a thermostat whose heating failure detection is off
- **WHEN** the user opens its section of the heating failure detection
- **THEN** the card of the switch shows the explanation of the feature, the deprecation notice and the switch

#### Scenario: Feature on
- **GIVEN** a thermostat whose heating failure detection is on
- **WHEN** the user opens its section of the heating failure detection
- **THEN** the card of the switch above the settings of the section shows the deprecation notice

#### Scenario: General configuration
- **WHEN** the user opens the section of the heating failure detection of the general configuration
- **THEN** the card of the switch shows the deprecation notice

#### Scenario: Other features
- **WHEN** the user opens the section of a feature that is not deprecated, such as the window or the motion
- **THEN** no deprecation notice is shown

#### Scenario: Language of the user
- **GIVEN** a user whose Home Assistant language is French
- **WHEN** the deprecation notice is shown
- **THEN** its text is in French

### Requirement: Link to the replacing plugin
Each deprecation notice SHALL link to the page of the replacing plugin in the Add-ons catalog of the dashboard: `jmcollin78/vtherm_heating_failure_detection` for the heating failure detection, and `jmcollin78/vtherm_climate_replication` for the switch that follows the underlying temperature. Following the link SHALL NOT leave the dashboard.

#### Scenario: Open the replacing plugin
- **GIVEN** the deprecation notice of the heating failure detection is shown
- **WHEN** the user follows its link
- **THEN** the dashboard opens the page of the add-on `jmcollin78/vtherm_heating_failure_detection` in its Add-ons catalog, from which it can be installed

#### Scenario: Unsaved changes
- **GIVEN** the section has unsaved changes
- **WHEN** the user follows the link of the notice
- **THEN** the dashboard asks before leaving the section, as for any other navigation

#### Scenario: Plugin missing from the catalog
- **GIVEN** the catalog of the add-ons cannot be read or does not hold the replacing plugin
- **WHEN** the user follows the link of the notice
- **THEN** the Add-ons page says that the add-on is not found and offers to go back to the catalog

## REMOVED Requirements

### Requirement: Plugin `core_auto_start_stop`
**Reason**: Versatile Thermostat 13.0.0 removes core auto-start/stop (`STEP_AUTO_START_STOP`, `use_auto_start_stop_feature`, and the `auto_start_stop` config-flow step); the feature is now provided exclusively by the `vtherm_auto_start_stop` plugin.
**Migration**: Install `jmcollin78/vtherm_auto_start_stop`, which registers its own configuration tab (`vtherm_auto_start_stop.tab.main`). Third-party UI plugins placing relative to `core_auto_start_stop.tab.main` must target another anchor such as `core_presence.tab.main` or `core_lock.tab.main`.
