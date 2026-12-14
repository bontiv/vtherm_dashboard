# Spec Delta

## REMOVED Requirements

### Requirement: Fonctionnalités désactivées
**Reason**: Cette exigence mentionnait la remise à « aucun » du niveau de démarrage et d'arrêt automatiques, fonctionnalité supprimée de Versatile Thermostat 13.0.0 et du dashboard. Elle est remplacée par l'exigence « Nettoyage des fonctionnalités désactivées » sans ce scénario.
**Migration**: La gestion du niveau de démarrage et d'arrêt automatiques relève désormais exclusivement du plugin `vtherm_auto_start_stop`.

## ADDED Requirements

### Requirement: Nettoyage des fonctionnalités désactivées
Quand une fonctionnalité est désactivée, l'enregistrement SHALL retirer les valeurs propres à cette fonctionnalité de la configuration, comme le fait Versatile Thermostat.

#### Scenario: Fenêtre désactivée
- **WHEN** l'administrateur désactive la fonctionnalité d'ouverture et enregistre
- **THEN** le capteur d'ouverture et les seuils de détection ne figurent plus dans la configuration
