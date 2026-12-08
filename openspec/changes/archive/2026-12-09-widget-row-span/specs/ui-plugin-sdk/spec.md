# Spec Delta

## MODIFIED Requirements

### Requirement: Taille d'un widget
Les contributions `global_widget` et `thermostat_widget` SHALL pouvoir déclarer `size`, objet facultatif `{ columns?, rows? }` où `columns` vaut 1, 2, 3 ou `"full"` et `rows`, nombre de rangées de 120 px de la grille, vaut 1, 2 ou 3. Sans `size`, la taille SHALL être une colonne et une rangée. Une valeur hors de ces ensembles, une clé inconnue, ou `size` sur un autre hook SHALL être refusée à l'enregistrement avec le chemin de l'élément fautif, et la compilation TypeScript SHALL échouer pour ces cas.

#### Scenario: Plugin existant
- **WHEN** un plugin publié avant ce changement déclare un widget sans `size`
- **THEN** il reste valide et son widget occupe une colonne et une rangée, qui grandit si son contenu est plus haut

#### Scenario: Taille valide
- **WHEN** un plugin déclare `size: { columns: 2, rows: 2 }` sur un `thermostat_widget`
- **THEN** la contribution est acceptée avec cette taille

#### Scenario: Colonnes invalides
- **WHEN** un plugin déclare `size: { columns: 4 }`
- **THEN** la compilation TypeScript échoue et `registerUiPlugin` refuse la contribution avec une erreur dont le chemin se termine par `size.columns`

#### Scenario: Clé inconnue
- **WHEN** un plugin déclare `size: { width: 2 }`
- **THEN** la contribution est refusée avec une erreur qui désigne `size`

#### Scenario: Autre hook
- **WHEN** un plugin déclare `size` sur une contribution `thermostat_config`
- **THEN** la compilation TypeScript échoue et la validation rejette la contribution

#### Scenario: Taille partielle
- **WHEN** un plugin déclare `size: { columns: "full" }`
- **THEN** `rows` prend la valeur 1

#### Scenario: Règle des graphiques documentée
- **WHEN** l'auteur d'un plugin lit la documentation de `size` dans le SDK ou dans le guide des hooks
- **THEN** elle lui dit qu'un widget qui dessine un graphique déclare `rows` de 2 ou plus, et qu'un widget d'un seul état ou d'une seule valeur garde une rangée de 120 px
