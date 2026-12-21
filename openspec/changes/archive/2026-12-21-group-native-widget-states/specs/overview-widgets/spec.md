# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Ordre de lecture des widgets
Le conteneur SHALL garder l'ordre résolu des placements comme ordre du DOM, de lecture et de tabulation, sauf pour les contributions natives regroupées et les placements tiers à la limite de leurs cartes communes. Les lignes natives d'une carte SHALL garder leur ordre résolu relatif.

#### Scenario: Tabulation
- **WHEN** l'utilisateur parcourt les cartes avec la touche de tabulation
- **THEN** le focus suit l'ordre affiché et respecte l'ordre résolu, sous réserve de l'exception des cartes communes

#### Scenario: Pas de remplissage dense
- **WHEN** un widget de deux colonnes ne tient pas à la fin d'une rangée
- **THEN** il passe à la rangée suivante et les widgets suivants ne le dépassent pas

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

### Requirement: Taille des widgets de base
La température, Mode et action, la carte d'états et les cartes de base restantes SHALL tenir dans la grille et grandir avec leur contenu sans le couper. Sur un écran étroit, chaque carte SHALL occuper une colonne.

#### Scenario: Une colonne
- **WHEN** la vue d'un thermostat est affichée à 1 440 px
- **THEN** la carte d'états et Mode et action occupent chacune une colonne de la grille

#### Scenario: Écran étroit
- **WHEN** la vue est affichée à 375 px
- **THEN** les cartes sont en une colonne sans débordement horizontal

### Requirement: Mise en page de la page Overview
La page Overview SHALL montrer une carte d'états globale, le résumé des thermostats et les cartes de détails applicables de chaudière, de puissance et de température extérieure. Les contributions masquées SHALL garder leur place résolue.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions centrales sont actives
- **THEN** le mode central, la présence et l'état de chaudière sont regroupés dans une carte, et les autres détails restent accessibles

#### Scenario: Chaudière masquée
- **WHEN** la chaudière centrale est éteinte dans la configuration
- **THEN** sa ligne et ses détails sont masqués sans masquer les autres états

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

### Requirement: Place des widgets de fonctions
Les états de fenêtre, mouvement, délestage et verrouillage SHALL apparaître dans la carte d'états commune, sous réserve de leur visibilité. Leurs détails et les autres cartes SHALL rester accessibles.

#### Scenario: Ordre par défaut
- **WHEN** toutes les fonctions sont actives
- **THEN** leurs quatre états apparaissent comme lignes de la carte commune

#### Scenario: Fenêtre masquée
- **WHEN** la détection de fenêtre est éteinte
- **THEN** la ligne Mouvement reste affichée si sa fonction est applicable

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

### Requirement: Place des widgets de détail
La demande à la chaudière SHALL être dans la carte d'états ; les équipements, Auto TPI, l'énergie, l'humidité, le suivi et l'historique SHALL rester accessibles par des cartes de détail. Les contributions masquées SHALL garder leur place résolue.

#### Scenario: Ordre par défaut
- **WHEN** tous les détails sont disponibles
- **THEN** la demande de chaudière apparaît dans la carte d'états et les autres détails restent accessibles

#### Scenario: Cible absente
- **WHEN** le widget Équipements est retiré par un plugin tiers
- **THEN** les autres cartes de détail gardent leur ordre relatif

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

### Requirement: Widget Chaudière centrale
La carte d'états SHALL montrer uniquement si la chaudière est allumée ou éteinte (`central_boiler_state`). Un widget autonome SHALL montrer la disponibilité, l'activation différée, le nombre d'équipements actifs sur une jauge avec seuil, ainsi que la liste des demandeurs et leurs liens. Le widget autonome SHALL être masqué si la fonction est éteinte ou ses sources absentes.

#### Scenario: Chaudière appelée
- **WHEN** la chaudière est allumée, avec 3 demandeurs pour un seuil de 2
- **THEN** la carte d'états affiche la ligne « Chaudière : allumée » et le widget autonome affiche la jauge à « 3 », le repère 2 et les trois noms

#### Scenario: Activation différée
- **WHEN** `activation_scheduled` est vrai avec `delayed_activation_sec` à 30
- **THEN** le widget autonome affiche un sablier et « activation dans 30 s », sans ajouter cette ligne à la carte d'états

#### Scenario: Chaudière non prête
- **WHEN** `is_central_boiler_ready` est faux
- **THEN** le widget autonome affiche une alerte « Chaudière non prête »

#### Scenario: Fonction éteinte
- **WHEN** la chaudière centrale n'est pas activée dans la configuration centrale
- **THEN** ses informations sont masquées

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

### Requirement: Widget Demande à la chaudière
La ligne de demande à la chaudière SHALL montrer par une icône et un texte si ce thermostat demande la chaudière centrale. Elle SHALL être masquée quand le thermostat n'est pas rattaché à la chaudière centrale.

#### Scenario: Demande active
- **WHEN** le thermostat est rattaché à la chaudière et que son équipement est actif
- **THEN** la ligne affiche une flamme et « Demande la chaudière »

#### Scenario: Pas de demande
- **WHEN** le thermostat est rattaché à la chaudière et que son équipement est éteint
- **THEN** la ligne affiche « Ne demande pas la chaudière »

#### Scenario: Thermostat non rattaché
- **WHEN** le thermostat n'est pas rattaché à la chaudière centrale
- **THEN** la ligne est masquée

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
