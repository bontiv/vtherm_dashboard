# Spec Delta

## MODIFIED Requirements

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
Le dashboard SHALL déclarer, à la lecture de la liste des thermostats, la plage de versions du paquet Versatile Thermostat qu'il a vérifiées et la version de configuration dont son schéma embarqué est la description. Il SHALL continuer à déclarer la version majeure vérifiée la plus récente pour les clients qui ne lisent pas la plage. La version de configuration déclarée SHALL décrire l'origine du schéma et non la règle d'édition.

#### Scenario: Liste des thermostats
- **WHEN** l'administrateur lit la liste des thermostats
- **THEN** la réponse porte la plage de versions vérifiées du paquet Versatile Thermostat, sa version majeure la plus récente et la version de configuration dont le schéma embarqué est la description

#### Scenario: Version de configuration déclarée
- **WHEN** le schéma embarqué décrit la version de configuration 2.4 alors que l'entrée éditée est en version mineure 5
- **THEN** la version déclarée reste 2.4, et l'édition n'est pas refusée pour autant
