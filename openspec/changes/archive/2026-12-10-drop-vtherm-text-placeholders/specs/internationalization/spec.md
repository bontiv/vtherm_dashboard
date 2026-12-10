# Spec Delta

## ADDED Requirements

### Requirement: Textes de Versatile Thermostat sans paramètre
Les catalogues des plugins natifs SHALL ne reprendre aucun texte de Versatile Thermostat qui contient un paramètre `{nom}`, car seul le config flow de Versatile Thermostat lui donne une valeur. Un texte facultatif (aide d'un champ, description d'un onglet) SHALL être ignoré. Un texte obligatoire (titre, libellé, option, preset, message d'erreur) SHALL être signalé comme manquant tant que le dashboard ne fournit pas le sien.

#### Scenario: Aide d'un champ avec un paramètre
- **WHEN** l'aide d'un champ dans les traductions de Versatile Thermostat contient `{plugins_link}`
- **THEN** le catalogue n'a pas cette aide : le champ garde son indication du dashboard et n'affiche aucun texte avec `{plugins_link}`

#### Scenario: Description d'un onglet avec un paramètre
- **WHEN** la description d'un onglet dans les traductions de Versatile Thermostat contient un paramètre et que le dashboard ne donne pas de description pour cet onglet
- **THEN** l'onglet s'affiche sans description

#### Scenario: Texte obligatoire avec un paramètre
- **WHEN** le libellé d'un champ dans les traductions de Versatile Thermostat contient un paramètre et que le dashboard ne donne pas de libellé pour ce champ
- **THEN** la génération des catalogues échoue en nommant le plugin, la langue et la clé

#### Scenario: Texte propre au dashboard
- **WHEN** le dashboard donne son propre texte pour une clé dont le texte de Versatile Thermostat contient un paramètre
- **THEN** le catalogue contient le texte du dashboard
