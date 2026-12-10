# Spec Delta

## MODIFIED Requirements

### Requirement: Plugin `core_humidity`
Le plugin `core_humidity` SHALL fournir, pour les thermostats uniquement, l'onglet d'humidité : l'activation et le capteur d'humidité. Quand le capteur n'est pas renseigné, le dashboard SHALL proposer le capteur d'humidité détecté par Versatile Thermostat à partir du capteur de température. La description de l'onglet SHALL être un texte du dashboard qui ne nomme pas le capteur détecté : seule la suggestion du champ du capteur le montre.

#### Scenario: Détection
- **WHEN** l'onglet est ouvert sans capteur configuré et qu'un capteur candidat est détecté
- **THEN** ce capteur est proposé comme valeur suggérée

#### Scenario: Fonctionnalité désactivée
- **WHEN** l'administrateur désactive l'humidité et enregistre
- **THEN** le capteur d'humidité est retiré de la configuration

#### Scenario: Description de l'onglet
- **WHEN** l'onglet d'humidité est affiché en français
- **THEN** sa description est « Utilisez un capteur d'humidité externe. », sans paramètre ni nom de capteur
