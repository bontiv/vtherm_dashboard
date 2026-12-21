# Spec Delta

## MODIFIED Requirements

### Requirement: Positionnement déclaratif par contribution
Chaque contribution SHALL déclarer sa position avec exactement une des formes `first`, `last`, `before: <id>`, `after: <id>`, `replace: <id>` ou `remove: <id>`. Sans déclaration, la position par défaut est `last`. Aucune valeur numérique d'ordre n'est acceptée. Une carte tierce visant une contribution native regroupée SHALL être affichée au bord correspondant de sa carte principale, sans séparer ses lignes.

#### Scenario: Ajout en dernier
- **WHEN** une contribution déclare `last`
- **THEN** elle est placée après toutes les contributions déjà présentes dans le hook

#### Scenario: Après une cible
- **WHEN** une contribution déclare `after: core_tpi.tab.main`
- **THEN** elle est placée immédiatement après l'onglet `core_tpi.tab.main`

#### Scenario: Avant une cible
- **WHEN** une contribution déclare `before: core_tpi.tab.main`
- **THEN** elle est placée immédiatement avant l'onglet `core_tpi.tab.main`

#### Scenario: Forme invalide
- **WHEN** une contribution déclare plusieurs formes de position ou une valeur numérique
- **THEN** la contribution est refusée et l'erreur est signalée

#### Scenario: Après un état regroupé
- **WHEN** un widget tiers déclare `after` l'identifiant d'un état natif dans la carte commune
- **THEN** sa carte apparaît après la carte commune, et non entre ses lignes

#### Scenario: Avant un état regroupé
- **WHEN** un widget tiers déclare `before` l'identifiant d'un état natif dans la carte commune
- **THEN** sa carte apparaît avant la carte commune, et non entre ses lignes

#### Scenario: Contribution répartie entre cartes
- **WHEN** un widget tiers déclare `after` le preset natif, dont le preset est dans Mode et action et la dérogation dans la carte d'états
- **THEN** sa carte apparaît après Mode et action, la carte principale de cette contribution

### Requirement: Remplacement d'une contribution
Une contribution déclarant `replace: <id>` SHALL prendre la place de la cible, qui n'est plus affichée. Les contributions qui visaient la cible avec `before` ou `after` SHALL suivre le remplaçant. Lorsqu'une cible native est répartie entre des cartes communes, ses informations SHALL être retirées de toutes ces cartes et le remplacement tiers SHALL rester une carte indépendante.

#### Scenario: Remplacement de l'onglet de synchronisation
- **WHEN** un plugin déclare `replace: core_sync_temp.tab.main`
- **THEN** son onglet apparaît à la place de l'onglet remplacé, qui n'est plus affiché

#### Scenario: Cible remplacée suivie
- **WHEN** B déclarait `after: core_sync_temp.tab.main` et qu'un plugin remplace cette cible
- **THEN** l'onglet de B est placé après le remplaçant

#### Scenario: Remplacement d'un état regroupé
- **WHEN** un widget tiers remplace la contribution native de présence globale
- **THEN** la ligne de présence native disparaît, les autres lignes restent affichées et le remplaçant apparaît dans sa propre carte

### Requirement: Suppression d'une contribution
Une contribution déclarant `remove: <id>` SHALL retirer la cible de l'interface, y compris ses informations réparties entre des cartes communes. La contribution de suppression n'affiche aucun élément.

#### Scenario: Suppression d'un widget
- **WHEN** un plugin déclare `remove: core.widget.cycle` sur `thermostat_widget`
- **THEN** le widget `core.widget.cycle` n'apparaît plus

#### Scenario: Suppression d'un état regroupé
- **WHEN** un plugin supprime la contribution native de verrouillage
- **THEN** la ligne de verrouillage disparaît sans masquer les autres états

### Requirement: Visibilité conditionnelle
Une contribution SHALL pouvoir déclarer une condition de visibilité évaluée avec le contexte courant. Une contribution masquée ne SHALL pas être affichée, mais SHALL conserver sa place dans la résolution des positions. Pour une contribution native regroupée, son repère visuel est le bord de sa carte principale, même lorsque sa ligne est masquée.

#### Scenario: Condition devenue vraie
- **WHEN** la configuration du thermostat change et que la condition d'une contribution passe à vrai
- **THEN** la contribution apparaît à sa position résolue sans rechargement de la page

#### Scenario: Position stable
- **WHEN** une contribution B déclare `after` une contribution A non regroupée, que A est masquée puis qu'elle devient visible
- **THEN** B est affichée à la place qu'occuperait A, et A apparaît immédiatement avant B sans déplacer les autres contributions

#### Scenario: État regroupé masqué
- **WHEN** une contribution tierce est placée après un état natif regroupé dont la condition devient fausse
- **THEN** la ligne native disparaît et la contribution tierce reste placée après la carte principale lorsque celle-ci est affichée

#### Scenario: Condition en erreur
- **WHEN** l'évaluation de la condition lève une erreur
- **THEN** la contribution est masquée et l'erreur est signalée dans l'état du plugin
