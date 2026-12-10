# core-config-management Specification

## Purpose
Définir comment le dashboard permet de créer, consulter et modifier la configuration du cœur de Versatile Thermostat (configuration générale et configuration par thermostat) avec les mêmes règles que le config flow de Versatile Thermostat.

## Requirements

### Requirement: Configuration générale
Le dashboard SHALL fournir une page de configuration générale qui édite la configuration centrale de Versatile Thermostat (entrée de type `thermostat_central_config`). Cette configuration est unique.

#### Scenario: Configuration centrale existante
- **WHEN** l'administrateur ouvre la configuration générale et qu'une configuration centrale existe
- **THEN** les sections du hook `general_config` affichent ses valeurs courantes

#### Scenario: Configuration centrale absente
- **WHEN** aucune configuration centrale n'existe
- **THEN** la page propose de la créer et n'affiche aucune section tant que l'administrateur n'a pas commencé la création

#### Scenario: Création de la configuration centrale
- **WHEN** l'administrateur commence la création de la configuration centrale
- **THEN** le menu de la configuration générale liste les sections Principal, TPI et Avancé, aux valeurs par défaut de Versatile Thermostat, et l'action Créer remplace l'action Enregistrer

#### Scenario: Configuration centrale créée
- **WHEN** l'administrateur crée une configuration centrale complète
- **THEN** elle est créée avec les valeurs des trois sections, et la configuration générale affiche toutes ses sections

#### Scenario: Unicité
- **WHEN** une configuration centrale existe déjà
- **THEN** le dashboard ne propose pas d'en créer une seconde

### Requirement: Liste et sélection des thermostats
Le dashboard SHALL lister les thermostats Versatile Thermostat existants (hors configuration centrale) avec leur nom et leur type (`over_switch`, `over_climate`, `over_valve`), et SHALL ouvrir la configuration d'un thermostat à la sélection.

#### Scenario: Ouverture d'un thermostat
- **WHEN** l'administrateur sélectionne un thermostat
- **THEN** les onglets du hook `thermostat_config` applicables à son type sont affichés avec ses valeurs

### Requirement: Création d'un thermostat
Le dashboard SHALL permettre de créer un thermostat dans une page de configuration dont le menu liste, dans cet ordre, les sections Principal, Sous-jacents, TPI (quand le type l'utilise) et Avancé, avec un brouillon nouveau. La création SHALL commencer par un écran de choix du type, avant la page de configuration. La création SHALL être refusée tant que la configuration est incomplète selon les règles du config flow de Versatile Thermostat, et le dashboard SHALL indiquer les éléments manquants par section.

#### Scenario: Choix du type
- **WHEN** l'administrateur démarre une création, avec ou sans configuration centrale
- **THEN** un écran propose les types `over_switch`, `over_climate` et `over_valve`, sans le type central, sans menu de sections

#### Scenario: Choix du type par cartes
- **WHEN** l'écran de choix du type est affiché
- **THEN** chaque type est une carte cliquable, focusable et de nom accessible son titre, qui dit ce que le type commande et donne des exemples d'appareils, avec les couleurs du thème, trois cartes côte à côte sur un écran large et empilées sur un écran étroit, sans aucune carte sélectionnée à l'arrivée, et aucune action Continuer

#### Scenario: Type choisi
- **WHEN** l'administrateur clique une carte, ou l'active par Entrée ou Espace, sur l'écran de choix du type, par exemple celle de `over_climate`
- **THEN** la page de configuration s'ouvre sur la section Principal, première du menu, avec un brouillon du type choisi

#### Scenario: Retour au choix du type
- **WHEN** l'administrateur est dans une section de la création et ouvre le segment « Nouveau thermostat » du fil d'ariane
- **THEN** l'écran de choix du type est affiché avec la carte du type choisi sélectionnée, sans perdre le brouillon, et changer de type garde les valeurs que le nouveau type accepte

#### Scenario: Sections de la création
- **WHEN** l'administrateur crée un thermostat `over_climate` sans régulation par vanne
- **THEN** le menu liste Principal, Sous-jacents et Avancé dans cet ordre, sans TPI, et ne liste ni la vue d'ensemble, ni les fonctionnalités, ni les presets, ni les sections des plugins tiers

#### Scenario: Sections qui dépendent du type
- **WHEN** l'administrateur passe d'un `over_switch` à un `over_climate` sans régulation par vanne
- **THEN** la section TPI disparaît du menu, et Principal reste la première section

#### Scenario: Configuration incomplète
- **WHEN** l'administrateur tente de créer un thermostat sans nom, sans capteur de température ou sans entité sous-jacente
- **THEN** la création est refusée, chaque section concernée indique ses champs manquants et la liste des éléments manquants est affichée, par section et avec les libellés traduits, dans une alerte d'avertissement en haut de la page de configuration, avant la carte de la section, jusqu'à ce que plus rien ne manque

#### Scenario: Champ obligatoire vide
- **WHEN** l'administrateur ouvre, pendant une création, une section qui a un champ obligatoire encore vide
- **THEN** ce champ est affiché dans la couleur d'erreur du thème de Home Assistant, signalé comme invalide aux technologies d'assistance et accompagné du mot « Obligatoire », et il revient à l'apparence normale dès qu'il est rempli, alors que les champs d'un thermostat existant ne changent pas

#### Scenario: Création refusée par Versatile Thermostat
- **WHEN** Versatile Thermostat refuse la création à cause d'une valeur d'une section
- **THEN** l'erreur est affichée sur le champ concerné, la section est marquée en erreur dans le menu, et le brouillon de création est conservé

#### Scenario: Création réussie
- **WHEN** l'administrateur valide une configuration complète et valide
- **THEN** le thermostat est créé, apparaît dans la liste et sa page s'ouvre sur sa vue d'ensemble

#### Scenario: Création sans configuration centrale
- **WHEN** aucune configuration centrale n'existe et l'administrateur crée un thermostat `over_switch` avec un nom, un capteur de température, un capteur de température extérieure et une entité sous-jacente
- **THEN** le thermostat est créé avec ses propres coefficients TPI et paramètres avancés, aux valeurs par défaut de Versatile Thermostat sauf s'il les a modifiés dans les sections TPI et Avancé, et toutes ses options de configuration centrale valent "non"

#### Scenario: Abandon de la création
- **WHEN** l'administrateur quitte la création après avoir renseigné un champ
- **THEN** le dashboard demande confirmation avant de perdre le brouillon de création, comme pour un thermostat existant

### Requirement: Modification avec brouillon explicite
Les modifications d'une configuration SHALL être conservées dans un brouillon jusqu'à l'enregistrement explicite. Le dashboard SHALL signaler les modifications non enregistrées et permettre de les annuler.

#### Scenario: Modification non enregistrée
- **WHEN** l'administrateur modifie un champ sans enregistrer
- **THEN** un indicateur de modifications non enregistrées est affiché et la configuration réelle est inchangée

#### Scenario: Annulation
- **WHEN** l'administrateur annule ses modifications
- **THEN** les champs reprennent les valeurs enregistrées

#### Scenario: Changement de section
- **WHEN** l'administrateur passe d'une section à une autre du menu d'un même thermostat
- **THEN** le brouillon est conservé sans confirmation

#### Scenario: Départ avec brouillon
- **WHEN** l'administrateur change de thermostat, d'onglet supérieur ou de configuration avec des modifications non enregistrées, ou ferme la page
- **THEN** le dashboard demande confirmation avant de les perdre

### Requirement: Enregistrement atomique
L'enregistrement des modifications passant par le config flow SHALL appliquer l'ensemble de ces modifications ou aucune. Après un enregistrement réussi, la prise en compte de la configuration par Versatile Thermostat (rechargement de l'entrée) SHALL suivre le comportement de Versatile Thermostat, sans rechargement supplémentaire provoqué par le dashboard.

#### Scenario: Enregistrement réussi
- **WHEN** l'administrateur enregistre un brouillon valide
- **THEN** la configuration du thermostat contient les nouvelles valeurs

#### Scenario: Enregistrement refusé
- **WHEN** une valeur du brouillon est invalide
- **THEN** aucune valeur n'est enregistrée et les erreurs sont affichées sur les champs concernés

### Requirement: Températures de preset hors config flow
Les températures de preset SHALL être lues et modifiées par les entités `number.*` que Versatile Thermostat expose, pour les presets de chaque thermostat et pour ceux de la configuration centrale. Le dashboard SHALL ne pas les écrire dans la configuration du config flow. Elles font partie du brouillon, mais leur enregistrement n'est pas couvert par l'atomicité du config flow.

#### Scenario: Presets dans le brouillon
- **WHEN** le brouillon contient des champs du config flow et des températures de preset
- **THEN** le config flow est enregistré d'abord, puis chaque température est appliquée à son entité `number`

#### Scenario: Échec d'une température
- **WHEN** l'application d'une température de preset est refusée par Home Assistant
- **THEN** l'erreur est affichée sur le champ concerné et la configuration déjà enregistrée par le config flow est conservée

#### Scenario: Presets centraux
- **WHEN** l'administrateur modifie une température de preset dans la configuration générale
- **THEN** la valeur est appliquée à l'entité `number` de la configuration centrale

### Requirement: Validation équivalente au config flow
Le dashboard SHALL refuser les mêmes configurations que le config flow de Versatile Thermostat, avec la même cause, et SHALL afficher l'erreur sur le champ fautif ou, à défaut, sur le formulaire.

#### Scenario: Entité inconnue
- **WHEN** un champ désigne une entité qui n'a pas d'état dans Home Assistant
- **THEN** l'erreur "entité inconnue" est affichée sur ce champ

#### Scenario: Deux méthodes de détection d'ouverture
- **WHEN** un capteur d'ouverture et les seuils de détection automatique sont renseignés ensemble
- **THEN** l'erreur "une seule méthode de détection" est affichée

#### Scenario: Configuration centrale requise
- **WHEN** une option "utiliser la configuration centrale" est activée et qu'aucune configuration centrale n'existe
- **THEN** l'erreur "configuration centrale requise" est affichée

#### Scenario: Code de verrouillage
- **WHEN** le code de verrouillage n'est pas composé de quatre chiffres
- **THEN** l'erreur "code de verrouillage incorrect" est affichée

#### Scenario: Nombre d'entités de régulation par vanne
- **WHEN** le nombre d'entités d'ouverture ou de fermeture ne correspond pas au nombre d'entités sous-jacentes
- **THEN** l'erreur "nombre d'entités incorrect" est affichée

#### Scenario: Évolution des règles de Versatile Thermostat
- **WHEN** le config flow installé de Versatile Thermostat refuse une configuration
- **THEN** le dashboard la refuse aussi, sans règle de validation propre qui diverge

### Requirement: Champs non modifiés soumis au config flow
Quand le dashboard soumet un formulaire du config flow de Versatile Thermostat, un champ que le brouillon ne modifie pas SHALL recevoir la valeur que ce formulaire propose, comme l'écran de Home Assistant. À défaut de proposition, il SHALL recevoir la valeur enregistrée, puis la valeur par défaut du formulaire.

#### Scenario: Option centrale non modifiée à la création
- **WHEN** aucune configuration centrale n'existe et une création ne modifie pas l'option "contrôle par l'entité centrale", dont la valeur par défaut du formulaire est "oui"
- **THEN** le formulaire reçoit "non", la valeur que Versatile Thermostat propose, et la création n'est pas refusée avec l'erreur "configuration centrale requise"

#### Scenario: Champ non modifié d'une configuration existante
- **WHEN** l'administrateur enregistre une modification de l'onglet principal d'un thermostat sans toucher à son cycle
- **THEN** le cycle enregistré reste inchangé

### Requirement: Héritage de la configuration centrale
Pour chaque section qui le permet (principale, TPI, presets, ouverture, mouvement, puissance, présence, avancée, verrouillage, détection de panne de chauffage), un thermostat SHALL pouvoir utiliser la configuration centrale ou une configuration propre. Quand l'héritage est actif, les champs propres SHALL être masqués et les valeurs centrales affichées en lecture seule.

#### Scenario: Héritage actif
- **WHEN** l'option "utiliser la configuration centrale" d'une section est activée
- **THEN** les champs propres sont masqués et les valeurs de la configuration centrale sont affichées en lecture seule

#### Scenario: Héritage désactivé
- **WHEN** l'administrateur désactive l'option
- **THEN** les champs propres de la section sont affichés et modifiables

#### Scenario: Pas de configuration centrale
- **WHEN** aucune configuration centrale n'existe
- **THEN** les options d'héritage sont désactivées, forcées à "non" et accompagnées d'une explication

#### Scenario: Autres options qui exigent une configuration centrale
- **WHEN** aucune configuration centrale n'existe et l'onglet principal d'un thermostat est affiché
- **THEN** les options "contrôle par l'entité centrale" et "utilisé par la chaudière centrale" sont désactivées, affichées à "non" et accompagnées de la même explication

### Requirement: Fonctionnalités désactivées
Quand une fonctionnalité est désactivée, l'enregistrement SHALL retirer les valeurs propres à cette fonctionnalité de la configuration, comme le fait Versatile Thermostat. La fonctionnalité "démarrage et arrêt automatiques" désactivée SHALL remettre son niveau à "aucun".

#### Scenario: Fenêtre désactivée
- **WHEN** l'administrateur désactive la fonctionnalité d'ouverture et enregistre
- **THEN** le capteur d'ouverture et les seuils de détection ne figurent plus dans la configuration

#### Scenario: Démarrage et arrêt automatiques
- **WHEN** la fonctionnalité de démarrage et d'arrêt automatiques est désactivée et enregistrée
- **THEN** son niveau vaut "aucun"

### Requirement: Valeurs par défaut
Les champs SHALL recevoir les valeurs par défaut de Versatile Thermostat. Les bornes de température par défaut et le pas SHALL dépendre de l'unité de température de Home Assistant.

#### Scenario: Unité en degrés Celsius
- **WHEN** un thermostat est créé alors que l'unité est le degré Celsius
- **THEN** la température minimale vaut 7, la maximale 35 et le pas 0,1

#### Scenario: Unité en degrés Fahrenheit
- **WHEN** l'unité est le degré Fahrenheit
- **THEN** la température minimale vaut 45, la maximale 95 et le pas 1,0

### Requirement: Compatibilité avec la version de Versatile Thermostat
Le dashboard SHALL éditer une configuration seulement quand sa version majeure de configuration est supportée ET quand la version numérique du paquet Versatile Thermostat installé est dans la plage vérifiée, tout suffixe étant ignoré. Une version sans partie numérique lisible SHALL être traitée comme non vérifiée. Sinon la configuration SHALL être en lecture seule, avec un message explicite.

#### Scenario: Version majeure de configuration supportée et paquet vérifié
- **WHEN** une entrée a une version majeure de configuration supportée et que le paquet Versatile Thermostat installé a une version dans la plage vérifiée
- **THEN** la configuration est modifiable, quelle que soit la version mineure de configuration de l'entrée

#### Scenario: Pré-version d'une version supportée
- **WHEN** le paquet installé a une version comme `11.0.0.beta1`, `11.0.0b1` ou `11.2.3-rc1` dont la partie numérique est dans la plage vérifiée
- **THEN** la configuration est modifiable, comme pour la version finale

#### Scenario: Version de configuration plus récente
- **WHEN** une entrée a une version majeure de configuration supérieure à celle supportée
- **THEN** la configuration est en lecture seule et un message indique d'utiliser l'interface de Home Assistant ou de mettre à jour le dashboard

#### Scenario: Version majeure du paquet non vérifiée
- **WHEN** la partie numérique de la version du paquet Versatile Thermostat est hors de la plage vérifiée, par exemple inférieure à la borne basse ou égale ou supérieure à la borne haute exclue
- **THEN** la configuration est en lecture seule et le message indique que la version installée n'est pas celle que le dashboard sait éditer, et d'utiliser l'interface de Home Assistant ou de mettre à jour le dashboard

#### Scenario: Version du paquet inconnue
- **WHEN** la version du paquet Versatile Thermostat ne peut pas être lue ou n'a aucune partie numérique analysable
- **THEN** la configuration est en lecture seule et le message indique que la version installée n'a pas pu être vérifiée

### Requirement: Versions déclarées au tableau de bord
Le dashboard SHALL déclarer, à la lecture de la liste des thermostats, la plage de versions du paquet Versatile Thermostat qu'il a vérifiées et la version de configuration dont son schéma embarqué est la description. La version de configuration déclarée SHALL décrire l'origine du schéma et non la règle d'édition.

#### Scenario: Liste des thermostats
- **WHEN** l'administrateur lit la liste des thermostats
- **THEN** la réponse porte la plage de versions vérifiées du paquet Versatile Thermostat et la version de configuration dont le schéma embarqué est la description

#### Scenario: Version de configuration déclarée
- **WHEN** le schéma embarqué décrit la version de configuration 2.4 alors que l'entrée éditée est en version mineure 5
- **THEN** la version déclarée reste 2.4, et l'édition n'est pas refusée pour autant

### Requirement: Alignement de la version minimale de vtherm_api
Le dashboard SHALL déclarer une version minimale de `vtherm_api` identique à celle que son `manifest.json` exige, et une divergence SHALL faire échouer la suite de tests avant publication.

#### Scenario: Version minimale alignée
- **WHEN** la version minimale déclarée par le code est égale au requirement `vtherm_api` du manifeste
- **THEN** la vérification faite au chargement porte la même exigence que le paquet installé par Home Assistant et aucun contrôle supplémentaire n'est requis

#### Scenario: Divergence entre le code et le manifeste
- **WHEN** le manifeste exige une version de `vtherm_api` différente de la version minimale déclarée par le code
- **THEN** la suite de tests échoue en nommant les deux valeurs

### Requirement: Lecture seule annoncée par une raison
Le dashboard SHALL annoncer chaque configuration en lecture seule avec une raison technique stable, et SHALL appliquer la même décision au chemin d'écriture qu'au chemin de lecture, de sorte qu'une écriture sur une configuration en lecture seule soit refusée avec la même raison.

#### Scenario: Écriture sur une configuration en lecture seule
- **WHEN** une écriture est demandée sur une configuration que le dashboard considère en lecture seule
- **THEN** l'écriture est refusée avec la raison annoncée par la lecture, et aucune modification n'est envoyée à Versatile Thermostat

#### Scenario: Raison inchangée pour une version non vérifiée
- **WHEN** une configuration est en lecture seule parce que la version du paquet n'a pas pu être vérifiée
- **THEN** la raison technique annoncée reste celle déjà publiée par le dashboard, afin de ne pas rompre ses consommateurs

### Requirement: Presets hors du verrou de version
Le verrou de version SHALL porter sur la configuration décrite par le schéma embarqué et SHALL NOT s'étendre aux températures de preset. Une température de preset n'a pas de version de configuration : le dashboard SHALL ne lui appliquer aucune vérification de version propre, et SHALL laisser son écriture au chemin d'enregistrement, qui peut la refuser pour ses propres raisons.

#### Scenario: Écriture d'une température de preset
- **WHEN** une température de preset est enregistrée par la commande d'enregistrement
- **THEN** aucune vérification de version n'est faite sur la température elle-même, seule la décision prise par l'enregistrement de la configuration s'applique

#### Scenario: Configuration en lecture seule
- **WHEN** la configuration d'un thermostat est en lecture seule
- **THEN** aucune température de preset n'est appliquée, parce que l'enregistrement de la configuration a refusé, et non parce que la température aurait sa propre règle de version

#### Scenario: Absence de version à comparer
- **WHEN** l'administrateur modifie une température de preset alors que la version de configuration de l'entrée change de version mineure
- **THEN** la température reste modifiable : une version mineure de configuration ne concerne que le schéma, pas les entités `number` des presets

### Requirement: Accès et langue
La configuration SHALL être réservée aux administrateurs. Les libellés, aides et messages d'erreur SHALL suivre les règles de la spec `internationalization` : anglais, français et allemand fournis, anglais par défaut.

#### Scenario: Utilisateur non administrateur
- **WHEN** un utilisateur non administrateur ouvre le dashboard
- **THEN** aucune page de configuration n'est accessible

#### Scenario: Langue non fournie
- **WHEN** la langue de l'utilisateur n'est pas fournie par le dashboard
- **THEN** les libellés et les messages d'erreur de validation sont affichés en anglais

### Requirement: Changement de type pendant la création
Pendant la création d'un thermostat, changer de type SHALL conserver les valeurs déjà saisies que le nouveau type accepte et SHALL retirer du brouillon celles qu'il n'accepte pas : un champ que son formulaire n'a plus, ou une entité dont le domaine n'est plus accepté.

#### Scenario: Valeurs communes conservées
- **WHEN** l'administrateur a renseigné le nom, le capteur de température et une entité sous-jacente `switch` d'un `over_switch`, puis choisit `over_valve`
- **THEN** le nom et le capteur de température sont conservés, l'entité `switch` est retirée des entités sous-jacentes, et les champs de la section Sous-jacents sont ceux d'un `over_valve`

#### Scenario: Entités compatibles conservées
- **WHEN** l'administrateur a choisi une entité sous-jacente `climate` d'un `over_climate`, puis choisit `over_switch`, dont les entités sous-jacentes acceptent le domaine `climate`
- **THEN** l'entité est conservée

#### Scenario: Valeurs propres à l'ancien type retirées
- **WHEN** l'administrateur a coché l'inversion de l'interrupteur d'un `over_switch`, puis choisit `over_climate`
- **THEN** cette valeur ne fait plus partie du brouillon et n'est pas envoyée à la création

### Requirement: Pièce d'un thermostat
La pièce d'un thermostat SHALL être celle que Home Assistant donne à son entité climate : la pièce propre de l'entité quand elle en a une, sinon celle de l'appareil de son entrée Versatile Thermostat. Le dashboard SHALL afficher les noms de pièce et d'étage tels que Home Assistant les connaît au moment de l'affichage.

#### Scenario: Pièce de l'appareil
- **WHEN** l'appareil d'un thermostat est dans la pièce « Salle de bain »
- **THEN** le thermostat est rattaché à « Salle de bain »

#### Scenario: Pièce de l'entité
- **WHEN** l'appareil d'un thermostat est dans « Salon » et que son entité climate a sa propre pièce « Bureau »
- **THEN** le thermostat est rattaché à « Bureau »

#### Scenario: Renommage
- **WHEN** l'administrateur renomme la pièce « Bureau » en « Bureau parental » dans Home Assistant alors que la liste est affichée
- **THEN** l'en-tête de la pièce affiche le nouveau nom sans rechargement de la page

### Requirement: Liste des thermostats par pièce
La liste par pièce SHALL regrouper les thermostats par pièce, chaque groupe ayant un en-tête avec l'icône et le nom de la pièce, et ses thermostats triés par nom. Les groupes SHALL être ordonnés par étage, de l'étage le plus haut au plus bas, puis par nom de pièce ; quand des étages existent, l'en-tête SHALL indiquer l'étage. Les thermostats sans pièce SHALL former un dernier groupe « Sans pièce ».

#### Scenario: Plusieurs thermostats dans une pièce
- **WHEN** deux thermostats sont dans la pièce « Salon »
- **THEN** ils apparaissent tous deux sous l'en-tête « Salon », triés par nom

#### Scenario: Étages
- **WHEN** la pièce « Chambre » est au premier étage et « Salon » au rez-de-chaussée
- **THEN** le groupe « Chambre » précède le groupe « Salon », et chaque en-tête indique son étage

#### Scenario: Sans pièce
- **WHEN** un thermostat n'a de pièce ni par son appareil ni par son entité
- **THEN** il apparaît dans le groupe « Sans pièce », en dernier, sans lien pour lui attribuer une pièce

#### Scenario: Aucune pièce dans la maison
- **WHEN** aucun thermostat n'a de pièce
- **THEN** la liste est affichée sans en-tête de groupe, triée par nom, et sans le choix de l'ordre

### Requirement: Choix du regroupement
Quand au moins un thermostat a une pièce, la liste des thermostats SHALL proposer un choix entre « Par étage », « Par pièce » et « Par nom ». « Par étage » SHALL n'être proposé que si au moins une pièce des thermostats est sur un étage. Le regroupement par défaut SHALL être « Par étage », ou « Par pièce » quand « Par étage » n'est pas proposé. Le choix SHALL être mémorisé dans le navigateur de l'utilisateur et la liste SHALL fonctionner avec le regroupement par défaut quand la mémorisation est impossible.

#### Scenario: Première ouverture
- **WHEN** l'administrateur ouvre l'onglet Thermostats sans avoir jamais choisi d'ordre, et que des pièces sont sur des étages
- **THEN** la liste est regroupée par étage et le choix « Par étage » est sélectionné

#### Scenario: Liste par nom
- **WHEN** l'administrateur choisit « Par nom »
- **THEN** la liste affiche tous les thermostats triés par nom, sans en-tête de pièce

#### Scenario: Retour sur la page
- **WHEN** l'administrateur revient sur l'onglet Thermostats après avoir choisi « Par nom »
- **THEN** la liste est toujours triée par nom

#### Scenario: Choix « Par pièce » conservé
- **WHEN** l'administrateur avait choisi « Par pièce » avant l'ajout du choix « Par étage »
- **THEN** la liste est toujours regroupée par pièce

#### Scenario: Maison sans étage
- **WHEN** des thermostats ont une pièce mais qu'aucune de ces pièces n'est sur un étage
- **THEN** le choix ne propose que « Par pièce » et « Par nom », et la liste est regroupée par pièce, même si « Par étage » avait été mémorisé

#### Scenario: Navigation privée
- **WHEN** le navigateur refuse l'accès au stockage local
- **THEN** la liste est regroupée par étage, ou par pièce quand la maison n'a pas d'étage, et le choix fonctionne pour la durée de la page

### Requirement: Pièce dans le sélecteur de thermostat
Le sélecteur de thermostat du menu de gauche SHALL ordonner les thermostats comme la liste regroupée par pièce et SHALL afficher chaque thermostat sous la forme « pièce · nom », ou par son seul nom quand il n'a pas de pièce.

#### Scenario: Sélecteur
- **WHEN** l'administrateur ouvre le sélecteur de thermostat
- **THEN** les thermostats du premier étage précèdent ceux du rez-de-chaussée, et chacun est libellé avec sa pièce

### Requirement: Présentation de l'héritage
L'option d'héritage d'une section SHALL être présentée par un interrupteur « Personnaliser pour ce thermostat », éteint quand la section utilise la configuration centrale, qui écrit l'inverse de l'option de Versatile Thermostat. Quand l'héritage est actif, les valeurs centrales SHALL être affichées en pastilles compactes « libellé : valeur », les entités par leur nom, suivies d'un lien qui ouvre la même section de la configuration générale.

#### Scenario: Section héritée
- **WHEN** l'onglet ouverture d'un thermostat utilise la configuration centrale
- **THEN** l'interrupteur « Personnaliser pour ce thermostat » est éteint, et les délais et l'action centraux sont affichés en pastilles avec le lien « Modifier la configuration centrale »

#### Scenario: Personnalisation
- **WHEN** l'administrateur allume l'interrupteur « Personnaliser pour ce thermostat »
- **THEN** l'option `use_window_central_config` vaut faux dans le brouillon et les champs propres de la section sont affichés

#### Scenario: Valeur centrale vide
- **WHEN** la configuration centrale n'a aucune valeur pour les champs de la section
- **THEN** une mention indique que les valeurs par défaut de Versatile Thermostat s'appliquent

#### Scenario: Lien avec brouillon
- **WHEN** l'administrateur suit le lien vers la configuration centrale avec des modifications non enregistrées
- **THEN** le dashboard demande confirmation avant de quitter le thermostat

### Requirement: Appearance page outside the central configuration
The Appearance page SHALL be a browser preference and SHALL NOT be a field, a section or a draft of the central configuration entry. It SHALL stay reachable and usable whether or not a central configuration exists, and it SHALL show no Save, Create or unsaved-changes indicator.

#### Scenario: No central configuration
- **WHEN** no central configuration exists and the user opens the Appearance page
- **THEN** the page offers both appearances and applies the choice at once

#### Scenario: Central configuration unsaved
- **WHEN** the central configuration form holds unsaved changes and the user changes the appearance
- **THEN** the unsaved changes of the form are neither saved nor discarded by the change of appearance

#### Scenario: Nothing written to Home Assistant
- **WHEN** the user changes the appearance
- **THEN** no configuration entry of Versatile Thermostat is written

### Requirement: Thermostat list by floor
The list by floor SHALL group the thermostats by floor of Home Assistant, each group having a heading with the icon and the name of the floor. The floors SHALL be ordered from the top floor down. Inside a floor, the thermostats SHALL be ordered by room name, then by name. The thermostats of an area without floor SHALL form a "No floor" group after the floors, and the thermostats without area a last "No area" group.

#### Scenario: Top floor first
- **WHEN** the area "Bedroom" is on the first floor (level 1) and the area "Living room" on the ground floor (level 0)
- **THEN** the group of the first floor comes before the group of the ground floor

#### Scenario: Rooms inside a floor
- **WHEN** the ground floor has the areas "Office" and "Kitchen", with the thermostats "Radiator" in "Office" and "Floor heating" in "Kitchen"
- **THEN** under the heading of the ground floor, "Floor heating" comes before "Radiator", because "Kitchen" comes before "Office"

#### Scenario: Floor without level
- **WHEN** a floor of Home Assistant has no level
- **THEN** its group comes after the floors that have a level, the floors without level being ordered by name

#### Scenario: Area without floor
- **WHEN** a thermostat is in an area that is on no floor, while other areas are on floors
- **THEN** it appears in the "No floor" group, after the floors and before the "No area" group

#### Scenario: Renamed floor
- **WHEN** the administrator renames a floor or changes its icon in Home Assistant while the list by floor is displayed
- **THEN** the heading of the floor shows the new name and icon without reloading the page

#### Scenario: Floor icon
- **WHEN** a floor has no icon of its own in Home Assistant
- **THEN** its heading shows a default floor icon

### Requirement: Formulaires du config flow filtrés par le backend
Le backend SHALL fournir au dashboard, par la commande WebSocket `vtherm_dashboard/get_config_schemas` réservée aux administrateurs, la description des formulaires livrée avec le dashboard, ajustée par des filtres selon l'installation au moment de l'appel. Un filtre SHALL seulement changer des valeurs de champs existants, sans ajouter ni retirer de formulaire ou de champ.

#### Scenario: Algorithme enregistré
- **GIVEN** le plugin `vtherm_smartpi` a enregistré l'algorithme `smartpi`
- **WHEN** un administrateur envoie `vtherm_dashboard/get_config_schemas`
- **THEN** chaque champ `proportional_function` de la réponse propose `["tpi", "smartpi"]`, dans les formulaires sur interrupteur, sur vanne et de régulation par vanne

#### Scenario: Aucun algorithme enregistré
- **WHEN** aucun plugin n'a enregistré d'algorithme et un administrateur envoie la commande
- **THEN** la réponse est identique à la description livrée avec le dashboard

#### Scenario: Structure inchangée
- **WHEN** un administrateur envoie la commande
- **THEN** la réponse contient les mêmes formulaires et, dans chacun, les mêmes champs dans le même ordre que la description livrée

#### Scenario: Enregistrement après le démarrage
- **GIVEN** un plugin enregistre un algorithme après le chargement du dashboard
- **WHEN** un administrateur envoie de nouveau la commande
- **THEN** la réponse contient ce nouvel algorithme

#### Scenario: Filtre en échec
- **GIVEN** un filtre lève une erreur
- **WHEN** un administrateur envoie la commande
- **THEN** l'erreur est journalisée, la réponse réussit et garde la description telle qu'elle était avant ce filtre, les filtres suivants étant appliqués

#### Scenario: Utilisateur non administrateur
- **WHEN** un utilisateur non administrateur envoie la commande
- **THEN** la commande est refusée avec l'erreur `unauthorized`
