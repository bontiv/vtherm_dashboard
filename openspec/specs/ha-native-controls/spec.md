# ha-native-controls Specification

## Purpose
Faire utiliser au dashboard les composants natifs de Home Assistant pour tous ses champs, afin que l'interface soit celle que l'utilisateur connaît déjà, avec les mêmes sélecteurs, filtres, accessibilité et thèmes.

## Requirements

### Requirement: Contrôle Home Assistant en priorité
Chaque champ du dashboard SHALL être dessiné avec le composant Home Assistant qui correspond à son type, quand ce composant existe. Un contrôle HTML générique (`input`, `select`, `textarea`, `datalist`, `button`) SHALL n'être utilisé que pour un champ sans équivalent Home Assistant ou en repli.

#### Scenario: Champ booléen
- **WHEN** un onglet affiche un champ booléen
- **THEN** il est dessiné avec un interrupteur Home Assistant (`ha-switch` via le sélecteur `boolean`), pas avec une case à cocher HTML

#### Scenario: Champ numérique
- **WHEN** un onglet affiche un champ numérique avec minimum, maximum et pas
- **THEN** il est dessiné avec le sélecteur `number` de Home Assistant, avec les mêmes bornes et le même pas

#### Scenario: Liste de choix fixes
- **WHEN** un onglet affiche un champ à choix fixes
- **THEN** il est dessiné avec le sélecteur `select` de Home Assistant, avec les libellés traduits des options

### Requirement: Sélection d'entités
Un champ qui désigne une ou plusieurs entités SHALL utiliser le sélecteur `entity` de Home Assistant, filtré par les domaines (et la classe d'appareil quand elle est connue) que Versatile Thermostat accepte pour ce champ. Une valeur absente de la liste proposée mais déjà enregistrée SHALL rester visible et modifiable.

#### Scenario: Capteur de température
- **WHEN** l'utilisateur ouvre le champ du capteur de température d'un thermostat
- **THEN** le sélecteur d'entités de Home Assistant propose les entités `sensor` de classe `temperature` et les entités `input_number` et `number`, avec recherche, nom, appareil et zone

#### Scenario: Valeur enregistrée hors filtre
- **WHEN** la configuration contient une entité que le filtre n'aurait pas proposée
- **THEN** l'entité est affichée dans le champ, sans être supprimée, et le serveur reste seul juge de sa validité

#### Scenario: Entité inconnue refusée par le serveur
- **WHEN** le serveur refuse une entité avec le code `unknown_entity`
- **THEN** l'erreur est affichée sous le champ, dans le contrôle Home Assistant, avec le texte traduit

### Requirement: Configuration des sous-jacents
La liste des sous-jacents d'un thermostat SHALL être saisie avec le sélecteur `entity` en mode liste, filtré par domaine selon le type de thermostat : `climate` pour un thermostat sur climate ; `switch`, `input_boolean`, `select`, `input_select` et `climate` pour un thermostat sur interrupteur ; `number` et `input_number` pour un thermostat sur vanne. L'ordre des entités SHALL être conservé et modifiable, car les listes parallèles (commandes, degrés d'ouverture) s'y alignent par position.

#### Scenario: Ajout d'un sous-jacent
- **WHEN** l'utilisateur ajoute une entité `climate` à un thermostat sur climate
- **THEN** la valeur proposée au brouillon est la liste des identifiants dans l'ordre affiché, sans zone de texte à une entité par ligne

#### Scenario: Réordonner
- **WHEN** l'utilisateur change l'ordre des sous-jacents
- **THEN** la liste proposée au brouillon suit le nouvel ordre

#### Scenario: Domaine non accepté
- **WHEN** le thermostat est sur vanne
- **THEN** le sélecteur ne propose que des entités `number` et `input_number`

### Requirement: Commandes d'allumage et d'extinction d'un thermostat sur interrupteur
Pour un thermostat sur interrupteur, les commandes d'allumage et d'extinction optionnelles SHALL être saisies avec des contrôles Home Assistant, une commande par sous-jacent, affichée en face de l'entité à laquelle elle s'applique. L'action d'une commande SHALL être choisie parmi les actions du domaine de cette entité seulement. Les valeurs proposées au brouillon SHALL garder le format `service_name[/attribute:value]`, une chaîne par sous-jacent, dans l'ordre des sous-jacents.

#### Scenario: Sous-jacent qui n'est pas un switch
- **WHEN** le thermostat a un sous-jacent `select` ou `climate`
- **THEN** les commandes d'allumage et d'extinction de ce sous-jacent sont affichées et signalées comme requises, avec une liste des actions de son domaine, nommées comme Home Assistant les nomme, puis les contrôles de l'attribut et de sa valeur

#### Scenario: Sous-jacent de type switch
- **WHEN** le sous-jacent est un `switch` ou un `input_boolean`
- **THEN** les commandes sont optionnelles et peuvent rester vides, et la liste ne propose que les actions de ce domaine, comme allumer, éteindre et basculer

#### Scenario: Actions d'un autre domaine
- **WHEN** le sous-jacent est un `select`
- **THEN** la liste des actions ne propose ni `climate.set_hvac_mode` ni aucune autre action hors du domaine `select`

#### Scenario: Valeur enregistrée
- **WHEN** l'utilisateur renseigne une action, un attribut et une valeur pour un sous-jacent
- **THEN** le brouillon contient la chaîne `service_name/attribute:value` à la position de ce sous-jacent

#### Scenario: Valeur existante illisible
- **WHEN** une commande enregistrée n'a pas le format attendu
- **THEN** elle est affichée telle quelle dans un champ texte Home Assistant, sans être perdue ni réécrite

#### Scenario: Service absent de la liste
- **WHEN** l'action enregistrée d'une commande n'existe pas dans le domaine de son entité, ou Home Assistant ne la liste pas
- **THEN** l'action reste sélectionnée, est signalée par un avertissement indiquant que l'appareil ne la propose pas, et son attribut et sa valeur sont affichés dans les deux champs texte, sans perte

#### Scenario: Services de la chaudière centrale
- **WHEN** l'onglet de la chaudière centrale affiche les services d'activation et de désactivation
- **THEN** chacun est saisi avec un sélecteur d'entités, puis les mêmes contrôles d'action, d'attribut et de valeur qu'une commande de sous-jacent, pour le domaine de l'entité choisie, et la valeur enregistrée garde le format `entity_id/domaine.action[/attribut:valeur]`

### Requirement: Chargement des composants de Home Assistant
Le dashboard SHALL rendre disponibles les composants de Home Assistant qu'il utilise avant de dessiner un champ qui en dépend, même si aucune page de Home Assistant ne les a encore chargés. Pendant le chargement, le champ SHALL afficher un état d'attente.

#### Scenario: Premier affichage direct sur le dashboard
- **WHEN** l'utilisateur ouvre le dashboard sans avoir visité une autre page de Home Assistant
- **THEN** les champs apparaissent avec les composants de Home Assistant, sans écran vide ni erreur dans la console

#### Scenario: Composants déjà enregistrés
- **WHEN** les composants sont déjà enregistrés
- **THEN** le chargeur ne déclenche aucun chargement supplémentaire

### Requirement: Repli si les composants sont indisponibles
Si un composant de Home Assistant reste indisponible après le chargement (version trop ancienne, composant renommé), le champ SHALL se replier sur un contrôle HTML équivalent et le dashboard SHALL continuer à fonctionner, sans perte de valeur.

#### Scenario: Sélecteur absent
- **WHEN** le composant `ha-selector` n'est pas défini après le chargement
- **THEN** le champ utilise le contrôle HTML actuel, la valeur reste modifiable et un avertissement unique est écrit dans la console

### Requirement: Accessibilité, thème et traductions des contrôles
Chaque contrôle SHALL avoir un libellé, un texte d'aide et un message d'erreur traduits par le catalogue du plugin, passés au composant Home Assistant (`label`, `helper`, `error`). Le texte d'aide passé en `helper` SHALL être l'indication courte du champ (`hint.<clé>`), ou à défaut l'aide `help.<clé>`. Les contrôles SHALL suivre le thème de Home Assistant, sans styles qui en contournent l'apparence.

#### Scenario: Libellé et aide
- **WHEN** un champ a une clé `field.<clé>` et `help.<clé>` dans le catalogue, sans `hint.<clé>`
- **THEN** le composant affiche ce libellé et cette aide dans la langue de l'utilisateur

#### Scenario: Indication courte prioritaire
- **WHEN** un champ a à la fois `hint.<clé>` et `help.<clé>` dans le catalogue
- **THEN** le composant reçoit `hint.<clé>` en `helper`, et `help.<clé>` reste accessible par le panneau d'aide du champ

#### Scenario: Thème sombre
- **WHEN** l'utilisateur utilise un thème sombre ou personnalisé
- **THEN** les contrôles prennent les couleurs du thème sans règle CSS propre au dashboard

### Requirement: Délais saisis comme nombres avec unité
Les champs de délai (minutes ou secondes) SHALL être saisis avec le sélecteur de nombre de Home Assistant et l'unité du champ, et enregistrés comme nombre dans cette unité, sans conversion.

#### Scenario: Délai en secondes
- **WHEN** l'onglet de la chaudière centrale affiche le délai d'activation
- **THEN** il est saisi comme un nombre avec l'unité « s » et la valeur enregistrée est ce nombre

#### Scenario: Délai en minutes
- **WHEN** l'onglet principal affiche la durée d'un cycle
- **THEN** il est saisi comme un nombre avec l'unité « min » et les bornes du serveur

### Requirement: Messages, bandeaux et erreurs
Tout message affiché à l'utilisateur (erreur, avertissement, information, liste vide) SHALL utiliser `ha-alert` avec le type `error`, `warning` ou `info` correspondant, et rester annoncé aux technologies d'assistance.

#### Scenario: Catalogue périmé
- **WHEN** le catalogue des compléments n'a pas pu être rafraîchi
- **THEN** un message de type `warning` indique la date de la copie utilisée

#### Scenario: Échec d'un plugin
- **WHEN** le composant d'un plugin échoue à s'afficher
- **THEN** un message de type `error` donne l'identifiant de la contribution et la cause

#### Scenario: Erreur du serveur sur un champ
- **WHEN** le serveur refuse une valeur avec un code d'erreur
- **THEN** le texte traduit est affiché sur le champ, dans le contrôle ou juste sous lui

### Requirement: Confirmations par dialogue Home Assistant
Les confirmations (installation d'un complément, redémarrage de Home Assistant, abandon d'un brouillon non enregistré) SHALL utiliser un dialogue de Home Assistant (`ha-dialog` ou son dialogue de confirmation), avec un repli si le composant est absent. Le repli SHALL demander la confirmation avant de continuer.

#### Scenario: Redémarrage
- **WHEN** l'utilisateur demande le redémarrage de Home Assistant
- **THEN** un dialogue de Home Assistant demande la confirmation avant l'appel

#### Scenario: Quitter avec un brouillon
- **WHEN** l'utilisateur quitte une page avec des modifications non enregistrées
- **THEN** un dialogue de confirmation s'affiche, et l'annulation garde l'utilisateur sur la page

#### Scenario: Dialogue indisponible
- **WHEN** le composant de dialogue est absent
- **THEN** la confirmation passe par le repli et l'action n'a jamais lieu sans confirmation

### Requirement: Tableaux, cartes et listes
Les tableaux de données SHALL utiliser `ha-data-table`, ou `ha-card` avec une liste quand le tableau ne peut pas contenir les contrôles voulus. Les cartes et sections SHALL utiliser `ha-card`. Le menu de gauche, la liste des thermostats et le sélecteur de thermostat SHALL utiliser les listes, sélecteurs et boutons de Home Assistant, avec les liens (`href`) conservés.

#### Scenario: État des plugins
- **WHEN** la page d'état des plugins s'affiche
- **THEN** chaque plugin apparaît dans un tableau ou une carte de Home Assistant avec son état

#### Scenario: Carte de complément
- **WHEN** la page des compléments affiche un complément
- **THEN** il est dans un `ha-card`

#### Scenario: Navigation au clavier et lien
- **WHEN** l'utilisateur ouvre un thermostat de la liste avec le clavier ou un clic du milieu
- **THEN** le lien s'ouvre comme un lien normal et la navigation interne reste active pour un clic simple

#### Scenario: Éléments sans équivalent
- **WHEN** un élément n'a pas d'équivalent public dans Home Assistant (onglets de la barre haute, fil d'Ariane)
- **THEN** il reste en HTML avec un commentaire d'exception qui nomme le composant écarté

### Requirement: États de chargement et progression
Les états de chargement et la progression d'une installation SHALL utiliser un indicateur de progression de Home Assistant (`ha-spinner` ou `ha-circular-progress`, selon la version) avec un texte accessible.

#### Scenario: Catalogue en chargement
- **WHEN** le catalogue est en cours de lecture
- **THEN** un indicateur de progression et le texte de chargement s'affichent

#### Scenario: Installation en cours
- **WHEN** un complément s'installe
- **THEN** l'indicateur est visible avec le texte de l'étape en cours

### Requirement: Groupes de champs repliables
Un groupe de champs long SHALL être regroupé dans `ha-expansion-panel`. Un groupe qui contient un champ en erreur SHALL être ouvert.

#### Scenario: Erreur dans un groupe fermé
- **WHEN** le serveur refuse un champ d'un groupe replié
- **THEN** le groupe s'ouvre et l'erreur est visible

### Requirement: Fiche d'une entité affichée
Une entité affichée hors d'un sélecteur (valeur centrale en lecture seule, suggestion) SHALL ouvrir la fiche de l'entité dans Home Assistant par l'événement `hass-more-info` avec son identifiant.

#### Scenario: Clic sur une entité
- **WHEN** l'utilisateur clique sur une entité affichée
- **THEN** un événement `hass-more-info` avec `entityId` de cette entité est émis, et la fiche de Home Assistant s'ouvre

#### Scenario: Identifiant inconnu
- **WHEN** l'identifiant ne correspond à aucune entité
- **THEN** aucun événement n'est émis

### Requirement: Version minimale de Home Assistant
Le dashboard SHALL déclarer la version minimale de Home Assistant dont il utilise les composants et SHALL fonctionner, avec les replis de la spec, sur toute version qui ne les a pas tous.

#### Scenario: Composant récent absent
- **WHEN** un composant récent est absent de la version de Home Assistant
- **THEN** l'écran concerné utilise son repli et le reste du dashboard fonctionne

### Requirement: Contrôles hors configuration
Les contrôles de l'assistant de création, des filtres de la page Compléments, de la page de développement et des boutons d'action SHALL utiliser les composants de Home Assistant équivalents (`ha-selector`, `ha-textfield`, `ha-select`, `ha-switch`, `ha-button`, `ha-icon`). Les températures du tableau des presets SHALL être saisies avec des champs numériques compacts du dashboard, stylés par les variables du thème de Home Assistant, avec une justification en commentaire comme l'exige la règle du contrôle Home Assistant en priorité.

#### Scenario: Bouton d'action
- **WHEN** le dashboard affiche un bouton (créer, annuler, utiliser la suggestion)
- **THEN** il est dessiné avec `ha-button`

#### Scenario: Température de preset
- **WHEN** l'onglet des presets affiche une température
- **THEN** elle est saisie dans une case numérique compacte du tableau, avec l'unité de la température, les limites et le pas de l'entité

#### Scenario: Thème des cases
- **WHEN** l'utilisateur passe en thème sombre ou personnalisé
- **THEN** les cases du tableau prennent les couleurs de fond, de texte, de bordure et de focus du thème

### Requirement: Bouton d'aide d'un champ
Le bouton (i) qui ouvre l'aide détaillée d'un champ SHALL porter l'icône de Home Assistant et l'apparence d'un bouton d'icône du thème, avec un libellé accessible traduit qui nomme le champ, et SHALL respecter la cible tactile minimale sur écran étroit. Il SHALL être un bouton du dashboard, par exception à la règle du composant Home Assistant en priorité, parce que `ha-icon-button` ne transmet pas l'état du panneau.

#### Scenario: Libellé accessible
- **WHEN** un lecteur d'écran atteint le bouton (i) du champ « Durée de cycle »
- **THEN** il annonce un libellé du type « Aide : Durée de cycle » et l'état ouvert ou fermé du panneau

#### Scenario: Repli
- **WHEN** l'icône de Home Assistant est indisponible
- **THEN** le bouton affiche le caractère « i », avec le même libellé et le même comportement

### Requirement: Settings per underlying device
The settings that Versatile Thermostat stores as one value per underlying device SHALL be entered in one card per underlying device, titled with that device, in the order of the underlyings: the valve settings (opening and closing entities, minimum and maximum openings) and the synchronization entities of the device temperature. Each value SHALL use a Home Assistant control: an entity selector for one entity, an integer number selector in % for an opening.

#### Scenario: Thermostat over a climate with two devices
- **WHEN** the valve regulation tab of a thermostat over a climate with two underlying climates is shown
- **THEN** it shows two cards, each titled with its climate, each with an opening entity, a closing entity, a minimum opening and a maximum opening

#### Scenario: Thermostat over a valve
- **WHEN** the underlyings tab of a thermostat over a valve with three valves is shown
- **THEN** after the list of valves it shows three cards, each titled with its valve, each with a minimum and a maximum opening

#### Scenario: Synchronization of the device temperature
- **WHEN** the tab of the synchronization of the device temperature of a thermostat with two underlying climates is shown
- **THEN** it shows the option "Apply offset calibration" once, then two cards, each titled with its climate, each with its synchronization entity

#### Scenario: Synchronization entity follows the calibration option
- **WHEN** "Apply offset calibration" is checked, then unchecked
- **THEN** the label and hint of the entity of each card ask first for the calibration offset entity of the device, then for its entity that takes an outside temperature

#### Scenario: No separator typed
- **WHEN** the administrator enters a minimum opening of a valve
- **THEN** the field accepts an integer only, and the user never types a separator between the values of several valves

#### Scenario: Underlying added
- **WHEN** the administrator adds an underlying device
- **THEN** a new empty card for that device appears after the others in each of these tabs, without changing the values of the other cards

#### Scenario: No underlying yet
- **WHEN** one of these tabs is shown for a thermostat that has no underlying device yet
- **THEN** it says that the underlyings must be chosen first, instead of the cards

### Requirement: Stored format of the per-device settings
The values proposed to the draft SHALL keep the format of Versatile Thermostat: entity lists in the order of the underlyings, and the minimum and maximum openings as integers separated by commas in the order of the underlyings. No list saved to Versatile Thermostat SHALL contain an empty position.

#### Scenario: Opening entities
- **WHEN** the administrator picks an opening entity on the second card
- **THEN** the draft holds that entity at the second position of `opening_degree_entity_ids`

#### Scenario: Synchronization entities
- **WHEN** the administrator picks a synchronization entity on the second card
- **THEN** the draft holds that entity at the second position of `sync_entity_ids`

#### Scenario: Openings
- **WHEN** the administrator sets the minimum openings of three valves to 20, 25 and 30
- **THEN** the draft holds `min_opening_degrees` as `20,25,30`

#### Scenario: Empty card between filled ones
- **WHEN** the minimum opening is set on the first and third cards and left empty on the second
- **THEN** the draft holds 0, the default of Versatile Thermostat, at the second position

#### Scenario: Empty maximum between filled ones
- **WHEN** the maximum opening is set on the first and third cards and left empty on the second
- **THEN** the draft holds the maximum of the second valve entity (100 when it is unknown) at the second position

#### Scenario: Trailing empty cards
- **WHEN** only the first card has a maximum opening
- **THEN** the draft holds that single value, and Versatile Thermostat applies its default to the other valves

#### Scenario: No value at all
- **WHEN** every card leaves the minimum opening empty
- **THEN** the draft holds an empty `min_opening_degrees`

#### Scenario: Opening entity missing on a card
- **WHEN** the administrator saves while the first of two cards has no opening entity
- **THEN** the save is refused with the error "valve_regulation_nb_entities_incorrect" on the opening entities, and the configuration is not changed

#### Scenario: Synchronization entity missing on a card
- **WHEN** the administrator saves while the second of two cards has no synchronization entity
- **THEN** the save is refused with the error "sync_device_internal_temp_nb_entities_incorrect" on the synchronization entities, and the configuration is not changed

### Requirement: Closing entities on every card or on none
The closing entities SHALL be set either on every card or on none. When only some cards have one, the tab SHALL show an error that asks for a closing entity on every device or on none, and the save SHALL be refused without calling Versatile Thermostat.

#### Scenario: No closing entity
- **WHEN** no card has a closing entity
- **THEN** the draft holds no closing entity and no error is shown

#### Scenario: Some closing entities
- **WHEN** one card out of two has a closing entity
- **THEN** the error is shown in the tab and the card without a closing entity is marked

#### Scenario: Save refused
- **WHEN** the administrator saves with a closing entity on one card out of two
- **THEN** the save is refused with the error "valve_regulation_nb_entities_incorrect" on the closing entities, and the configuration is not changed

### Requirement: Per-device settings that cannot be read
A stored per-device value that the cards cannot read (an opening that is not an integer, or more values than devices) SHALL be shown as it is, without being lost or rewritten, until the administrator changes it.

#### Scenario: Decimal value
- **WHEN** the stored `min_opening_degrees` is `5.5`
- **THEN** the tab shows `5.5` in a Home Assistant text field, and the draft is not changed while the administrator does not edit it

#### Scenario: More values than devices
- **WHEN** the stored `max_opening_degrees` has three values for two devices
- **THEN** the third value is shown in an extra card without a device, which the administrator can clear

#### Scenario: More entities than devices
- **WHEN** the stored opening or synchronization entities are more than the underlying devices
- **THEN** the extra entities are shown in extra cards without a device, which the administrator can clear

### Requirement: Predefined attribute of the common actions
For the actions `climate.set_hvac_mode`, `climate.set_preset_mode`, `climate.set_temperature`, `select.select_option` and `input_select.select_option`, the dashboard SHALL set the attribute of the command itself and SHALL draw its value with a control that offers what the device of the command accepts. The administrator SHALL NOT type the attribute nor the separator between the attribute and the value.

#### Scenario: Option of a select
- **WHEN** the administrator picks the action `select_option` for a `select` underlying whose options are `comfort`, `eco` and `frost`
- **THEN** the dashboard offers these three options as the value, and picking `comfort` stores `select_option/option:comfort`

#### Scenario: HVAC mode of a climate
- **WHEN** the administrator picks the action `set_hvac_mode` for a `climate` underlying whose HVAC modes are heat and off
- **THEN** the dashboard offers these two modes as the value, and picking heat stores `set_hvac_mode/hvac_mode:heat`

#### Scenario: Preset of a climate
- **WHEN** the administrator picks the action `set_preset_mode` for a `climate` underlying
- **THEN** the dashboard offers the presets of that device as the value, and stores `set_preset_mode/preset_mode:<preset>`

#### Scenario: Temperature of a climate
- **WHEN** the administrator picks the action `set_temperature` for a `climate` underlying
- **THEN** the value is a number within the minimum and maximum temperatures of that device, and entering 19 stores `set_temperature/temperature:19`

#### Scenario: Value that the device does not list
- **WHEN** the stored value of a predefined attribute is not among the values that the device offers, or the device is unavailable
- **THEN** the value is shown and kept, and the administrator can still enter a value of their own

#### Scenario: Action changed
- **WHEN** the administrator picks another action for a command
- **THEN** the attribute and the value of the previous action are cleared

### Requirement: Free attribute and value of the other actions
For an action that has no predefined attribute, the attribute and the value of a command SHALL be two separate text fields, joined by the dashboard as `attribute:value`. The value field SHALL be available only once an attribute is entered, and neither field SHALL accept a character that would make the command unreadable by Versatile Thermostat.

#### Scenario: Attribute and value entered
- **WHEN** the administrator picks the action `set_fan_mode` for a `climate` underlying, types `fan_mode` as the attribute, then `low` as the value
- **THEN** the draft holds `set_fan_mode/fan_mode:low`

#### Scenario: No value yet
- **WHEN** the administrator has typed an attribute and no value
- **THEN** the draft holds `service_name/attribute`, and the attribute stays shown

#### Scenario: Attribute cleared
- **WHEN** the administrator clears the attribute of a command that has a value
- **THEN** the value is cleared too and the draft holds the action alone

#### Scenario: Separator or space typed
- **WHEN** the administrator types a space, a `/` or a `:` in the attribute, or a space in the value
- **THEN** the character is not entered

### Requirement: Controls of a command that stay the same while typing
The controls of a command SHALL NOT be replaced while the administrator edits that command: the choice between the structured controls and the raw text field SHALL be made from the value read when the row is first shown, and a row shown as raw text SHALL stay raw text until the draft is saved or discarded or the thermostat changes.

#### Scenario: Typing an attribute and its value
- **WHEN** the administrator types `fan_mode` in the attribute field, then `low` in the value field
- **THEN** each field keeps the focus while it is typed in and no control of the row is replaced

#### Scenario: Raw text that becomes readable
- **WHEN** a command shown as raw text becomes readable while the administrator types in it
- **THEN** the raw text field stays and keeps the focus

#### Scenario: Draft discarded
- **WHEN** the administrator discards the draft after editing a raw command into a readable one
- **THEN** the rows are drawn again from the stored values

### Requirement: Services of the central boiler
A service of the central boiler SHALL be read into an entity, an action of the domain of that entity, an attribute and a value, and SHALL be stored as `entity_id/domain.action[/attribute:value]`, with the domain in the action, as Versatile Thermostat requires. The entity SHALL stay chosen while no action is chosen yet.

#### Scenario: Stored service read
- **WHEN** the activation service of the boiler is `input_boolean.boiler/input_boolean.turn_on`
- **THEN** the entity selector shows `input_boolean.boiler`, the action list offers the actions of `input_boolean` with `turn_on` selected, and saving without a change stores the same text

#### Scenario: Service entered
- **WHEN** the administrator picks the entity `climate.boiler`, the action `set_temperature` and the temperature 21
- **THEN** the draft holds `climate.boiler/climate.set_temperature/temperature:21`

#### Scenario: Entity chosen before its action
- **WHEN** the administrator picks an entity and no action yet
- **THEN** the entity stays shown and the action list offers the actions of its domain

#### Scenario: Entity of another domain
- **WHEN** the administrator replaces the entity by one of another domain
- **THEN** the action, the attribute and the value are cleared

#### Scenario: Action of another domain
- **WHEN** a stored service calls an action of another domain than its entity, such as `switch.boiler/homeassistant.turn_on`
- **THEN** the action stays selected with the warning that the device does not offer it, and the service is stored unchanged

#### Scenario: Template value
- **WHEN** the value of a stored service is a Home Assistant template
- **THEN** the service is shown as it is in a text field, without being lost or rewritten

#### Scenario: Attribute without a value
- **WHEN** a service of the boiler has an attribute and no value
- **THEN** the row shows an error that Versatile Thermostat requires a value for the attribute

### Requirement: Notes on a command that Versatile Thermostat cannot use fully
The row of a command SHALL tell the administrator when the value of its command cannot be a state of its device, so that Versatile Thermostat cannot tell from that state whether the device is on. The row of a command of an underlying SHALL show an error when its value contains a space, which the format of Versatile Thermostat does not accept for these commands.

#### Scenario: Command whose value is not a state of the device
- **WHEN** the on command of a `climate` underlying is `set_temperature/temperature:19` or `set_preset_mode/preset_mode:comfort`
- **THEN** the row shows a note that Versatile Thermostat sends the command but cannot tell from the state of the device whether it is on

#### Scenario: Option with a space
- **WHEN** the administrator picks an option of a `select` that contains a space, such as `Comfort plus`
- **THEN** the row shows an error that Versatile Thermostat does not accept a space in the value
