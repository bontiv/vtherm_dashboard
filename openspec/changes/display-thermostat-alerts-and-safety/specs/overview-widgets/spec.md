# Spec Delta

## MODIFIED Requirements

### Requirement: Widget Alertes et raisons
Le widget `core.widget.alerts` SHALL lister les messages actifs (`messages`) avec icône et texte traduit, la sécurité (`safety_manager.safety_state`), les pannes chauffage/refroidissement (`heating_failure_detection_manager`), l'état non prêt (`is_ready` faux), les équipements indisponibles ou non initialisés (infobulle), l'âge des mesures et l'inhibition, en distinguant erreur (critiques) et avertissement. Sans alerte, il SHALL afficher une validation.

#### Scenario: Message actif
- **WHEN** `messages` contient `overpowering_detected`
- **THEN** le widget affiche une alerte avec une icône, le texte « Délestage actif » et la couleur d'avertissement

#### Scenario: Mode sécurité actif
- **WHEN** `messages` contient `safety_detected` ou `safety_manager.safety_state` vaut `on`
- **THEN** le widget affiche une alerte « Mode sécurité actif » avec son icône et la couleur d'erreur, sans doublon si les deux sont présents

#### Scenario: Panne de chauffage détectée
- **WHEN** `heating_failure_detection_manager.heating_failure_state` vaut `on`
- **THEN** le widget affiche une alerte avec une icône, le texte « Panne de chauffage » et la couleur d'erreur, et n'affiche pas « Aucune alerte »

#### Scenario: Panne de refroidissement détectée
- **WHEN** `heating_failure_detection_manager.cooling_failure_state` vaut `on`
- **THEN** le widget affiche une alerte avec une icône, le texte « Panne de refroidissement » et la couleur d'erreur, et n'affiche pas « Aucune alerte »

#### Scenario: Mesure ancienne
- **WHEN** la dernière mesure intérieure date de 12 minutes et que le délai de sécurité effectif est de 5 minutes
- **THEN** le widget affiche « il y a 12 minutes » en couleur d'avertissement avec la date complète en infobulle

#### Scenario: Délai de sécurité inconnu
- **WHEN** aucun délai de sécurité n'est connu
- **THEN** l'âge de la mesure s'affiche sans couleur d'avertissement

#### Scenario: Équipement indisponible
- **WHEN** `unavailable_underlying_entities` contient `switch.radiateur_salon`
- **THEN** le widget montre une alerte de ton erreur dont l'infobulle liste `switch.radiateur_salon`

#### Scenario: Rien à signaler
- **WHEN** aucun message n'est actif, aucune panne ni sécurité n'est active, que le thermostat est prêt, non inhibé et que les mesures sont récentes
- **THEN** le widget affiche « Aucune alerte » avec une icône de validation et les deux âges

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

#### Scenario: Trente thermostats
- **WHEN** l'état d'une entité qui n'appartient à aucun thermostat change
- **THEN** le widget n'est pas redessiné
