# dashboard-panel Specification

## Purpose
Fournir l'entrée "Versatile Thermostat" dans Home Assistant, qui héberge la configuration et la supervision des thermostats Versatile Thermostat avec l'apparence du thème actif de Home Assistant.

## Requirements

### Requirement: Entrée dans le menu latéral
L'extension SHALL ajouter au menu latéral de Home Assistant un élément intitulé "Versatile Thermostat" qui ouvre le dashboard.

#### Scenario: Affichage du menu
- **WHEN** l'extension est installée et chargée
- **THEN** l'élément "Versatile Thermostat" apparaît dans le menu latéral et ouvre le dashboard au clic

#### Scenario: Utilisateur non administrateur
- **WHEN** un utilisateur non administrateur ouvre Home Assistant
- **THEN** l'élément n'est pas affiché

### Requirement: Onglets supérieurs
Le dashboard SHALL afficher en haut une barre d'onglets : Dashboard et Thermostats à gauche, puis les onglets de plugins, et Configuration sous forme d'une icône de roue crantée sans texte, seule à l'extrémité droite. L'icône Configuration SHALL avoir le nom accessible "Configuration" et une info-bulle.

#### Scenario: Barre par défaut
- **WHEN** l'utilisateur ouvre le dashboard sans plugin tiers
- **THEN** la barre contient Dashboard, Thermostats et VT Compléments à gauche et la roue crantée à droite

#### Scenario: Onglet de plugin
- **WHEN** un plugin contribue un onglet supérieur
- **THEN** il apparaît après les onglets natifs et avant la roue crantée

#### Scenario: Onglet actif
- **WHEN** l'utilisateur ouvre une page d'un onglet
- **THEN** cet onglet est visuellement actif

### Requirement: Menu de gauche
Un onglet supérieur qui a des entrées SHALL afficher à gauche un menu construit par les contributions. Le menu SHALL défiler verticalement quand il dépasse la hauteur disponible, sans faire défiler le reste de la page. L'entrée courante SHALL être mise en évidence, et les contributions masquées ne SHALL pas apparaître. Les entrées de configuration SHALL afficher leur statut à droite de leur titre, dans le menu comme dans le tiroir sur mobile.

#### Scenario: Menu plus long que l'écran
- **WHEN** le menu contient plus d'entrées que la hauteur de la fenêtre ne permet d'en afficher
- **THEN** il défile seul et l'entrée courante reste accessible

#### Scenario: Entrée masquée
- **WHEN** la condition de visibilité d'une entrée est fausse
- **THEN** l'entrée n'apparaît pas dans le menu

#### Scenario: Statut dans le tiroir
- **WHEN** le menu d'un thermostat est ouvert en tiroir sur un écran de 375 px de large
- **THEN** chaque entrée de configuration affiche son statut sans que le titre déborde

### Requirement: Fil d'ariane
Le dashboard SHALL afficher sous les onglets un fil d'ariane composé de l'onglet supérieur, du thermostat sélectionné le cas échéant, puis du titre de l'entrée courante. Chaque segment sauf le dernier SHALL être cliquable.

#### Scenario: Section d'un thermostat
- **WHEN** l'utilisateur ouvre la section TPI du thermostat Salon
- **THEN** le fil d'ariane affiche "Thermostats > Salon > TPI"

#### Scenario: Section de configuration générale
- **WHEN** l'utilisateur ouvre la section Window de la configuration générale
- **THEN** le fil d'ariane affiche "Configuration > Window"

#### Scenario: Section d'une création
- **WHEN** l'utilisateur ouvre la section TPI pendant la création d'un thermostat
- **THEN** le fil d'ariane affiche "Thermostats > Nouveau thermostat > TPI", et le segment "Nouveau thermostat" ouvre l'écran de choix du type

#### Scenario: Écran de choix du type
- **WHEN** l'utilisateur ouvre l'écran de choix du type de la création d'un thermostat
- **THEN** le fil d'ariane affiche "Thermostats > Nouveau thermostat", et la page n'a pas de menu de sections

#### Scenario: Navigation par le fil d'ariane
- **WHEN** l'utilisateur clique sur le segment "Thermostats"
- **THEN** la liste des thermostats est affichée

### Requirement: Itinéraires et liens directs
Chaque page du dashboard SHALL avoir un itinéraire propre dans l'URL du panel, et l'historique du navigateur SHALL fonctionner. Un itinéraire inconnu SHALL ouvrir la page par défaut de son onglet avec un message.

#### Scenario: Rechargement de la page
- **WHEN** l'utilisateur recharge le navigateur sur la section TPI du thermostat Salon
- **THEN** la même section du même thermostat est affichée

#### Scenario: Itinéraire inconnu
- **WHEN** l'URL désigne une page qui n'existe pas ou n'est plus disponible
- **THEN** la page par défaut de l'onglet est affichée avec un message d'explication

#### Scenario: Adresse du choix du type
- **WHEN** l'utilisateur ouvre l'adresse `/thermostats/new`, sans section
- **THEN** l'écran de choix du type est affiché, avec le brouillon de création en cours s'il existe, sinon avec un brouillon nouveau

#### Scenario: Section d'une création
- **WHEN** l'utilisateur ouvre l'adresse de la section Avancé d'une création de thermostat, directement ou par l'historique
- **THEN** la section Avancé d'une création est affichée, avec le brouillon de création en cours s'il existe, sinon avec un brouillon nouveau

#### Scenario: Section absente de la création
- **WHEN** l'URL désigne une section qui ne fait pas partie de la création, comme les presets
- **THEN** la première section de la création, Principal, est affichée avec un message d'explication

### Requirement: Onglet Dashboard
L'onglet Dashboard SHALL ouvrir par défaut la page Overview, qui affiche les widgets `global_widget`. Son menu SHALL lister cette page puis les pages `global_page`.

#### Scenario: Ouverture du dashboard
- **WHEN** l'utilisateur ouvre l'onglet Dashboard
- **THEN** la page Overview s'affiche avec les widgets globaux et le menu liste les pages globales

### Requirement: Onglet Thermostats
L'onglet Thermostats SHALL afficher par défaut la liste des thermostats en pleine largeur, sans menu de gauche. Après sélection d'un thermostat, son menu SHALL commencer par un sélecteur de thermostat, puis la vue d'ensemble (widgets `thermostat_widget`), puis les entrées `thermostat_config`.

#### Scenario: Liste
- **WHEN** l'utilisateur ouvre l'onglet Thermostats
- **THEN** la liste s'affiche en pleine largeur sans menu

#### Scenario: Sélection
- **WHEN** l'utilisateur sélectionne un thermostat
- **THEN** le menu affiche le sélecteur, la vue d'ensemble puis les sections de configuration

#### Scenario: Changement de thermostat
- **WHEN** l'utilisateur change de thermostat dans le sélecteur alors que la section TPI est ouverte
- **THEN** la section TPI du nouveau thermostat est ouverte si elle existe pour lui

#### Scenario: Section absente pour le nouveau thermostat
- **WHEN** la section ouverte n'existe pas pour le nouveau thermostat
- **THEN** la vue d'ensemble du nouveau thermostat est ouverte

### Requirement: Onglet Configuration
L'icône Configuration SHALL ouvrir un menu en trois groupes : « Paramètres généraux » et « Fonctionnalités » (sections de la configuration générale), puis « Dashboard » (état des plugins et mode développement), suivis des entrées de plugins qui ciblent cet onglet.

#### Scenario: Menu de configuration
- **WHEN** l'utilisateur ouvre la configuration
- **THEN** le menu affiche le groupe « Paramètres généraux », puis le groupe « Fonctionnalités », puis le groupe « Dashboard »

### Requirement: Affichage sur mobile
Sur un écran étroit, le menu de gauche SHALL devenir un tiroir ouvert par un bouton, la barre d'onglets supérieurs SHALL défiler horizontalement en gardant la roue crantée visible, et le fil d'ariane SHALL se limiter à ses deux derniers segments. Le titre du dashboard SHALL alors ne pas être affiché, tout en restant accessible aux lecteurs d'écran, et l'en-tête SHALL tenir sur une ligne : le bouton du menu de Home Assistant, les onglets supérieurs, puis la roue crantée.

#### Scenario: Écran étroit
- **WHEN** la largeur de la fenêtre est inférieure au seuil mobile
- **THEN** le menu est replié dans un tiroir, la roue crantée reste visible et le fil d'ariane affiche au plus deux segments

#### Scenario: Ouverture du tiroir
- **WHEN** l'utilisateur appuie sur le bouton du menu
- **THEN** le tiroir s'ouvre et se referme après le choix d'une entrée

#### Scenario: Titre masqué
- **WHEN** le dashboard est affiché sur un écran de 375 px de large, avec les onglets Dashboard, Thermostats et VT Compléments
- **THEN** le titre n'est pas affiché, les onglets occupent toute la place entre le bouton du menu de Home Assistant et la roue crantée, et un lecteur d'écran annonce toujours le titre

#### Scenario: Titre sur grand écran
- **WHEN** la largeur de la fenêtre est supérieure au seuil mobile
- **THEN** le titre est affiché à gauche des onglets, comme avant

#### Scenario: Onglets hors de l'écran
- **WHEN** les onglets supérieurs ne tiennent pas tous sur la largeur de l'écran
- **THEN** un indice visuel signale, du côté concerné, que la barre peut défiler

#### Scenario: Onglet actif visible
- **WHEN** l'onglet actif est hors de la partie visible de la barre, par exemple après l'ouverture d'un lien direct
- **THEN** la barre défile pour l'afficher

### Requirement: Contexte transmis aux contributions
Chaque contribution SHALL recevoir l'objet `hass` de Home Assistant et l'indication `narrow`, vraie quand le dashboard est affiché en mode étroit. Les contributions par thermostat SHALL aussi recevoir l'identifiant du thermostat concerné.

#### Scenario: Contribution par thermostat
- **WHEN** un widget `thermostat_widget` est affiché pour un thermostat
- **THEN** il reçoit l'identifiant de ce thermostat et l'objet `hass`

#### Scenario: Indication d'écran étroit
- **WHEN** une contribution de n'importe quel hook, configuration comprise, est affichée sur un écran étroit
- **THEN** elle reçoit `narrow` à vrai, et à faux sur un écran large ; la valeur change sans rechargement quand la largeur franchit le seuil

### Requirement: Thème hérité de Home Assistant
Le dashboard SHALL utiliser les variables de thème de Home Assistant (couleurs, polices, modes clair et sombre) pour son apparence, sans valeur de couleur propre figée.

#### Scenario: Changement de thème
- **WHEN** l'utilisateur sélectionne un autre thème Home Assistant
- **THEN** le dashboard reflète les couleurs du nouveau thème sans rechargement manuel de la page

#### Scenario: Mode sombre
- **WHEN** le thème actif de Home Assistant est en mode sombre
- **THEN** le dashboard s'affiche en mode sombre

### Requirement: Dashboard sans plugin tiers
Le dashboard SHALL fonctionner avec les seuls plugins natifs, quand aucun plugin UI tiers n'est enregistré.

#### Scenario: Aucun plugin tiers
- **WHEN** la liste de chargement ne contient que les plugins natifs
- **THEN** le dashboard affiche les éléments du cœur sans erreur

### Requirement: Dépendance à Versatile Thermostat
Le `manifest.json` de l'extension SHALL déclarer la dépendance à l'intégration `versatile_thermostat`. Home Assistant ne SHALL donc charger l'extension que lorsque Versatile Thermostat est chargé.

#### Scenario: Versatile Thermostat absent
- **WHEN** l'intégration Versatile Thermostat n'est pas installée ou n'a pas démarré
- **THEN** Home Assistant ne charge pas l'extension, journalise la dépendance manquante et n'affiche pas l'élément "Versatile Thermostat"

#### Scenario: Versatile Thermostat présent
- **WHEN** l'intégration Versatile Thermostat est chargée
- **THEN** l'extension est chargée et l'élément "Versatile Thermostat" apparaît

### Requirement: Absence de thermostat
Le dashboard SHALL afficher un message explicite s'il n'existe aucun thermostat Versatile Thermostat.

#### Scenario: Aucun thermostat
- **WHEN** aucun thermostat Versatile Thermostat n'est configuré
- **THEN** le dashboard affiche un message indiquant qu'aucun thermostat n'est disponible

### Requirement: Accès au menu de Home Assistant sur mobile
Quand Home Assistant indique au panneau un affichage étroit, le dashboard SHALL afficher, en tête de son en-tête, le bouton standard qui ouvre le menu latéral de Home Assistant. Sur un écran large, ce bouton SHALL ne pas apparaître.

#### Scenario: Quitter le dashboard depuis un téléphone
- **WHEN** un administrateur ouvre le dashboard sur un téléphone et appuie sur le bouton du menu de Home Assistant
- **THEN** le menu latéral de Home Assistant s'ouvre et permet d'aller sur une autre page

#### Scenario: Écran large
- **WHEN** le menu latéral de Home Assistant est visible à côté du dashboard
- **THEN** le dashboard n'affiche pas ce bouton

### Requirement: Tiroir du menu sur mobile
Le tiroir du menu de gauche SHALL couvrir toute la hauteur sous l'en-tête et SHALL assombrir le reste de la page. Il SHALL se fermer au toucher de la zone assombrie, à la touche Échap et après le choix d'une entrée. À l'ouverture, le focus SHALL aller dans le tiroir ; à la fermeture, il SHALL revenir sur le bouton qui l'a ouvert.

#### Scenario: Fermeture par la zone assombrie
- **WHEN** le tiroir est ouvert et l'utilisateur touche la page assombrie
- **THEN** le tiroir se ferme sans changer de page

#### Scenario: Navigation au clavier
- **WHEN** le tiroir est ouvert et l'utilisateur appuie sur Échap
- **THEN** le tiroir se ferme et le focus revient sur le bouton du menu

#### Scenario: Menu plus haut que l'écran
- **WHEN** le menu du tiroir a plus d'entrées que la hauteur de l'écran ne peut en montrer
- **THEN** le tiroir défile seul, sans faire défiler la page

### Requirement: Cibles tactiles
Sur un écran étroit, chaque contrôle interactif du cadre du dashboard et de ses pages natives (boutons, entrées de menu, onglets, liens du fil d'ariane, champs, listes déroulantes, cases et boutons radio avec leur libellé) SHALL offrir une zone de toucher d'au moins 44 px de haut.

#### Scenario: Filtres du catalogue des compléments
- **WHEN** le catalogue des compléments est affiché sur un écran de 375 px de large
- **THEN** chaque champ de recherche, liste de filtre et bouton offre une zone de toucher d'au moins 44 px de haut

#### Scenario: Choix du type dans l'assistant de création
- **WHEN** l'écran de choix du type de la création d'un thermostat est affiché sur un écran étroit
- **THEN** toucher le libellé d'un type de thermostat le sélectionne, et la zone de chaque choix fait au moins 44 px de haut

### Requirement: Aucun débordement horizontal sur mobile
Sur un écran de 360 px de large ou plus, aucune page native du dashboard SHALL ne déborder horizontalement : les textes longs (adresses, identifiants d'entité, noms de dépôt) SHALL passer à la ligne, et un contenu qui ne peut pas se réduire, comme un tableau, SHALL défiler dans son propre cadre. Seule la barre des onglets supérieurs défile horizontalement.

#### Scenario: Détail d'un complément
- **WHEN** la page de détail d'un complément dont l'adresse du dépôt est longue est affichée sur un écran de 375 px de large
- **THEN** l'adresse passe à la ligne et la page n'a pas de barre de défilement horizontale

#### Scenario: Toutes les pages natives
- **WHEN** chaque page native (Dashboard, liste et configuration des thermostats, assistant de création, configuration générale, Plugins, Développement, catalogue et détail des compléments) est affichée sur un écran de 360 px de large
- **THEN** aucun élément de la page ne dépasse la largeur de l'écran

### Requirement: Zones sûres des écrans à encoche
Le cadre du dashboard SHALL respecter les marges de zone sûre que l'application Home Assistant ou le navigateur indique (encoche, barre de navigation du système), pour que l'en-tête, le tiroir et le bas de la page, avec les actions de la dernière carte, restent visibles et utilisables.

#### Scenario: Téléphone avec encoche
- **WHEN** le dashboard est ouvert dans l'application Home Assistant sur un téléphone dont l'écran a une encoche ou une barre de navigation système
- **THEN** aucun contrôle de l'en-tête n'est sous l'encoche, et en bas de la page les actions de la dernière carte peuvent être amenées au-dessus de la barre de navigation du système

### Requirement: Tuiles des thermostats
La liste de l'onglet Thermostats SHALL présenter chaque thermostat par une tuile qui montre son nom, l'icône de son type, la température de la pièce et la consigne, l'action en cours (chauffe, refroidissement, repos, arrêt) et le preset actif, lus en direct dans l'état de son entité climate. Dans la liste par étage, la tuile SHALL aussi montrer le nom de la pièce du thermostat. Une tuile « Nouveau thermostat » SHALL ouvrir la page de création. Les tuiles SHALL passer à la ligne selon la largeur disponible.

#### Scenario: Tuiles par pièce
- **WHEN** la liste est regroupée par pièce
- **THEN** chaque groupe de pièce présente ses thermostats en tuiles, et le choix « Par nom » présente toutes les tuiles triées par nom

#### Scenario: Tuiles par étage
- **WHEN** la liste est regroupée par étage
- **THEN** chaque groupe d'étage présente ses thermostats en tuiles, et chaque tuile indique le nom de sa pièce, en direct quand la pièce est renommée

#### Scenario: Nouveau thermostat
- **WHEN** l'administrateur choisit la tuile « Nouveau thermostat », en fin de liste
- **THEN** la page de création d'un thermostat s'ouvre

#### Scenario: État en direct
- **WHEN** la température de la pièce d'un thermostat change dans Home Assistant
- **THEN** sa tuile affiche la nouvelle température sans rechargement

#### Scenario: Thermostat qui chauffe
- **WHEN** l'action de l'entité climate d'un thermostat est « chauffe »
- **THEN** sa tuile l'indique par un texte et une pastille de la couleur de chauffe du thème

#### Scenario: Entité indisponible
- **WHEN** l'entité climate d'un thermostat est indisponible ou introuvable
- **THEN** la tuile affiche le nom, le type et la mention « indisponible », et reste cliquable

#### Scenario: Téléphone
- **WHEN** la liste est affichée sur un écran de 360 px de large
- **THEN** les tuiles occupent la largeur de l'écran, une par ligne, sans débordement horizontal

### Requirement: Page Overview sans widget visible
Quand aucun widget global n'est visible, la page Overview SHALL afficher un message traduit qui explique qu'aucune information n'est disponible (aucun thermostat, pas de configuration centrale) au lieu d'une page blanche.

#### Scenario: Aucun widget
- **WHEN** aucun thermostat n'existe et qu'il n'y a pas de configuration centrale
- **THEN** la page Overview affiche le message d'absence d'information

#### Scenario: Au moins un widget
- **WHEN** au moins un widget global est visible
- **THEN** le message n'est pas affiché

### Requirement: Consistent interactive surfaces
Panel controls SHALL use a consistent theme-derived surface treatment for rest, hover, focus, active, and disabled states. The treatment SHALL remain usable with custom Home Assistant themes and SHALL not change navigation behavior.

#### Scenario: Interactive tile rest state
- **WHEN** a thermostat tile or plugin card is shown
- **THEN** it uses the shared card surface, radius, border or theme-owned shadow, and readable primary and secondary text

#### Scenario: Hover and keyboard focus
- **WHEN** a pointer or keyboard reaches an interactive tile or control
- **THEN** the element has a visible accent and a focus indicator that remains distinct from its rest state

#### Scenario: Active tab or menu entry
- **WHEN** a top tab or side-menu entry is active
- **THEN** the active item has a clear theme-derived accent without moving, replacing, or hiding its label

#### Scenario: Disabled control
- **WHEN** a control is unavailable or disabled
- **THEN** it is visually muted and remains distinguishable from a normal resting control

### Requirement: Thermostat tile alert and safety highlight
When a thermostat has one or more active alerts, its tile in the Thermostats tab SHALL highlight the card with a visible severity-colored border and display a list of the active alerts, each with an icon and translated text. Critical alerts (safety mode, heating failure, cooling failure, unavailable equipment) SHALL use error severity, warning alerts (load shedding, not ready, plugin inhibition) SHALL use warning severity, and error severity SHALL prevail on the border when both are active.

#### Scenario: Thermostat in safety mode
- **WHEN** a thermostat has `safety_detected` in `specific_states.messages` or `safety_manager.safety_state` set to `on`
- **THEN** its tile displays an error-colored border and lists the safety mode alert with an icon and translated text, and remains clearly visible without muted opacity even when `hvac_mode` is `off`

#### Scenario: Thermostat with heating or cooling failure
- **WHEN** a thermostat reports `heating_failure_state` or `cooling_failure_state` equal to `on` in `heating_failure_detection_manager`
- **THEN** its tile displays an error-colored border and lists the heating failure or cooling failure alert with an icon and translated text

#### Scenario: Thermostat with unavailable equipment
- **WHEN** a thermostat reports `underlying_unavailable` in `specific_states.messages` or a non-empty `unavailable_underlying_entities` list
- **THEN** its tile displays an error-colored border and lists the unavailable equipment alert with an icon and translated text

#### Scenario: Thermostat with warning-only alert
- **WHEN** a thermostat reports only warning alerts such as `overpowering_detected`, `is_ready` false (`not_initialized`), or `inhibition.inhibited` true
- **THEN** its tile displays a warning-colored border and lists each active warning with an icon and translated text

#### Scenario: Mixed critical and warning alerts
- **WHEN** a thermostat has both a critical alert (such as safety mode or heating failure) and a warning alert (such as load shedding)
- **THEN** the tile border uses the error color and the tile lists every active alert with its own icon, severity tone, and translated text

#### Scenario: Informational messages do not trigger tile alerts
- **WHEN** a thermostat has only informational messages in `specific_states.messages` (such as `target_temp_window_eco` or `target_temp_activity_detected`)
- **THEN** the tile shows no alert border and no alert list

#### Scenario: Appearances, themes, and narrow screens
- **WHEN** a thermostat tile in alert is rendered in either the `vtherm` or `home-assistant` appearance, in light or dark theme, or at 360 px width
- **THEN** its severity border and alert items stay legible using theme/palette variables, wrap without horizontal overflow, and expose an accessible alert indicator rather than relying on color alone

### Requirement: Compact thermostat tile states
Thermostat tiles SHALL keep the existing live name, type, temperature, action, preset, and unavailable information while presenting active states with restrained visual emphasis and active alerts with clear severity-coded emphasis and explicit alert items.

#### Scenario: Heating or cooling tile
- **WHEN** a thermostat climate entity reports heating or cooling
- **THEN** the tile keeps the action text and uses the shared active or semantic accent only as a secondary signal

#### Scenario: Alert tile
- **WHEN** a thermostat is in an active alert or unavailable state
- **THEN** the tile shows translated text and an icon or status indicator in addition to any severity border or accent color

#### Scenario: Mobile thermostat tile
- **WHEN** the thermostat list is displayed at 360 px
- **THEN** the tile uses the same one-column layout and no fixed-width decorative elements that cause overflow

### Requirement: Minimal action and notice styling
Action cards and notices SHALL use compact theme-derived surfaces and retain clear primary and secondary actions. The styling SHALL preserve safe-area, drawer, breadcrumb, and mobile touch-target behavior.

#### Scenario: Save and discard actions
- **WHEN** draft save actions are displayed
- **THEN** the primary action is visually stronger than secondary and discard actions while labels and disabled states remain explicit

#### Scenario: Notice or warning
- **WHEN** a dashboard notice or warning is displayed
- **THEN** it uses the shared warning surface and remains readable in light and dark themes

#### Scenario: Narrow action footer
- **WHEN** the last card's actions are shown above a phone navigation bar
- **THEN** the action surface remains above the safe area and does not introduce horizontal overflow

### Requirement: VTherm color appearance
The dashboard SHALL offer two appearances: the VTherm appearance, selected by default, and the Home Assistant appearance. The VTherm appearance SHALL draw its accents from the VTherm palette while keeping the text, divider and radius values of the Home Assistant theme.

#### Scenario: First visit
- **WHEN** a user opens the dashboard and has never chosen an appearance
- **THEN** the dashboard renders in the VTherm appearance

#### Scenario: Return to the Home Assistant theme
- **WHEN** the user selects the Home Assistant appearance
- **THEN** every surface and accent is derived from the Home Assistant theme only, with no VTherm color left

#### Scenario: Light and dark themes
- **WHEN** the VTherm appearance is active in a light theme, or in a dark theme
- **THEN** text stays readable on every surface and no background or text color is fixed by the dashboard

### Requirement: Appearance setting in the configuration menu
The Configuration menu SHALL list an Appearance entry in the group "Paramètres généraux". The entry SHALL open a page where the user chooses between the VTherm appearance and the Home Assistant appearance, shows which one is active in text, and has an accessible name that says what it changes.

#### Scenario: Entry in the menu
- **WHEN** the user opens the configuration
- **THEN** the group "Paramètres généraux" lists an Appearance entry

#### Scenario: Choosing an appearance
- **WHEN** the user selects an appearance on the Appearance page
- **THEN** the whole panel repaints in that appearance with no reload, and the page shows the selected appearance

#### Scenario: Direct link
- **WHEN** the user opens the direct link of the Appearance page
- **THEN** the page is displayed with the current appearance selected

#### Scenario: Persisted choice
- **WHEN** the user reloads the dashboard after choosing an appearance
- **THEN** the dashboard renders in that appearance, as before this change

### Requirement: Top bar without appearance control
The top bar SHALL NOT hold the appearance selection. Its right zone SHALL hold the configuration gear only, so that the top tabs keep all the width between the Home Assistant menu button and the gear.

#### Scenario: Wide screen
- **WHEN** the top bar is displayed on a wide screen
- **THEN** no appearance control appears in it, and the configuration gear is at the end of the bar

#### Scenario: Narrow screen
- **WHEN** the dashboard is displayed at 360 px with the tabs Dashboard, Thermostats and a plugin tab
- **THEN** every tab is visible or reachable by scrolling, the gear stays visible, and no tab is hidden by another control

#### Scenario: Existing choice kept
- **WHEN** a user who chose the Home Assistant appearance before this change opens the dashboard
- **THEN** the dashboard renders in the Home Assistant appearance

### Requirement: Persisted appearance choice
The dashboard SHALL remember the appearance that the user chose across reloads and SHALL fall back to the VTherm appearance when no valid choice is stored.

#### Scenario: Reload
- **WHEN** the user reloads the dashboard after choosing an appearance
- **THEN** the dashboard renders in that appearance

#### Scenario: Stored value unavailable
- **WHEN** the browser refuses storage access, or holds an unknown value
- **THEN** the dashboard renders in the VTherm appearance and stays usable

### Requirement: Instant thermostat state read
A thermostat tile SHALL show `hvac_mode` on its top border and `hvac_action` in its background. When an active alert is present, the alert severity border SHALL highlight the tile and cancel any muted `off` opacity. Heating, cooling, idle, off, alert, and unavailable SHALL be distinguishable at a glance, and color SHALL NOT be the only cue.

#### Scenario: Heating
- **WHEN** a thermostat reports the heat mode and the heating action
- **THEN** its top border is orange, its background carries the heating tint, and it still shows its action as text

#### Scenario: Cooling
- **WHEN** a thermostat reports the cool mode and the cooling action
- **THEN** its top border is blue, its background carries the cooling tint, and it still shows its action as text

#### Scenario: Another active mode
- **WHEN** a thermostat reports the auto, the heat_cool, the dry or the fan_only mode
- **THEN** its top border is green

#### Scenario: Setpoint reached
- **WHEN** a thermostat reports the heat mode and the idle action
- **THEN** its top border stays orange and its background is neutral, so the intent and the activity read separately

#### Scenario: Idle
- **WHEN** a thermostat reports an active mode and no active action
- **THEN** its tile is visually distinct from a heating tile and from an off tile

#### Scenario: Off
- **WHEN** a thermostat reports the off mode without an active alert
- **THEN** its top border is grey, its background is neutral and muted, and it shows that it is off in text

#### Scenario: Off while in alert
- **WHEN** a thermostat reports the off mode while safety mode or another active alert is present
- **THEN** its tile is not muted, its border highlights the alert severity, and it displays both the off action text and the active alert item

#### Scenario: Unavailable
- **WHEN** a thermostat is unavailable or its state is unknown
- **THEN** its tile shows an alert indicator and an accessible text, and does not rely on a state color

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

### Requirement: Reload offered after an update
When the version of the dashboard installed on the server differs from the version of the dashboard that runs in the page, the dashboard SHALL show the toast of Home Assistant with a message that names the installed version and a Reload action. The toast SHALL stay until the user reloads or closes it. The Reload action SHALL reload the page.

#### Scenario: Old bundle in the page at start
- **GIVEN** the page runs the dashboard 0.2.1 and the server reports the version 0.3.0
- **WHEN** the dashboard starts
- **THEN** the toast of Home Assistant says that the version 0.3.0 of the dashboard is installed and offers a Reload action

#### Scenario: Same version
- **GIVEN** the page and the server both report the version 0.3.0
- **WHEN** the dashboard starts
- **THEN** no toast about an update is shown

#### Scenario: Reload chosen
- **GIVEN** the toast about an update is shown
- **WHEN** the user chooses Reload
- **THEN** the page is reloaded and loads the installed version of the dashboard

#### Scenario: Toast closed
- **GIVEN** the toast about an update is shown
- **WHEN** the user closes it
- **THEN** the toast disappears and the dashboard keeps working with the version that runs in the page

#### Scenario: Language of the user
- **GIVEN** the language of the Home Assistant user is French
- **WHEN** the toast about an update is shown
- **THEN** its message and its action are in French

### Requirement: Update check after a reconnection
While the dashboard is open, the dashboard SHALL compare the versions again each time the connection to Home Assistant becomes ready after it was lost, so that a restart of Home Assistant after an update is noticed without leaving the dashboard.

#### Scenario: Home Assistant restarted after an update
- **GIVEN** the dashboard 0.2.1 is open and Home Assistant restarts with the dashboard 0.3.0 installed
- **WHEN** the connection to Home Assistant is ready again
- **THEN** the toast offers to reload the page for the version 0.3.0

#### Scenario: Restart without update
- **GIVEN** the dashboard 0.3.0 is open and Home Assistant restarts with the same version
- **WHEN** the connection to Home Assistant is ready again
- **THEN** no toast about an update is shown

### Requirement: No forced reload after an update
The dashboard SHALL never reload the page by itself after an update and SHALL keep its pages usable with the version that runs in the page. A reload chosen by the user SHALL still be subject to the confirmation that protects the unsaved changes of a configuration.

#### Scenario: User ignores the toast
- **GIVEN** the toast about an update is shown
- **WHEN** the user keeps navigating in the dashboard without choosing Reload
- **THEN** the page is not reloaded and the pages of the dashboard stay usable

#### Scenario: Unsaved changes
- **GIVEN** a configuration has unsaved changes and the toast about an update is shown
- **WHEN** the user chooses Reload
- **THEN** the browser asks for confirmation before leaving the page, as for any other reload

### Requirement: Update announced once per page
The dashboard SHALL announce a given installed version once per loaded page. Leaving the dashboard and opening it again, or a new reconnection that reports the same version, SHALL not show the toast again. A different installed version SHALL be announced again.

#### Scenario: Panel opened again
- **GIVEN** the toast about the version 0.3.0 was shown and closed
- **WHEN** the user leaves the dashboard and opens it again without reloading the page
- **THEN** the toast is not shown again

#### Scenario: Another update
- **GIVEN** the toast about the version 0.3.0 was shown and closed, and the page still runs the version 0.2.1
- **WHEN** Home Assistant restarts with the version 0.3.1 installed and the connection is ready again
- **THEN** the toast offers to reload the page for the version 0.3.1

### Requirement: Plugin load resumed after a lost connection
When the plugins could not be loaded because the connection to Home Assistant was lost, the dashboard SHALL show that it is reconnecting
instead of the load error, and SHALL load the plugins again once the connection is ready and Home Assistant runs, without reloading the
page. A new loss SHALL lead to 3 more attempts after 2, 4 and 8 seconds, then to the load error.

#### Scenario: Tab back from the background
- **GIVEN** the dashboard is opened while the connection to Home Assistant is suspended, and the load of the plugins fails with
  `Connection lost`
- **WHEN** the connection to Home Assistant is ready again and Home Assistant runs
- **THEN** the dashboard loads the plugins and shows its pages, without a reload of the page

#### Scenario: Waiting for the connection
- **GIVEN** the load of the plugins failed with `Connection lost`
- **WHEN** the connection to Home Assistant is not ready yet
- **THEN** the dashboard shows that it is reconnecting to Home Assistant, and not the load error

#### Scenario: Home Assistant still starting
- **GIVEN** the load of the plugins failed with `Connection lost` because Home Assistant restarts
- **WHEN** the connection is ready again while Home Assistant has not started yet
- **THEN** the dashboard waits until Home Assistant runs before it loads the plugins again

#### Scenario: Call lost just after the reconnection
- **GIVEN** the connection was ready again and the new load of the plugins fails with `Connection lost`
- **WHEN** no other reconnection happens
- **THEN** the dashboard loads the plugins again after 2, 4 and 8 seconds, and stops at the first load that succeeds

#### Scenario: Every attempt fails
- **GIVEN** the load of the plugins failed with `Connection lost` after the connection was ready again
- **WHEN** the 3 attempts after 2, 4 and 8 seconds also fail with `Connection lost`
- **THEN** the dashboard shows the load error

#### Scenario: Panel left before the connection is back
- **GIVEN** the dashboard waits for the connection to load the plugins again
- **WHEN** the user leaves the dashboard
- **THEN** no load of the plugins is started while the dashboard is not shown

### Requirement: Retry after a plugin load error
When the dashboard shows the load error of the plugins, it SHALL offer a **Retry** action that loads the plugins again, without a reload of
the page. An error that is not a lost connection SHALL be shown at once, as before, with the same action.

#### Scenario: Retry after a lost connection
- **GIVEN** the load error is shown after every attempt failed with `Connection lost`
- **WHEN** the user chooses **Retry** and the connection to Home Assistant is ready
- **THEN** the dashboard loads the plugins and shows its pages

#### Scenario: Other error
- **WHEN** the load of the plugins fails with an error that is not a lost connection
- **THEN** the dashboard shows the load error at once, with the **Retry** action, and does not try again by itself

#### Scenario: Retry while a load is running
- **GIVEN** a load of the plugins is running
- **WHEN** a reconnection, an attempt or **Retry** asks for a load
- **THEN** a single load runs at a time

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
