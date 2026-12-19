# Spec Delta

## ADDED Requirements

### Requirement: Traductions du réglage des animations des tuiles
Le dashboard SHALL fournir les textes du réglage des animations des tuiles en anglais, français et allemand, conformément aux conventions de traduction des plugins natifs.

#### Scenario: Libellé anglais
- **WHEN** la langue résolue de l’utilisateur est l’anglais
- **THEN** le réglage est nommé « Thermostat tile animations » et son texte d’aide décrit son effet

#### Scenario: Libellé français
- **WHEN** la langue résolue de l’utilisateur est le français
- **THEN** le réglage est nommé « Animations des tuiles des thermostats » et son texte d’aide est traduit

#### Scenario: Libellé allemand
- **WHEN** la langue résolue de l’utilisateur est l’allemand
- **THEN** le réglage et son texte d’aide sont disponibles en allemand
