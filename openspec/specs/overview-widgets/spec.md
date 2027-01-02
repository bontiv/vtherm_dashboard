# overview-widgets Specification

## Purpose
Montrer, dans les vues d'ensemble du dashboard et d'un thermostat, les éléments de fonctionnement de Versatile Thermostat (valeurs mesurées, états, alertes), par des widgets contribués par les plugins. Les widgets des plugins natifs sont en lecture seule, à l'exception du widget Apprentissage Auto TPI qui démarre et arrête l'apprentissage et du sélecteur de mode central ; ceux des autres plugins peuvent aussi écrire.

## Requirements

### Requirement: Carte de widget commune
Chaque carte native SHALL montrer un titre traduit et un corps, et gérer les états de chargement, vide et indisponible applicables. Plusieurs contributions natives peuvent partager une carte. Le conteneur SHALL dessiner chaque carte dans un `ha-card`, ou dans un élément de même apparence quand ce composant n'est pas défini.

#### Scenario: Titre traduit
- **WHEN** la langue de l'utilisateur est le français et qu'une carte native est affichée
- **THEN** son titre est traduit en français

#### Scenario: Chargement
- **WHEN** un widget attend l'historique de son graphique
- **THEN** sa carte montre l'indicateur de progression et le titre, sans valeur

#### Scenario: Carte absente de Home Assistant
- **WHEN** le composant `ha-card` n'est pas défini
- **THEN** la carte est dessinée dans un élément qui a la même bordure, le même arrondi et le même fond, sans erreur

#### Scenario: Widget tiers existant
- **WHEN** un plugin tiers publié avant ce changement déclare un widget
- **THEN** son rendu garde la même bordure, le même arrondi et le même fond

### Requirement: Conventions d'identifiant et de masquage
Une contribution native SHALL garder un identifiant `<plugin>.widget.<nom>`. Une contribution dont la fonctionnalité est éteinte ou dont aucune entité source n'existe SHALL être masquée par sa condition `visible`, sans laisser de ligne ni de carte vide. La condition SHALL utiliser les valeurs effectives du thermostat.

#### Scenario: Fonctionnalité éteinte
- **WHEN** la fonctionnalité d'une contribution est éteinte pour le thermostat
- **THEN** ses informations ne sont pas dessinées et les autres informations restent affichées

#### Scenario: Fonctionnalité héritée de la configuration centrale
- **WHEN** le thermostat utilise la configuration centrale d'une fonctionnalité et que la configuration centrale l'active
- **THEN** les informations de cette fonctionnalité sont affichées

#### Scenario: Entité source absente
- **WHEN** la fonctionnalité est active mais que l'entité source de la contribution n'existe pas dans Home Assistant
- **THEN** ses informations sont masquées

#### Scenario: Condition en erreur
- **WHEN** la condition de visibilité d'une contribution lève une erreur
- **THEN** ses informations sont masquées et l'erreur est signalée dans l'état du plugin

### Requirement: Valeurs indisponibles

Un widget SHALL afficher « — » pour une valeur absente, `unavailable` ou `unknown`, avec la mention « indisponible » pour les lecteurs d'écran, et ne SHALL pas afficher « 0 » à la place d'une valeur inconnue. Les lignes d'état natif inconnues ou indisponibles SHALL être masquées conformément à la visibilité des lignes d'état.

#### Scenario: Capteur indisponible
- **WHEN** l'état d'une entité source est `unavailable` pour une valeur qui n'est pas une ligne d'état natif
- **THEN** la valeur correspondante affiche « — » et son nom accessible indique qu'elle est indisponible

#### Scenario: Attribut absent
- **WHEN** un attribut que le widget lit n'existe pas dans l'état de l'entité et n'est pas une ligne d'état natif
- **THEN** la valeur affiche « — » et les autres valeurs du widget restent affichées

#### Scenario: État natif inconnu ou indisponible
- **WHEN** l'état d'une ligne native est inconnu ou indisponible
- **THEN** la ligne est masquée

### Requirement: Unités et formats régionaux
Les valeurs SHALL être formatées par `hass.formatEntityState` ou `hass.formatEntityAttributeValue` quand ils existent, et sinon avec la langue de `hass.locale` et l'unité de l'entité ou de la température de Home Assistant. Un âge SHALL s'afficher en durée relative (« il y a 3 min »), avec la date complète dans l'infobulle.

#### Scenario: Formateur de Home Assistant
- **WHEN** `hass.formatEntityAttributeValue` est défini
- **THEN** la température affichée est celle qu'il renvoie, sans second formatage

#### Scenario: Repli sans formateur
- **WHEN** `hass.formatEntityAttributeValue` est absent, comme dans le harnais de test
- **THEN** la température est formatée avec `hass.locale` et l'unité de Home Assistant

#### Scenario: Séparateur décimal
- **WHEN** la langue est le français et qu'une température vaut 19,5
- **THEN** la valeur affichée est « 19,5 °C »

#### Scenario: Unité Fahrenheit
- **WHEN** Home Assistant est réglé en °F
- **THEN** les températures affichées portent l'unité « °F » et aucune conversion n'est faite par le widget

#### Scenario: Âge d'une mesure
- **WHEN** une date vieille de trois minutes est affichée
- **THEN** le texte est « il y a 3 minutes » en français et « 3 minutes ago » en anglais (format long de `Intl.RelativeTimeFormat`), et la date complète est dans l'infobulle

### Requirement: Composants de présentation
Le dashboard SHALL fournir aux widgets natifs une jauge (valeur, bornes, repère facultatif, unité), une barre simple, une barre segmentée, une icône d'état (icône, libellé, infobulle), une ligne de valeur (libellé, valeur, unité) et l'âge relatif. Chacun SHALL utiliser le composant de Home Assistant correspondant quand il est défini, et un dessin de repli sinon, sauf la jauge, qui SHALL toujours utiliser son propre dessin pour garder le même aspect quoi que Home Assistant ait chargé. Chaque composant SHALL exposer un nom accessible et une valeur textuelle. Une jauge SHALL écrire sa valeur une seule fois et SHALL marquer son repère par une flèche posée sur l'arc.

#### Scenario: Jauge avec repère
- **WHEN** une jauge reçoit la valeur 19,5, les bornes 7 et 35 et le repère 21
- **THEN** la jauge indique la position de 19,5 et marque 21 par une flèche, et son nom accessible dit « 19,5 sur une plage de 7 à 35, consigne 21 »

#### Scenario: Valeur écrite une fois
- **WHEN** une jauge reçoit la valeur 19,5 en °C avec le repère 21
- **THEN** « 19,5 °C » est écrit une seule fois, sous l'arc, suivi de la ligne « consigne 21 °C »

#### Scenario: Repère en flèche
- **WHEN** une jauge reçoit le repère 21 sur les bornes 7 et 35
- **THEN** une flèche pleine, du côté intérieur de l'arc, pointe vers l'extérieur à mi-course de l'arc, et aucun trait ne traverse l'arc

#### Scenario: Barre segmentée
- **WHEN** une barre segmentée reçoit 186 s « actif » et 114 s « arrêt »
- **THEN** deux segments proportionnels sont dessinés avec leur libellé et leur valeur en texte

#### Scenario: Composant de Home Assistant absent
- **WHEN** `ha-gauge` est défini ou ne l'est pas
- **THEN** la jauge est dessinée par son propre arc, avec le même dessin et le même nom accessible dans les deux cas

### Requirement: Accessibilité
Un état SHALL toujours être donné par une icône et un texte, jamais par la seule couleur. Les infobulles SHALL être atteignables au clavier, et chaque icône qui porte un sens SHALL avoir un nom accessible traduit.

#### Scenario: État en alerte
- **WHEN** un widget montre une alerte
- **THEN** l'alerte a une icône, un texte et une couleur d'avertissement, et elle est annoncée par un lecteur d'écran

#### Scenario: Infobulle au clavier
- **WHEN** l'utilisateur atteint une icône avec la touche de tabulation
- **THEN** son infobulle s'affiche

### Requirement: Thème et écran étroit
Les widgets SHALL utiliser les variables de thème de Home Assistant et aucune couleur figée, et SHALL rester lisibles sans défilement horizontal jusqu'à 360 px de large.

#### Scenario: Thème sombre
- **WHEN** le thème de Home Assistant est sombre
- **THEN** les textes, les jauges et les barres utilisent les couleurs du thème et gardent un contraste lisible

#### Scenario: Écran étroit
- **WHEN** le dashboard est affiché à 375 px
- **THEN** les widgets occupent une colonne sans débordement horizontal

### Requirement: Coût de rendu
Un widget SHALL ne se redessiner que lorsque l'état de l'une de ses entités change. L'historique d'un widget SHALL ne se charger que lorsque sa carte est visible, et SHALL réutiliser le cache de 5 minutes du client d'historique.

#### Scenario: Changement d'une entité étrangère
- **WHEN** l'état d'une entité qu'un widget ne lit pas change
- **THEN** ce widget n'est pas redessiné

#### Scenario: Carte hors de l'écran
- **WHEN** la carte d'un graphique est sous la zone visible
- **THEN** aucune requête d'historique n'est envoyée avant qu'elle devienne visible

### Requirement: Éléments sans source dans Versatile Thermostat
Un widget ne SHALL pas afficher un élément que Versatile Thermostat ne publie pas : position dans le cycle TPI, délai restant de la détection de fenêtre, prochaine action de l'arrêt automatique, échéance du reverrouillage. Aucune estimation côté dashboard ne SHALL les remplacer.

#### Scenario: Élément exclu
- **WHEN** un thermostat a la détection de fenêtre active
- **THEN** le widget de fenêtre n'affiche aucun délai restant

### Requirement: Affichage seul

Les widgets natifs SHALL être en lecture seule, sauf le widget Apprentissage Auto TPI (`core_tpi.widget.auto_tpi`) et le sélecteur de mode central. Ce dernier SHALL respecter les autorisations et la disponibilité du service Home Assistant. Les widgets tiers SHALL pouvoir appeler les services de Home Assistant et dessiner des commandes.

#### Scenario: Aucun appel de service
- **WHEN** l'utilisateur interagit avec un widget d'un plugin natif autre que le widget Apprentissage Auto TPI ou le sélecteur de mode central
- **THEN** aucun appel `callService` n'est émis

#### Scenario: Widget natif sans commande
- **WHEN** un widget d'un plugin natif autre que le widget Apprentissage Auto TPI ou le sélecteur de mode central est affiché
- **THEN** aucun bouton de commande (mode, preset, verrou, contournement de fenêtre, mode central, apprentissage) n'est dessiné

#### Scenario: Seul le widget Apprentissage Auto TPI commande
- **WHEN** le widget Apprentissage Auto TPI est affiché
- **THEN** il dessine la commande de l'apprentissage, et aucun autre widget natif ne dessine de commande, sauf le sélecteur de mode central

#### Scenario: Widget de plugin tiers qui écrit
- **WHEN** un widget contribué par un plugin tiers appelle `hass.callService` à la suite d'une action de l'utilisateur
- **THEN** l'appel est émis vers Home Assistant sans être bloqué par le dashboard

#### Scenario: Widget de plugin tiers qui commande
- **WHEN** un plugin tiers contribue un widget qui dessine un bouton de commande
- **THEN** le widget est affiché avec son bouton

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

### Requirement: Ordre de lecture des widgets
Le conteneur SHALL garder l'ordre résolu des placements comme ordre du DOM, de lecture et de tabulation, sauf pour les contributions natives regroupées et les placements tiers à la limite de leurs cartes communes. Les lignes natives d'une carte SHALL garder leur ordre résolu relatif.

#### Scenario: Tabulation
- **WHEN** l'utilisateur parcourt les cartes avec la touche de tabulation
- **THEN** le focus suit l'ordre affiché et respecte l'ordre résolu, sous réserve de l'exception des cartes communes

#### Scenario: Pas de remplissage dense
- **WHEN** un widget de deux colonnes ne tient pas à la fin d'une rangée
- **THEN** il passe à la rangée suivante et les widgets suivants ne le dépassent pas

### Requirement: Widget Température
Le widget `core.widget.temperature` SHALL montrer sur une jauge (bornes `min_temp` et `max_temp`) la température courante de l'entité `climate` et la consigne en repère, puis la température extérieure du thermostat, avec l'unité de Home Assistant. Il SHALL montrer la consigne régulée seulement quand son capteur existe. Il SHALL NOT montrer de ligne « demandée → appliquée » : la jauge marque la consigne qui s'applique, et le widget Alertes dit quelle fonction l'a changée.

#### Scenario: Valeurs affichées
- **WHEN** la température courante est 19,5, la consigne 21 et la température extérieure 6,2, en °C
- **THEN** la jauge montre 19,5 avec le repère 21 et la ligne extérieure affiche « 6,2 °C »

#### Scenario: Consigne modifiée par une fonction
- **WHEN** la consigne demandée est 21 et que la consigne appliquée est 17 à cause d'une fenêtre ouverte
- **THEN** la jauge marque 17, et le widget n'affiche ni « 21 → 17 °C » ni la ligne « demandée → appliquée »

#### Scenario: Consigne identique
- **WHEN** les consignes demandée et appliquée sont égales
- **THEN** la jauge marque cette consigne et le widget n'affiche pas la ligne « demandée → appliquée »

#### Scenario: Pas de capteur extérieur
- **WHEN** le thermostat n'a pas de température extérieure
- **THEN** la ligne extérieure affiche « — » et la jauge reste affichée

#### Scenario: Température indisponible
- **WHEN** l'état de l'entité `climate` est `unavailable`
- **THEN** la jauge affiche « — » avec la mention « indisponible »

### Requirement: Widget Mode et action
La carte Mode et action SHALL montrer le mode et l'action HVAC, la raison du mode ou de l'arrêt, le mode central appliqué, le mode de ventilateur courant, le preset et le preset temporisé, ainsi que la puissance TPI demandée et les durées ON/OFF du cycle lorsque disponibles. La veille et les autres états simples restent dans la carte d'états. Aucun bouton ni sélecteur SHALL être dessiné dans cette carte.

#### Scenario: Chauffe en cours
- **WHEN** le mode est `heat` et l'action `heating`
- **THEN** la carte affiche l'icône de chauffe et les textes « Chauffage » et « En chauffe »

#### Scenario: Arrêt par une fenêtre
- **WHEN** le mode est `off` avec la raison `hvac_off_window_detection`
- **THEN** la carte affiche « Arrêt » et la raison « Fenêtre ouverte »

#### Scenario: Raison inconnue
- **WHEN** la raison est un code que le dashboard ne connaît pas
- **THEN** la carte affiche le code tel quel avec une icône générique

#### Scenario: Preset et chauffe
- **WHEN** le preset est `eco`, la puissance TPI est 62 %, et les durées ON et OFF sont 186 s et 114 s
- **THEN** la même carte affiche « Éco », la puissance et les deux durées

#### Scenario: Mode central appliqué et ventilateur
- **WHEN** le thermostat publie un mode central appliqué et un `fan_mode`
- **THEN** Mode et action affiche ces deux valeurs sous forme de lignes distinctes

#### Scenario: Aucune commande
- **WHEN** la carte est affichée
- **THEN** elle ne contient aucun bouton ni sélecteur de mode

### Requirement: Widget Alertes et raisons
Les alertes SHALL continuer à lister les messages actifs, la sécurité, les pannes chauffage/refroidissement, l'état non prêt, les équipements indisponibles ou non initialisés et l'inhibition, en distinguant erreur et avertissement. Les âges des mesures SHALL être dans la carte d'états. Sans alerte, une validation SHALL être affichée.

#### Scenario: Message actif
- **WHEN** `messages` contient `overpowering_detected`
- **THEN** une alerte montre une icône, le texte « Délestage actif » et la couleur d'avertissement

#### Scenario: Mode sécurité actif
- **WHEN** `messages` contient `safety_detected` ou `safety_manager.safety_state` vaut `on`
- **THEN** une alerte « Mode sécurité actif » affiche son icône et la couleur d'erreur, sans doublon si les deux sont présents

#### Scenario: Panne de chauffage détectée
- **WHEN** `heating_failure_detection_manager.heating_failure_state` vaut `on`
- **THEN** une alerte avec icône et couleur d'erreur affiche « Panne de chauffage », sans afficher « Aucune alerte »

#### Scenario: Panne de refroidissement détectée
- **WHEN** `heating_failure_detection_manager.cooling_failure_state` vaut `on`
- **THEN** une alerte avec icône et couleur d'erreur affiche « Panne de refroidissement », sans afficher « Aucune alerte »

#### Scenario: Mesure ancienne
- **WHEN** la dernière mesure intérieure date de 12 minutes et que le délai de sécurité effectif est de 5 minutes
- **THEN** la carte d'états affiche « il y a 12 minutes » en avertissement avec la date complète en infobulle

#### Scenario: Délai de sécurité inconnu
- **WHEN** aucun délai de sécurité n'est connu
- **THEN** l'âge de la mesure s'affiche sans couleur d'avertissement

#### Scenario: Équipement indisponible
- **WHEN** `unavailable_underlying_entities` contient `switch.radiateur_salon`
- **THEN** une alerte de ton erreur donne cette entité en infobulle

#### Scenario: Rien à signaler
- **WHEN** aucun message, panne, sécurité ou inhibition n'est actif, que le thermostat est prêt et que les mesures sont récentes
- **THEN** une validation « Aucune alerte » est affichée et les deux âges sont dans la carte d'états

### Requirement: Widget Chauffe TPI
La puissance TPI demandée SHALL apparaître dans Mode et action sur une barre de 0 à 100 %, avec les durées ON et OFF sur une barre segmentée quand elles existent. Elle SHALL être masquée hors TPI ou sans source, et ne SHALL pas afficher la position dans le cycle non publiée par Versatile Thermostat.

#### Scenario: Valeurs affichées
- **WHEN** la puissance demandée est 62 %, la durée ON 186 s et la durée OFF 114 s
- **THEN** Mode et action montre « 62 % », « ON 186 s » et « OFF 114 s »

#### Scenario: Thermostat sur climate sans vanne
- **WHEN** le thermostat est de type `over_climate` sans régulation par vanne
- **THEN** les informations de chauffe TPI sont masquées

#### Scenario: Durées absentes
- **WHEN** la puissance existe mais pas les durées du cycle
- **THEN** seule la barre de puissance est affichée

#### Scenario: Puissance indisponible
- **WHEN** la source de la puissance est `unavailable`
- **THEN** la barre affiche « — » avec la mention « indisponible »

### Requirement: Widget Vanne
Le widget `core_valve_regulation.widget.valve` SHALL montrer l'ouverture de la vanne (`valve_open_percent`, en %) sur une jauge, et une barre par vanne quand le thermostat en a plusieurs. Il SHALL être masqué quand aucune source de l'ouverture n'existe.

#### Scenario: Une vanne
- **WHEN** l'ouverture est 40 % pour une seule vanne
- **THEN** le widget montre une jauge à « 40 % » sans barre par vanne

#### Scenario: Plusieurs vannes
- **WHEN** le thermostat a deux vannes ouvertes à 30 % et 50 %
- **THEN** le widget montre la jauge et deux barres libellées avec le nom de chaque vanne

#### Scenario: Thermostat sans vanne
- **WHEN** le thermostat est sur interrupteur
- **THEN** le widget est masqué

### Requirement: Widget Preset et dérogation
Le preset courant et le preset temporisé, son temps restant et son heure de fin SHALL apparaître dans Mode et action. L'état de dérogation et le preset de reprise SHALL rester accessibles. Aucune barre de progression estimée ni sélecteur de preset ne SHALL être affiché.

#### Scenario: Preset courant
- **WHEN** le preset est `eco`
- **THEN** Mode et action affiche l'icône et le texte « Éco »

#### Scenario: Preset temporisé
- **WHEN** un preset temporisé `boost` est actif avec 25 minutes restantes
- **THEN** Mode et action affiche « Boost », « 25 min restantes » et l'heure de fin, sans barre de progression

#### Scenario: Dérogation manuelle
- **WHEN** `is_manual_override` est vrai et le preset de reprise `comfort`
- **THEN** la carte d'états affiche « Dérogation manuelle » et le détail « reprise : Confort » reste accessible

#### Scenario: Sans preset
- **WHEN** le preset est `none`
- **THEN** Mode et action affiche « Aucun preset »

### Requirement: Widget Sécurité
La carte d'états SHALL montrer par une icône et un texte si le mode sécurité est actif (`safety_state`). Pendant la sécurité avec TPI, la part de chauffe imposée SHALL rester accessible sur une barre colorée. Ces informations SHALL être masquées quand la sécurité n'est pas configurée.

#### Scenario: Sécurité normale
- **WHEN** le capteur binaire `safety_state` est éteint
- **THEN** la ligne de sécurité affiche une icône de validation et « Normal »

#### Scenario: Sécurité déclenchée
- **WHEN** `safety_state` est allumé et que la part de chauffe imposée est 25 %
- **THEN** l'icône d'alerte, « Mode sécurité actif » et une barre à « 25 % » en avertissement sont accessibles

#### Scenario: Sécurité non configurée
- **WHEN** `is_safety_configured` est faux
- **THEN** les informations de sécurité sont masquées

#### Scenario: État indisponible
- **WHEN** `safety_state` vaut `unavailable`
- **THEN** la ligne affiche « indisponible » et aucune alerte

### Requirement: Mise en page de la vue d'ensemble d'un thermostat
La vue SHALL présenter la température, la carte Mode et action consolidée, une seule carte d'états natifs et les cartes de détails restantes. Les contributions masquées gardent leur place résolue ; les conditions de visibilité reçoivent les valeurs du thermostat et de la configuration centrale.

#### Scenario: Ordre par défaut
- **WHEN** un thermostat sur interrupteur a toutes les fonctions de base
- **THEN** les informations de mode, action, preset et chauffe partagent une carte, et les états simples partagent une autre carte

#### Scenario: Widget masqué
- **WHEN** la vanne est masquée parce que le thermostat est sur interrupteur
- **THEN** les autres cartes et informations applicables restent affichées

#### Scenario: Insertion par un plugin tiers
- **WHEN** un plugin tiers déclare un widget `after: core.widget.mode`
- **THEN** sa carte est placée après la carte Mode et action

#### Scenario: Fonctionnalité héritée
- **WHEN** la sécurité est configurée seulement dans la configuration centrale et que le thermostat l'utilise
- **THEN** l'état de sécurité est affiché

### Requirement: Langues, thème et écran étroit des widgets de base
Les cartes de base SHALL avoir leurs titres et libellés en anglais, français et allemand, utiliser les couleurs des thèmes clair et sombre et rester lisibles à 375 px.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les titres et les libellés des cartes de base sont allemands

#### Scenario: Langue non prise en charge
- **WHEN** la langue de l'utilisateur n'est pas prise en charge
- **THEN** les textes sont en anglais

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** aucun texte ni icône ne garde une couleur figée du thème clair

#### Scenario: Mobile
- **WHEN** la vue d'un thermostat est affichée à 375 px
- **THEN** les cartes sont en une colonne et aucun texte n'est coupé

### Requirement: Taille des widgets de base
La température, Mode et action, la carte d'états et les cartes de base restantes SHALL tenir dans la grille et grandir avec leur contenu sans le couper. Sur un écran étroit, chaque carte SHALL occuper une colonne.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px
- **THEN** la carte d'états et Mode et action occupent chacune une colonne de la grille

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne sans débordement horizontal

### Requirement: Widget Mode central
La ligne de mode central globale SHALL montrer le mode actuel par une icône, le titre « Mode central » et un sélecteur dont les options viennent de l'entité `select`. Un changement par un administrateur appelle `select.select_option`; l'interface reflète l'état publié et signale les erreurs. La ligne est masquée sans entité, et non interactive si l'entité est indisponible ou sans option, ou si l'utilisateur n'est pas administrateur.

#### Scenario: Mode affiché
- **WHEN** le mode central est `Frost protection`
- **THEN** la ligne affiche l'icône hors-gel, le titre « Mode central » et « Hors-gel » sélectionné en français

#### Scenario: Changement du mode central
- **WHEN** l'utilisateur choisit `Heat only`
- **THEN** le dashboard appelle `select.select_option` pour l'entité centrale avec l'option `Heat only`
- **AND** la valeur affichée ne change qu'à réception de l'état mis à jour par Home Assistant

#### Scenario: Valeur inconnue
- **WHEN** l'état de l'entité est une option que le dashboard ne connaît pas
- **THEN** le sélecteur conserve l'option publiée et l'icône générique

#### Scenario: Sans configuration centrale
- **WHEN** aucune configuration centrale n'existe
- **THEN** la ligne est masquée

#### Scenario: Entité indisponible
- **WHEN** l'entité du mode central est `unavailable`
- **THEN** la ligne affiche « indisponible » et ne propose pas de sélection active

### Requirement: Widget Résumé des thermostats
Le widget `core.widget.summary` SHALL montrer sur une barre segmentée le nombre de thermostats en chauffe, au repos, éteints et indisponibles (plus climatisation si présente), et lister avec un lien vers sa vue chaque thermostat en alerte selon les mêmes critères que les tuiles et `core.widget.alerts` (sécurité, panne chauffage/refroidissement, équipement indisponible, délestage, non prêt, inhibition), avec une icône reflétant la gravité maximale. Il SHALL ne dessiner aucun graphique.

#### Scenario: Répartition
- **WHEN** trois thermostats chauffent, cinq sont au repos et deux sont éteints
- **THEN** la barre montre 3, 5 et 2 avec leurs libellés et leurs valeurs en texte

#### Scenario: Thermostat en alerte
- **WHEN** le thermostat « Salon » a `safety_detected` dans ses messages ou `safety_manager.safety_state` à `on`
- **THEN** le widget liste « Salon » avec une icône d'alerte de ton erreur, la raison traduite et un lien vers sa vue d'ensemble

#### Scenario: Panne de chauffage ou de refroidissement
- **WHEN** le thermostat « Chambre Clara » a `heating_failure_detection_manager.cooling_failure_state` à `on`
- **THEN** le widget liste « Chambre Clara » avec une icône de ton erreur, « Panne de refroidissement » et un lien vers sa vue d'ensemble

#### Scenario: Thermostat non prêt ou inhibé
- **WHEN** un thermostat a `is_ready` faux ou `inhibition.inhibited` vrai
- **THEN** le widget le liste avec une icône de ton avertissement, la raison traduite et un lien vers sa vue d'ensemble

#### Scenario: Aucune alerte
- **WHEN** aucun thermostat n'est en alerte
- **THEN** le widget affiche « Aucune alerte » avec une icône de validation

#### Scenario: Thermostat indisponible
- **WHEN** l'entité `climate` d'un thermostat est `unavailable`
- **THEN** il est compté comme indisponible et non comme éteint

#### Scenario: Action HVAC inconnue
- **WHEN** l'entité `climate` d'un thermostat n'est pas éteinte et que `hvac_action` vaut `null`
- **THEN** il est compté comme indisponible et non comme au repos

#### Scenario: Thermostat éteint et action inconnue
- **WHEN** l'entité `climate` d'un thermostat est éteinte et que `hvac_action` vaut `null`
- **THEN** il est compté comme éteint

#### Scenario: Trente thermostats
- **WHEN** l'état d'une entité qui n'appartient à aucun thermostat change
- **THEN** le widget n'est pas redessiné

### Requirement: Widget Température extérieure
Le widget `core.widget.outdoor` SHALL montrer la valeur du capteur extérieur de la configuration centrale et sa courbe sur 24 heures, avec l'unité de l'entité. Il SHALL être masqué quand la configuration centrale n'a pas de capteur extérieur ou que son entité n'existe pas.

#### Scenario: Valeur et courbe
- **WHEN** le capteur extérieur vaut 6,2 °C et que son historique existe
- **THEN** le widget affiche « 6,2 °C » et la courbe des 24 dernières heures avec un résumé textuel

#### Scenario: Historique indisponible
- **WHEN** la lecture de l'historique échoue
- **THEN** le widget affiche la valeur courante et un message « historique indisponible » à la place de la courbe

#### Scenario: Sans capteur extérieur
- **WHEN** la configuration centrale n'a pas de capteur extérieur
- **THEN** le widget est masqué

### Requirement: Widget Chaudière centrale
La carte d'états SHALL montrer uniquement si la chaudière est allumée ou éteinte (`central_boiler_state`). Un widget autonome SHALL montrer la disponibilité, l'activation différée, le nombre d'équipements actifs sur une jauge avec seuil, ainsi que la liste des demandeurs et leurs liens. Le widget autonome SHALL être masqué si la fonction est éteinte ou ses sources absentes.

#### Scenario: Chaudière appelée
- **WHEN** la chaudière est allumée, avec 3 demandeurs pour un seuil de 2
- **THEN** la carte d'états affiche la ligne « Chaudière : allumée » et le widget autonome affiche la jauge à « 3 », le repère 2 et les trois noms

#### Scenario: Demandeurs avec VTherm 14
- **WHEN** le capteur de chaudière liste un équipement et que plusieurs thermostats le revendiquent comme actif, mais qu'un seul le publie dans `devices_calling_for_boiler`
- **THEN** le widget attribue cet équipement au thermostat qui le publie comme demandeur, sans attribuer la demande à un thermostat seulement actif

#### Scenario: Demandeurs avec VTherm 13
- **WHEN** les attributs de demande de VTherm 14 sont absents d'un thermostat
- **THEN** le widget conserve l'attribution fondée sur `device_actives` pour ce thermostat

#### Scenario: Activation différée
- **WHEN** `activation_scheduled` est vrai avec `delayed_activation_sec` à 30
- **THEN** le widget autonome affiche un sablier et « activation dans 30 s », sans ajouter cette ligne à la carte d'états

#### Scenario: Chaudière non prête
- **WHEN** `is_central_boiler_ready` est faux
- **THEN** le widget autonome affiche une alerte « Chaudière non prête »

#### Scenario: Fonction éteinte
- **WHEN** la chaudière centrale n'est pas activée dans la configuration centrale
- **THEN** ses informations sont masquées

### Requirement: Widget Puissance demandée à la chaudière
Le widget `core_central_boiler.widget.boiler_power` SHALL montrer la puissance totale demandée (capteur `total_power_active_boiler`) sur une jauge dont le repère est le seuil de puissance, et sa courbe sur 24 heures. La courbe SHALL être tracée en paliers : chaque valeur tient jusqu'à l'échantillon suivant, et la dernière jusqu'à la fin de la fenêtre. Il SHALL être masqué quand ce capteur n'existe pas.

#### Scenario: Valeur et seuil
- **WHEN** la puissance demandée est 1 800 W et le seuil 1 000 W
- **THEN** la jauge affiche « 1 800 W » avec le repère « 1 000 W »

#### Scenario: Courbe en paliers
- **WHEN** la puissance demandée passe de 500 W à 1 800 W parce qu'un thermostat de plus demande la chaudière
- **THEN** la courbe reste à 500 W jusqu'à l'instant du nouvel échantillon, monte à la verticale jusqu'à 1 800 W, puis reste à 1 800 W jusqu'à la fin de la fenêtre, et le seuil reste une règle horizontale

#### Scenario: Seuil de puissance inutilisé
- **WHEN** le capteur de puissance n'existe pas
- **THEN** le widget est masqué

#### Scenario: Unité kW
- **WHEN** le capteur est en kW
- **THEN** la valeur, le repère et la courbe sont en kW

### Requirement: Widget Puissance du logement
Le widget `core_power.widget.house_power` SHALL montrer la puissance courante et la puissance maximale du logement (`power_manager.current_power` et `current_max_power` d'un thermostat) sur une jauge, la marge calculée par le dashboard, et l'énergie totale des thermostats seulement quand tous les compteurs ont la même unité. Il SHALL être masqué quand aucun thermostat ne publie la puissance courante.

#### Scenario: Valeurs affichées
- **WHEN** la puissance courante est 4,1 kW pour un maximum de 6 kW
- **THEN** la jauge affiche « 4,1 / 6 kW » et la marge « 1,9 kW »

#### Scenario: Unités d'énergie différentes
- **WHEN** deux compteurs d'énergie ont des unités différentes
- **THEN** l'énergie totale n'est pas affichée et le reste du widget l'est

#### Scenario: Gestion de puissance éteinte
- **WHEN** aucun thermostat ne publie `power_manager.current_power`
- **THEN** le widget est masqué

#### Scenario: Dépassement
- **WHEN** la puissance courante dépasse le maximum
- **THEN** la jauge est en couleur d'avertissement et la marge affiche « dépassement de 0,4 kW »

### Requirement: Widget Présence
La ligne de présence globale SHALL lire le capteur de la configuration centrale (`presence_sensor_entity_id`) comme Versatile Thermostat (`on` ou `home` présent, `off` ou `not_home` absent, toute autre valeur inconnue), avec icône et texte, sans bouton. Elle SHALL être masquée sans capteur configuré ou sans entité existante.

#### Scenario: Présent
- **WHEN** le capteur est allumé
- **THEN** la ligne affiche l'icône de présence et « Présent »

#### Scenario: Inconnu
- **WHEN** le capteur est `unknown`
- **THEN** la ligne affiche « Inconnu » et non « Absent »

#### Scenario: Détection de présence éteinte
- **WHEN** la configuration centrale n'a pas de capteur de présence
- **THEN** la ligne est masquée

### Requirement: Mise en page de la page Overview
La page Overview SHALL montrer une carte d'états globale, le résumé des thermostats et les cartes de détails applicables de chaudière, de puissance et de température extérieure. Les contributions masquées SHALL garder leur place résolue.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions centrales sont actives
- **THEN** le mode central, la présence et l'état de chaudière sont regroupés dans une carte, et les autres détails restent accessibles

#### Scenario: Chaudière masquée
- **WHEN** la chaudière centrale est éteinte dans la configuration
- **THEN** sa ligne et ses détails sont masqués sans masquer les autres états

### Requirement: Langues, thème et écran étroit des widgets globaux
Les cartes globales SHALL avoir leurs titres et libellés en anglais, français et allemand, utiliser les couleurs des thèmes clair et sombre et rester lisibles à 375 px.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les titres, les libellés des modes centraux et les textes des cartes globales sont allemands

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** la barre du résumé, les jauges et les courbes utilisent les couleurs du thème

#### Scenario: Mobile
- **WHEN** la page Overview est affichée à 375 px
- **THEN** les cartes sont en une colonne, et la liste des thermostats en alerte passe à la ligne sans débordement

### Requirement: Taille des widgets globaux
Les widgets Température extérieure et Puissance demandée à la chaudière SHALL occuper deux colonnes et deux rangées. La carte d'états globale et les autres cartes sans graphique SHALL tenir dans la grille et grandir avec leur contenu. Sur un écran étroit, chaque carte SHALL occuper une colonne.

#### Scenario: Résumé sur une colonne
- **WHEN** la page Overview est affichée à 1 440 px
- **THEN** la carte du résumé occupe une colonne

#### Scenario: Courbe sur deux colonnes
- **WHEN** la page Overview est affichée à 1 440 px
- **THEN** la carte de la température extérieure occupe deux colonnes et deux rangées

#### Scenario: Écran étroit
- **WHEN** la page Overview est affichée à 375 px
- **THEN** toutes les cartes occupent une colonne sans contenu tronqué

### Requirement: Widget Fenêtre
Les lignes de fenêtre SHALL refléter l'état publié, avec repli sur l'entité si l'état du manager manque, et l'action effective `window_action` sous le titre « Action si ouverte ». La détection automatique utilise l'icône de fenêtre et le titre « Température ». `unknown` est omis; `unavailable` reste explicite. L'action n'est jamais « Aucun », le contournement est distinct, et aucune commande ni estimation de délai n'est affichée. Les lignes sont masquées si leur fonction est désactivée.

#### Scenario: Fenêtre ouverte avec arrêt
- **WHEN** `window_state` est allumé et `window_action` vaut `window_turn_off`
- **THEN** la ligne de fenêtre indique « Ouverte » et « Action si ouverte : Eteindre », que l'action soit déjà appliquée ou non

#### Scenario: Effet ventilation
- **WHEN** `window_action` vaut `window_fan_only`
- **THEN** l'action « Ventilateur seul » est affichée

#### Scenario: Effet hors-gel
- **WHEN** `window_action` vaut `window_frost_temp`
- **THEN** l'effet « Hors-gel » est affiché

#### Scenario: Détection automatique
- **WHEN** `is_window_auto_configured` est vrai et `window_auto_state` est connu
- **THEN** une ligne avec une icône de fenêtre, le titre « Température » et l'état de la détection est affichée

#### Scenario: Action configurée héritée
- **WHEN** le thermostat hérite de `window_action: window_turn_off` de la configuration centrale
- **THEN** le champ « Action si ouverte » affiche « Eteindre »

#### Scenario: Contournement actif
- **WHEN** `window_bypass_state` est allumé alors que la fenêtre est ouverte
- **THEN** « Contournement actif » et l'action configurée restent affichés

#### Scenario: Détection automatique non configurée
- **WHEN** `is_window_auto_configured` est faux
- **THEN** la ligne de détection automatique n'est pas affichée

#### Scenario: Fonction éteinte
- **WHEN** la détection de fenêtre est éteinte pour le thermostat
- **THEN** ses informations sont masquées

#### Scenario: Capteur inconnu
- **WHEN** `window_state` vaut `unknown`
- **THEN** la ligne de fenêtre est omise et aucun état inconnu n'est affiché

### Requirement: Widget Mouvement
La ligne de mouvement SHALL montrer par une icône et un texte le mouvement détecté (`motion_state`). L'étiquette « preset d'activité en vigueur » SHALL rester accessible quand le message `target_temp_activity_detected` est actif. Ces informations SHALL être masquées quand la détection de mouvement est éteinte.

#### Scenario: Mouvement détecté
- **WHEN** `motion_state` est allumé et que le message d'activité est actif
- **THEN** l'icône de mouvement, « Mouvement » et l'étiquette « preset d'activité » sont affichés

#### Scenario: Pas de mouvement
- **WHEN** `motion_state` est éteint
- **THEN** la ligne affiche « Aucun mouvement » sans étiquette d'activité

#### Scenario: Fonction éteinte
- **WHEN** la détection de mouvement est éteinte
- **THEN** ses informations sont masquées

### Requirement: Widget Délestage
La ligne de délestage SHALL montrer par une icône et un texte si le délestage est actif (`overpowering_state`), en couleur d'alerte quand il l'est. Elle SHALL être masquée quand la gestion de puissance est éteinte.

#### Scenario: Délestage actif
- **WHEN** `overpowering_state` est allumé
- **THEN** la ligne affiche une icône d'alerte et « Délestage actif » en couleur d'avertissement

#### Scenario: Pas de délestage
- **WHEN** `overpowering_state` est éteint
- **THEN** la ligne affiche une icône de validation et « Pas de délestage »

#### Scenario: Gestion de puissance éteinte
- **WHEN** la gestion de puissance est éteinte
- **THEN** la ligne est masquée

### Requirement: Widget Verrouillage
La ligne de verrouillage SHALL montrer par une icône et un texte si le thermostat est verrouillé (`is_locked`), sans bouton ni échéance de reverrouillage. Elle SHALL être masquée quand le verrouillage n'est pas configuré.

#### Scenario: Verrouillé
- **WHEN** `is_locked` est vrai
- **THEN** la ligne affiche un cadenas fermé et « Verrouillé »

#### Scenario: Libre
- **WHEN** `is_locked` est faux
- **THEN** la ligne affiche un cadenas ouvert et « Libre »

#### Scenario: Verrouillage non configuré
- **WHEN** le verrouillage n'est pas configuré
- **THEN** la ligne est masquée

### Requirement: Place des widgets de fonctions
Les états de fenêtre, mouvement, délestage et verrouillage SHALL apparaître dans la carte d'états commune, sous réserve de leur visibilité. Leurs détails et les autres cartes SHALL rester accessibles.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions sont actives
- **THEN** leurs quatre états apparaissent comme lignes de la carte commune

#### Scenario: Fenêtre masquée
- **WHEN** la détection de fenêtre est éteinte
- **THEN** la ligne Mouvement reste affichée si sa fonction est applicable

### Requirement: Langues, thème et écran étroit des widgets de fonctions
Les informations des fonctions SHALL avoir leurs libellés en anglais, français et allemand, utiliser les couleurs des thèmes clair et sombre et rester lisibles à 375 px.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les libellés des fonctions sont allemands

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** les icônes d'alerte, les jauges et les barres utilisent les couleurs du thème

#### Scenario: Mobile
- **WHEN** la vue d'un thermostat est affichée à 375 px
- **THEN** les états des fonctions restent lisibles sans texte coupé

### Requirement: Taille des widgets de fonctions
Les états des quatre fonctions SHALL partager la carte d'états, qui grandit avec son contenu. Les détails qui restent dans des cartes distinctes SHALL tenir dans la grille sans contenu coupé.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px avec les quatre fonctions actives
- **THEN** leurs états partagent une carte occupant une colonne

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne sans débordement horizontal

#### Scenario: Widget d'un seul état
- **WHEN** le verrouillage est configuré
- **THEN** son état apparaît dans la carte commune sans carte de verrouillage séparée

### Requirement: Widget Historique 24 h
Le widget `core.widget.history` SHALL montrer sur 24 heures la température courante, la consigne et la température extérieure du capteur de la configuration effective du thermostat, puis la puissance TPI sur une seconde courbe quand elle existe, avec le composant de graphique du dashboard et un résumé textuel. Il SHALL charger l'historique seulement quand sa carte est visible, et n'offrir ni sélecteur de période ni commande.

#### Scenario: Courbes affichées
- **WHEN** l'historique de 24 heures existe pour la température, la consigne, un capteur extérieur et la puissance TPI
- **THEN** le widget montre une courbe de températures à trois séries et une courbe de puissance, avec leurs libellés et leurs unités

#### Scenario: Sans puissance TPI
- **WHEN** le thermostat n'a pas de source de puissance
- **THEN** seule la courbe des températures est affichée

#### Scenario: Sans capteur extérieur
- **WHEN** le thermostat n'a pas de capteur extérieur
- **THEN** la courbe n'a pas de série extérieure et la légende ne la cite pas

#### Scenario: Erreur d'historique
- **WHEN** la lecture de l'historique échoue
- **THEN** le widget affiche « historique indisponible » à la place des courbes

#### Scenario: Attribut imbriqué
- **WHEN** le widget cherche l'historique d'une valeur qui n'est pas enregistrée par Home Assistant
- **THEN** il n'affiche aucune série pour cette valeur et ne signale pas d'erreur

#### Scenario: Carte hors de l'écran
- **WHEN** la carte est sous la zone visible
- **THEN** aucune requête d'historique n'est envoyée avant qu'elle devienne visible

### Requirement: Widget Équipements
Les équipements SHALL rester accessibles avec leur nom, état et activité, ainsi que l'alerte applicable « attendu actif, éteint ». Le mode de ventilation (`fan_mode`) SHALL apparaître dans Mode et action quand il existe. Aucune alerte « attendu actif, éteint » ne SHALL être affichée pour un thermostat `over_switch`.

#### Scenario: Deux équipements
- **WHEN** un thermostat a deux interrupteurs, l'un allumé et l'autre éteint
- **THEN** leurs icônes, noms et états sont affichés

#### Scenario: Équipement attendu actif mais éteint
- **WHEN** un thermostat `over_climate` ou `over_valve` a `should_device_be_active` vrai et `is_device_active` faux
- **THEN** une alerte « attendu actif, éteint » est affichée

#### Scenario: Interrupteur éteint pendant la part OFF du cycle
- **WHEN** un thermostat `over_switch` a `should_device_be_active` vrai et `is_device_active` faux
- **THEN** aucune alerte « attendu actif, éteint » n'est affichée et « aucun équipement actif » reste visible

#### Scenario: Équipement indisponible
- **WHEN** l'état d'un équipement sous-jacent est `unavailable`
- **THEN** son icône affiche « indisponible » et les autres équipements restent affichés

#### Scenario: Ventilation
- **WHEN** le thermostat `over_climate` a un `fan_mode` égal à `auto`
- **THEN** Mode et action affiche l'icône de ventilation et « Auto »

### Requirement: Widget Apprentissage Auto TPI
Le widget `core_tpi.widget.auto_tpi` SHALL montrer par une icône l'état de l'apprentissage (`disabled`, `off`, `bootstrap`, `active`), les cycles appris, les coefficients calculés, la confiance du modèle, la constante de temps thermique, l'état de la capacité de chauffe, le statut du dernier apprentissage et son début. Il SHALL proposer de démarrer et d'arrêter l'apprentissage (exigence « Commande de l'apprentissage Auto TPI »), et SHALL être masqué hors de TPI, quand l'option Auto TPI est éteinte ou que l'état est `disabled`.
#### Scenario: Apprentissage actif
- **WHEN** l'état est `active` avec 42 cycles de chauffe, `calculated_coef_int` à 0,55 et `calculated_coef_ext` à 0,012
- **THEN** le widget affiche l'icône « actif », « 42 cycles » et « coef. int 0,55 · coef. ext 0,012 »
#### Scenario: Confiance du modèle
- **WHEN** `model_confidence` vaut 0,62 (Versatile Thermostat la publie de 0 à 1)
- **THEN** le widget affiche une barre de confiance à 62 %
#### Scenario: Statut du dernier apprentissage
- **WHEN** `last_learning_status` contient un motif d'arrêt
- **THEN** le widget affiche ce texte tel que Versatile Thermostat le donne
#### Scenario: Option éteinte
- **WHEN** l'option Auto TPI n'est pas activée
- **THEN** le widget est masqué
#### Scenario: Apprentissage arrêté
- **WHEN** l'état est `off`
- **THEN** le widget reste affiché avec « Arrêté » et les derniers résultats

### Requirement: Widget Humidité
Le widget `core_humidity.widget.humidity` SHALL montrer l'humidité de la pièce (`current_humidity` de l'entité `climate`) sur une jauge de 0 à 100 %. Il SHALL être masqué quand l'attribut n'existe pas, et ne SHALL pas dessiner de courbe.

#### Scenario: Valeur affichée
- **WHEN** l'humidité est 48,5
- **THEN** la jauge affiche « 48,5 % » (« 48,5 % » en français, « 48.5 % » en anglais)

#### Scenario: Pas de capteur
- **WHEN** l'attribut `current_humidity` est absent
- **THEN** le widget est masqué

#### Scenario: Valeur indisponible
- **WHEN** l'attribut vaut `unknown`
- **THEN** la jauge affiche « — » avec la mention « indisponible »

### Requirement: Widget Suivi de l'équipement
Le widget `core_sync_temp.widget.sync` SHALL montrer la température envoyée à chaque équipement, une alerte quand le suivi de la consigne est suspendu avec sa raison et son nombre de tentatives, et en infobulle l'écart entre la température envoyée et celle constatée par équipement. Il SHALL être masqué hors des thermostats `over_climate` qui publient ces données.

#### Scenario: Suivi suspendu
- **WHEN** `suspended` est vrai avec la raison `max_attempts` et 3 tentatives
- **THEN** le widget affiche une alerte avec la raison et « 3 tentatives »

#### Scenario: Température envoyée
- **WHEN** la température envoyée à `climate.clim_salon` est 20,5 °C
- **THEN** le widget affiche « climate.clim_salon : 20,5 °C »

#### Scenario: Thermostat sur interrupteur
- **WHEN** le thermostat est de type `over_switch`
- **THEN** le widget est masqué

### Requirement: Widget Demande à la chaudière
La ligne de demande à la chaudière SHALL montrer par une icône et un texte si ce thermostat demande la chaudière centrale. Elle SHALL être masquée quand le thermostat n'est pas rattaché à la chaudière centrale.

#### Scenario: Demande active
- **WHEN** le thermostat est rattaché à la chaudière et publie `is_calling_for_boiler` vrai
- **THEN** la ligne affiche une flamme et « Demande la chaudière »

#### Scenario: Pas de demande
- **WHEN** le thermostat est rattaché à la chaudière et publie `is_calling_for_boiler` faux
- **THEN** la ligne affiche « Ne demande pas la chaudière », même si un équipement est observé actif

#### Scenario: VTherm 13 sans attribut de demande
- **WHEN** les attributs de demande de VTherm 14 sont absents et que le thermostat est rattaché à la chaudière
- **THEN** la ligne conserve le comportement fondé sur `is_device_active`

#### Scenario: Donnée de demande invalide
- **WHEN** les attributs de demande de VTherm 14 sont présents mais que `is_calling_for_boiler` n'est pas un booléen
- **THEN** la demande est affichée comme indisponible, sans la déduire de l'activité observée

#### Scenario: Thermostat non rattaché
- **WHEN** le thermostat n'est pas rattaché à la chaudière centrale
- **THEN** la ligne est masquée

### Requirement: Widget Énergie du thermostat
Le widget `core_power.widget.energy` SHALL montrer la puissance moyenne du cycle (capteur `mean_power_cycle`) sur une courbe de 24 heures et l'énergie consommée (capteur `energy`) en compteur avec l'unité du capteur. La courbe SHALL être tracée en paliers : chaque valeur tient jusqu'à l'échantillon suivant, et la dernière jusqu'à la fin de la fenêtre. Il SHALL être masqué quand ni l'un ni l'autre capteur n'existe.

#### Scenario: Valeurs affichées
- **WHEN** la puissance moyenne du cycle est 420 W et l'énergie 12,4 kWh
- **THEN** le widget affiche « 420 W », « 12,4 kWh » et la courbe des 24 dernières heures

#### Scenario: Courbe en paliers
- **WHEN** la puissance moyenne du cycle passe de 300 W à 420 W entre deux cycles
- **THEN** la courbe reste à 300 W jusqu'à l'instant du nouvel échantillon, monte à la verticale jusqu'à 420 W, puis reste à 420 W jusqu'à la fin de la fenêtre, sans rampe entre les deux valeurs

#### Scenario: Curseur sur un palier
- **WHEN** le curseur est placé entre deux échantillons de la courbe
- **THEN** il lit la valeur de l'échantillon précédent, celle que montre le palier

#### Scenario: Température extérieure inchangée
- **WHEN** le widget Température extérieure est affiché
- **THEN** sa courbe reste tracée en ligne entre les échantillons

#### Scenario: Puissance de l'appareil non renseignée
- **WHEN** aucun capteur d'énergie ni de puissance moyenne n'existe
- **THEN** le widget est masqué

#### Scenario: Compteur indisponible
- **WHEN** le capteur d'énergie est `unavailable`
- **THEN** le compteur affiche « — » et la courbe reste affichée

### Requirement: Place des widgets de détail
La demande à la chaudière SHALL être dans la carte d'états ; les équipements, Auto TPI, l'énergie, l'humidité, le suivi et l'historique SHALL rester accessibles par des cartes de détail. Les contributions masquées SHALL garder leur place résolue.

#### Scenario: Ordre par défaut
- **WHEN** tous les détails sont disponibles
- **THEN** la demande de chaudière apparaît dans la carte d'états et les autres détails restent accessibles

#### Scenario: Cible absente
- **WHEN** le widget Équipements est retiré par un plugin tiers
- **THEN** les autres cartes de détail gardent leur ordre relatif

### Requirement: Langues, thème et écran étroit des widgets de détail
Les détails SHALL avoir leurs titres et libellés en anglais, français et allemand, utiliser les couleurs des thèmes clair et sombre et rester lisibles à 375 px, courbes comprises.

#### Scenario: Allemand
- **WHEN** la langue de l'utilisateur est l'allemand
- **THEN** les titres, les libellés et les axes des courbes des détails sont allemands

#### Scenario: Thème sombre
- **WHEN** le thème est sombre
- **THEN** les courbes, les jauges et les icônes utilisent les couleurs du thème

#### Scenario: Mobile
- **WHEN** la vue d'un thermostat est affichée à 375 px
- **THEN** les courbes occupent la largeur de la carte sans débordement et gardent leur résumé textuel

### Requirement: Taille des widgets de détail
Le widget Historique 24 h SHALL occuper deux colonnes et deux rangées, les widgets Apprentissage Auto TPI et Énergie du thermostat une colonne et deux rangées, et les autres cartes de détail une colonne et une rangée. Sur un écran étroit, chaque widget SHALL occuper une colonne en gardant ses rangées.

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

### Requirement: Shared widget visual hierarchy
Native and third-party widgets SHALL expose a compact visual hierarchy that distinguishes the title, primary value or state, secondary values, and alerts. The styling SHALL use Home Assistant theme variables and SHALL keep the existing widget host, plugin contract, and card fallback behavior unchanged.

#### Scenario: Primary value
- **WHEN** a widget presents one dominant measured value
- **THEN** the value is visually stronger than labels and secondary text without changing the accessible name or unit

#### Scenario: Widget state
- **WHEN** a widget presents loading, empty, unavailable, active, warning, error, or success information
- **THEN** it uses the shared state presentation with text or an icon in addition to any accent color

#### Scenario: Third-party widget
- **WHEN** a widget from a third-party plugin is rendered in the widget grid
- **THEN** the host preserves the shared card surface, border, radius, and theme variables while leaving the plugin's own content implementation intact

### Requirement: Restrained widget state accents
The dashboard SHALL indicate active and semantic states with a clear accent, drawn from the VTherm palette when the VTherm appearance is selected and from the Home Assistant theme otherwise, and status color SHALL NOT be the only state signal.

#### Scenario: Active state
- **WHEN** an active state is displayed in a widget
- **THEN** the accent uses the accent of the current appearance, together with its accessible text or icon

#### Scenario: Semantic alert
- **WHEN** warning, error, or success information is displayed
- **THEN** the dashboard uses the semantic color of the appearance together with an accessible text or icon

#### Scenario: Unchanged light and dark themes
- **WHEN** the user changes or reloads a Home Assistant theme
- **THEN** widget surfaces and state accents stay readable in the new theme, without any fixed background or text color

### Requirement: Compact widget presentation
Widget card content SHALL use consistent title, block, and control spacing without reducing the existing minimum touch target or changing grid dimensions.

#### Scenario: Dense desktop content
- **WHEN** widgets are displayed on a wide screen
- **THEN** titles and primary blocks remain compact while long values wrap and secondary rows keep their existing grid slots

#### Scenario: Narrow-screen content
- **WHEN** widgets are displayed at 360 px or 375 px
- **THEN** the styling adds no horizontal overflow and interactive controls retain the existing 44 px touch-target rule

### Requirement: Palette-driven widget accents
Widget cards, gauges, bars, value rows and state icons SHALL take their accent, active and semantic colors from the palette of the current appearance, so the widgets of one page read as one visual family.

#### Scenario: Active widget
- **WHEN** a widget presents an active state in the VTherm appearance
- **THEN** it uses the VTherm accent and keeps its text or icon signal

#### Scenario: Semantic widget
- **WHEN** a widget presents a warning, error or success
- **THEN** it uses the semantic color of the current appearance with an accessible text or icon

#### Scenario: Third-party widget
- **WHEN** a plugin widget is rendered in the widget grid
- **THEN** the shared surface, radius and accent are inherited from the current appearance without changing the plugin content

### Requirement: Palette border on every widget block
Every widget card SHALL carry a 3 px colored top border drawn from a rotation of five pastel tints of the current appearance. The tint SHALL be a stable function of the contribution identifier, not of its position. Color SHALL NOT be the only signal of a block.

#### Scenario: Neighbouring blocks
- **WHEN** two widget cards are shown side by side
- **THEN** their top borders differ by their tint, taken from the rotation of five

#### Scenario: The five tints
- **WHEN** the VTherm appearance is active
- **THEN** the rotation is the blue `#5f9df7`, the teal `#00b8a9`, the amber `#e0a63c`, the violet `#a78bfa` and the pink `#f472b6`

#### Scenario: Placement change
- **WHEN** the widgets are reordered, shown or hidden
- **THEN** every block keeps the tint it had for the same contribution identifier

#### Scenario: Third-party widget
- **WHEN** a plugin widget is rendered in the grid
- **THEN** the grid draws its top border from the rotation without changing the content of the plugin

#### Scenario: Home Assistant appearance
- **WHEN** the Home Assistant appearance is active
- **THEN** the five tints come from the variables of the theme and no literal color is used

### Requirement: Appearance change without reload
A change of appearance SHALL repaint the widgets of the visible page without a reload and without losing widget state.

#### Scenario: Switching appearance
- **WHEN** the user selects another appearance
- **THEN** the widgets on screen adopt the new palette immediately

#### Scenario: Widget grid geometry
- **WHEN** the appearance changes
- **THEN** the grid columns, row height, gap and minimum width stay unchanged

### Requirement: Commande de l'apprentissage Auto TPI
Le widget `core_tpi.widget.auto_tpi` SHALL dessiner, avec les composants de Home Assistant, un seul bouton : « Démarrer » quand l'état est `off`, « Arrêter » quand l'état est `active` ou `bootstrap`. Le bouton SHALL appeler le service `versatile_thermostat.set_auto_tpi_mode` avec l'entité `climate` du thermostat dans `entity_id`, et SHALL être désactivé pendant l'appel.
#### Scenario: Démarrer l'apprentissage
- **WHEN** l'état est `off` et que l'utilisateur clique sur « Démarrer »
- **THEN** le service est appelé avec `auto_tpi_mode: true` et `reinitialise: false` pour l'entité `climate` du thermostat

#### Scenario: Arrêter l'apprentissage
- **WHEN** l'état est `active` et que l'utilisateur clique sur « Arrêter »
- **THEN** le service est appelé avec `auto_tpi_mode: false` et `reinitialise: false`, sans confirmation

#### Scenario: Apprentissage en phase de démarrage
- **WHEN** l'état est `bootstrap`
- **THEN** le bouton affiche « Arrêter »

#### Scenario: Bouton pendant l'appel
- **WHEN** l'utilisateur a cliqué et que le service n'a pas encore répondu
- **THEN** le bouton est désactivé, et il est actif de nouveau à la réponse

#### Scenario: État affiché
- **WHEN** le service a répondu avec succès
- **THEN** le widget garde l'état du capteur `auto_tpi_learning` tant que Versatile Thermostat ne l'a pas changé, et ne montre pas d'état supposé

### Requirement: Réinitialisation des données à l'apprentissage Auto TPI
Tant que l'apprentissage est arrêté, le widget SHALL proposer un interrupteur « Réinitialiser les données d'apprentissage », éteint par défaut. Éteint, le démarrage reprend l'apprentissage. Allumé, le démarrage SHALL envoyer `reinitialise: true` seulement après la confirmation de l'utilisateur dans un dialogue de Home Assistant, et l'interrupteur SHALL revenir éteint après chaque appel.
#### Scenario: Reprise par défaut
- **WHEN** l'interrupteur est éteint et que l'utilisateur démarre l'apprentissage
- **THEN** le service reçoit `reinitialise: false`

#### Scenario: Réinitialisation confirmée
- **WHEN** l'interrupteur est allumé, que l'utilisateur clique sur « Démarrer » puis confirme le dialogue
- **THEN** le service reçoit `auto_tpi_mode: true` et `reinitialise: true`, et l'interrupteur revient éteint

#### Scenario: Réinitialisation annulée
- **WHEN** l'interrupteur est allumé, que l'utilisateur clique sur « Démarrer » puis annule ou ferme le dialogue
- **THEN** aucun appel n'est émis

#### Scenario: Interrupteur pendant l'apprentissage
- **WHEN** l'état est `active` ou `bootstrap`
- **THEN** l'interrupteur n'est pas affiché

### Requirement: Erreur de la commande de l'apprentissage Auto TPI
Quand l'appel du service échoue, le widget SHALL afficher le message de l'erreur dans le widget, dans une alerte de Home Assistant, SHALL réactiver le bouton et SHALL garder l'état du capteur. Il ne SHALL pas masquer l'erreur dans la console seule. L'alerte disparaît au clic suivant.
#### Scenario: Service refusé
- **WHEN** Versatile Thermostat refuse l'appel, par exemple parce que l'option Auto TPI vient d'être éteinte
- **THEN** une alerte d'erreur du widget donne le message de l'erreur, le bouton est actif et l'état affiché n'a pas changé

#### Scenario: Nouvelle tentative
- **WHEN** une alerte d'erreur est affichée et que l'utilisateur clique de nouveau sur le bouton
- **THEN** l'alerte disparaît pendant l'appel

### Requirement: Graphique sur deux rangées au moins
Un widget natif qui dessine un graphique SHALL déclarer `rows` de 2 ou plus.

#### Scenario: Widget natif avec un graphique
- **WHEN** un widget natif dessine une courbe ou un graphique temporel
- **THEN** sa contribution déclare `rows` de 2 ou plus, et un test échoue sinon

#### Scenario: Widget natif sans graphique
- **WHEN** un widget natif ne dessine aucun graphique, comme le widget Verrouillage
- **THEN** cette règle ne lui impose aucune taille

### Requirement: Carte commune des états natifs
Chaque page Overview et chaque vue d'ensemble d'un thermostat SHALL regrouper ses états natifs simples applicables dans une seule carte. Chaque ligne globale SHALL présenter une icône, un titre et une valeur dans une liste verticale unique, quelle que soit la largeur de l'écran. Les widgets tiers SHALL rester des cartes indépendantes.

#### Scenario: États globaux
- **WHEN** le mode central et la présence globale sont disponibles
- **THEN** une seule carte montre une ligne « Mode central » et une ligne « Présence », avec leur valeur respective

#### Scenario: Liste sur grand écran
- **WHEN** la carte d'états d'un thermostat contient dix lignes et que l'écran est large
- **THEN** les dix lignes restent dans une seule liste verticale

#### Scenario: Écran étroit
- **WHEN** la carte est affichée à 360 px
- **THEN** ses lignes restent lisibles sans défilement horizontal ni contenu tronqué

#### Scenario: Aucun état applicable
- **WHEN** aucun état natif de la page n'est applicable
- **THEN** aucune carte d'états vide n'est affichée

### Requirement: États de la carte globale
La carte d'états globale SHALL montrer, lorsqu'ils sont applicables, le mode central, la présence globale et l'état allumé/éteint de la chaudière centrale. Chaque ligne SHALL présenter une icône, un titre et une valeur. Les détails de chaudière SHALL rester dans un widget autonome.

#### Scenario: Mode central modifiable
- **WHEN** l'entité `select` du mode central publie ses options
- **THEN** la ligne affiche le titre « Mode central », sa valeur actuelle et un sélecteur contenant ces options
- **AND** choisir une option appelle `select.select_option` avec cette entité et l'option choisie

#### Scenario: Mode central indisponible
- **WHEN** l'entité du mode central est absente ou indisponible
- **THEN** aucun sélecteur actif n'est affiché et la valeur est signalée comme indisponible

#### Scenario: Chaudière active
- **WHEN** la chaudière centrale est activée et son état est allumé
- **THEN** la carte montre seulement sa ligne allumée/éteinte; la jauge et les équipements actifs ne sont pas dans cette carte

#### Scenario: Détails de chaudière
- **WHEN** la chaudière centrale est activée et ses données de comptage sont disponibles
- **THEN** un widget autonome montre sa disponibilité, son délai, la jauge des équipements actifs et la liste des demandeurs

#### Scenario: Chaudière désactivée
- **WHEN** la fonction chaudière centrale est désactivée
- **THEN** sa ligne et son widget de détails ne sont pas affichés

### Requirement: États de la carte du thermostat
La carte d'états du thermostat SHALL inclure les mesures intérieure et extérieure, la présence locale, les états de délestage, de mouvement, de fenêtre, de sécurité et de verrouillage, la demande de chaudière, la veille, la dérogation et l'inhibition, lorsque leurs sources sont applicables. Les âges de mesure SHALL avoir une icône, un titre et une valeur. Le mode central appliqué et le mode de ventilateur SHALL être dans Mode et action; l'action HVAC de ventilation reste dans les deux cartes.

#### Scenario: Fonctions configurées
- **WHEN** la présence, le mouvement, la fenêtre et le verrouillage sont configurés et leurs états disponibles
- **THEN** la carte montre une ligne distincte pour chacun de ces états

#### Scenario: Présence locale
- **WHEN** la présence est configurée pour un thermostat et son état propre indique l'absence
- **THEN** la ligne de présence du thermostat indique « Absent », indépendamment de la présence globale

#### Scenario: Demande de chaudière
- **WHEN** le thermostat est rattaché à une chaudière centrale active
- **THEN** la carte indique si ce thermostat demande la chaudière

#### Scenario: Ventilation
- **WHEN** un mode de ventilateur et une action HVAC de ventilation sont disponibles
- **THEN** Mode et action montre le mode de ventilateur et l'action HVAC, et la carte d'états garde aussi l'action HVAC

### Requirement: Visibilité et disponibilité des lignes d'état
Chaque ligne SHALL respecter indépendamment la configuration effective et la disponibilité de sa source. Dans la carte d'états du thermostat, une valeur `unknown` SHALL masquer sa ligne; une valeur `unavailable` SHALL rester signalée comme indisponible. Aucune valeur inconnue ou indisponible SHALL être présentée comme inactive.

#### Scenario: État actif et inactif
- **WHEN** la veille publiée passe de vrai à faux
- **THEN** la ligne passe de « veille active » à « veille inactive »

#### Scenario: Fonction désactivée
- **WHEN** la détection de mouvement n'est pas configurée
- **THEN** sa ligne est absente et les autres lignes restent affichées

#### Scenario: État inconnu
- **WHEN** la présence locale est configurée mais sa source indique `unknown`
- **THEN** sa ligne est absente, et elle n'est pas présentée comme « Absent »

#### Scenario: Date indisponible
- **WHEN** une date de dernière mesure est absente
- **THEN** sa ligne indique une valeur indisponible et non une date ou une durée inventée

### Requirement: Conservation des détails et des alertes
Le regroupement SHALL déplacer les informations sans perdre leurs détails, conditions d'affichage, raisons et alertes existants. Les informations répétées SHALL être évitées quand cela ne retire aucun détail ni signal d'alerte ; l'action HVAC de ventilation SHALL rester affichée dans les deux cartes.

#### Scenario: Mesure ancienne
- **WHEN** la dernière mesure intérieure dépasse le délai de sécurité effectif
- **THEN** sa ligne indique son âge en avertissement et donne la date complète en infobulle

#### Scenario: Fenêtre et sécurité
- **WHEN** une fenêtre ouverte a un effet et que la sécurité impose une part de chauffe
- **THEN** l'action configurée de la fenêtre et la part de chauffe imposée restent accessibles avec leurs libellés et alertes

#### Scenario: Chaudière avec demandeurs
- **WHEN** la chaudière a des demandeurs, une activation différée ou une alerte de disponibilité
- **THEN** les demandeurs, leur seuil, le délai et l'alerte applicables restent accessibles

#### Scenario: Présentation d'une alerte
- **WHEN** un état regroupé est en alerte
- **THEN** son avertissement reste lisible et accessible sans dépendre uniquement de la couleur
