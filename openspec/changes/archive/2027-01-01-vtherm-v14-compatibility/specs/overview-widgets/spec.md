## MODIFIED Requirements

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
