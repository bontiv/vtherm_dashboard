## MODIFIED Requirements

### Requirement: GitHub Release
La release SHALL créer une GitHub Release associée au tag avec l'archive en pièce jointe, marquée préversion si le tag a un suffixe de préversion. Les notes de la Release SHALL commencer par la section de la version dans `CHANGELOG.md`, suivie des notes générées par GitHub (changements fusionnés, auteurs et nouveaux contributeurs).

#### Scenario: Version stable
- **WHEN** le tag `v0.1.1` est publié
- **THEN** une GitHub Release `v0.1.1` non préversion contient l'archive

#### Scenario: Préversion
- **WHEN** le tag `v0.2.0-rc.1` est publié
- **THEN** la GitHub Release est marquée préversion

#### Scenario: Notes de la Release
- **WHEN** la GitHub Release `v0.1.1` est créée
- **THEN** ses notes commencent par la section `[0.1.1]` du changelog, puis contiennent les notes générées par GitHub avec les auteurs

#### Scenario: Nouvelle exécution
- **WHEN** la release est relancée pour un tag dont la GitHub Release existe
- **THEN** l'archive est remplacée, aucune seconde Release n'est créée et ses notes ne sont pas modifiées

## ADDED Requirements

### Requirement: Section du changelog de la release
La validation du tag SHALL échouer, avant toute construction ou publication, quand `CHANGELOG.md` n'a pas de section `## [<version>]` pour le tag, ou quand cette section est vide. La section extraite SHALL aller de son titre au titre de section suivant, titre exclu, et ne SHALL PAS inclure le titre lui-même.

#### Scenario: Section présente
- **WHEN** le tag `v0.3.0` est poussé et que `CHANGELOG.md` contient une section `## [0.3.0]` avec du contenu
- **THEN** la validation réussit

#### Scenario: Section absente
- **WHEN** le tag `v0.3.0` est poussé et que `CHANGELOG.md` n'a pas de section `## [0.3.0]`
- **THEN** la validation échoue avec un message qui nomme la version attendue, et rien n'est construit ni publié

#### Scenario: Section vide
- **WHEN** la section `## [0.3.0]` ne contient que des lignes vides
- **THEN** la validation échoue avec un message explicite

#### Scenario: Section voisine
- **WHEN** `CHANGELOG.md` contient les sections `[0.3.0]` et `[0.3.0-beta1]`
- **THEN** l'extraction de `0.3.0` ne contient rien de la section `[0.3.0-beta1]`
