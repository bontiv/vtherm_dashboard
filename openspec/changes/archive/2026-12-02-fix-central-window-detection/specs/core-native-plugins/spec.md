## MODIFIED Requirements

### Requirement: Choix de la méthode de détection d'ouverture
Quand la fonctionnalité d'ouverture est active, l'onglet d'ouverture SHALL proposer un choix exclusif entre « Capteur d'ouverture » et « Chute de température », présenté comme un groupe de boutons, et n'afficher que les champs de la méthode choisie. La méthode initiale SHALL être déduite des valeurs : capteur si un capteur est renseigné ; sinon chute de température si le thermostat hérite de la configuration centrale de l'ouverture, ou si un seuil de détection est renseigné ; capteur sinon.

#### Scenario: Thermostat avec capteur
- **WHEN** l'onglet ouverture d'un thermostat qui a un capteur d'ouverture est affiché
- **THEN** « Capteur d'ouverture » est choisi et les seuils de détection automatique ne sont pas affichés

#### Scenario: Thermostat hérité sans capteur
- **WHEN** l'onglet ouverture d'un thermostat qui hérite de la configuration centrale de l'ouverture et n'a pas de capteur est affiché
- **THEN** « Chute de température » est choisi, et la section n'est pas signalée incomplète à cause du capteur

#### Scenario: Thermostat hérité sans capteur dont la configuration centrale n'a pas de seuil
- **WHEN** un thermostat hérite de la configuration centrale de l'ouverture, n'a pas de capteur, et la configuration centrale n'a pas de seuil de détection
- **THEN** « Chute de température » est choisi et la section n'est pas signalée incomplète

#### Scenario: Thermostat propre sans capteur ni seuil
- **WHEN** l'onglet ouverture d'un thermostat qui n'hérite pas de la configuration centrale de l'ouverture, sans capteur ni seuil de détection, est affiché
- **THEN** « Capteur d'ouverture » est choisi et la section est signalée incomplète tant que le capteur est vide

#### Scenario: Passage à la chute de température
- **WHEN** l'administrateur choisit « Chute de température »
- **THEN** le capteur d'ouverture est retiré du brouillon, et les seuils d'ouverture et de fermeture et la durée maximale sont affichés

#### Scenario: Retour au capteur
- **WHEN** l'administrateur revient à « Capteur d'ouverture »
- **THEN** les seuils de détection automatique propres au thermostat sont retirés du brouillon et le capteur est demandé

#### Scenario: Accessibilité du choix
- **WHEN** un lecteur d'écran atteint le choix de méthode
- **THEN** il annonce un groupe de boutons radio intitulé « Comment détecter une fenêtre ouverte ? » et l'option choisie

### Requirement: Activation des fonctionnalités par leur onglet
Chaque fonctionnalité que Versatile Thermostat propose pour le type de la configuration (ouverture, mouvement, puissance et présence pour tous ; panne de chauffage sans climate simple ; démarrage et arrêt automatiques pour `over_climate` sans régulation par vanne ; chaudière centrale pour la configuration générale) SHALL s'activer et se désactiver par l'interrupteur de son onglet. La valeur SHALL être enregistrée dans l'étape « features » du config flow. L'enregistrement d'une fonctionnalité active SHALL aussi soumettre le formulaire de son onglet, et SHALL renvoyer son interrupteur dans l'étape « features » à chaque enregistrement de son onglet.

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
- **THEN** aucun onglet ne propose le démarrage et l'arrêt automatiques

## ADDED Requirements

### Requirement: Configuration centrale de l'ouverture incomplète
Quand un thermostat hérite de la configuration centrale de l'ouverture et que celle-ci n'a pas ce que la méthode choisie demande (le seuil d'ouverture pour « Chute de température », le délai d'ouverture et l'action pour « Capteur d'ouverture »), l'onglet d'ouverture du thermostat SHALL avertir que la détection n'est pas active et proposer d'ouvrir la section d'ouverture de la configuration générale. Le thermostat SHALL ne pas compter ces valeurs comme manquantes.

#### Scenario: Chute de température sans seuil central
- **WHEN** un thermostat hérite de la configuration centrale de l'ouverture, n'a pas de capteur, et la configuration centrale n'a pas de seuil d'ouverture
- **THEN** l'onglet d'ouverture du thermostat affiche un avertissement indiquant que la détection n'est pas active tant que la configuration générale n'a pas de seuil d'ouverture, avec un lien vers la section d'ouverture de la configuration générale

#### Scenario: Configuration centrale complète
- **WHEN** un thermostat hérite de la configuration centrale de l'ouverture et la configuration centrale a ses délais, ses seuils, sa durée maximale et son action
- **THEN** aucun avertissement n'est affiché et la section a le statut hérité

#### Scenario: Statut du thermostat
- **WHEN** l'avertissement de configuration centrale incomplète est affiché
- **THEN** l'entrée « Ouverture » du menu du thermostat n'indique pas de valeur manquante
