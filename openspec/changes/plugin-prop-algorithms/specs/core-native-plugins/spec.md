# Spec Delta

## ADDED Requirements

### Requirement: Formulaires fournis par le backend
Les onglets natifs SHALL prendre les attributs des champs (options, limites, valeurs par défaut) dans les formulaires filtrés que fournit le backend, pour les formulaires et les champs que la copie embarquée dans le dashboard connaît. Avant la réponse, ou quand la commande échoue ou n'existe pas, ils SHALL utiliser la copie embarquée.

#### Scenario: Formulaires reçus après l'affichage
- **GIVEN** un onglet est affiché avec la copie embarquée
- **WHEN** les formulaires filtrés arrivent
- **THEN** l'onglet est redessiné avec leurs attributs, sans changer les valeurs du brouillon

#### Scenario: Champ inconnu de la copie embarquée
- **WHEN** les formulaires filtrés contiennent un formulaire ou un champ que la copie embarquée ne connaît pas
- **THEN** ce formulaire ou ce champ est ignoré

#### Scenario: Formulaires filtrés indisponibles
- **WHEN** la commande échoue ou n'existe pas (backend plus ancien)
- **THEN** les onglets utilisent la copie embarquée, comme avant, et restent utilisables sans message d'erreur

### Requirement: Algorithmes proportionnels enregistrés par les plugins
Chaque champ "fonction proportionnelle" des onglets natifs (onglet type sur interrupteur, onglet type sur vanne, onglet de régulation par vanne) SHALL proposer TPI, puis les algorithmes enregistrés dans Versatile Thermostat que donnent les formulaires filtrés, puis la valeur actuelle si elle manque encore. Chaque option SHALL apparaître une seule fois, en création comme en modification.

#### Scenario: Thermostat TPI avec un algorithme enregistré
- **GIVEN** un plugin thermostat a enregistré l'algorithme `smartpi`
- **WHEN** l'administrateur ouvre l'onglet type d'un thermostat sur interrupteur dont la fonction proportionnelle vaut `tpi`
- **THEN** le champ propose `tpi` puis `smartpi`, et choisir `smartpi` le place dans le brouillon

#### Scenario: Thermostat sur vanne et régulation par vanne
- **GIVEN** un plugin thermostat a enregistré l'algorithme `smartpi`
- **WHEN** l'administrateur ouvre l'onglet type d'un thermostat sur vanne ou l'onglet de régulation par vanne d'un thermostat sur climate
- **THEN** le champ propose `tpi` puis `smartpi`

#### Scenario: Création d'un thermostat
- **GIVEN** un plugin thermostat a enregistré l'algorithme `smartpi`
- **WHEN** l'administrateur crée un thermostat sur interrupteur
- **THEN** le champ vaut `tpi` par défaut et propose aussi `smartpi`

#### Scenario: Algorithme dont le plugin a été retiré
- **GIVEN** aucun algorithme n'est enregistré
- **WHEN** l'onglet d'un thermostat dont la fonction proportionnelle vaut `smartpi` est affiché
- **THEN** le champ propose `tpi` puis `smartpi`, et garde `smartpi` sélectionné

#### Scenario: Pas de doublon
- **GIVEN** l'algorithme `smartpi` est enregistré
- **WHEN** l'onglet d'un thermostat dont la fonction proportionnelle vaut `smartpi` est affiché
- **THEN** `smartpi` apparaît une seule fois dans les options

#### Scenario: Formulaires filtrés indisponibles pour l'algorithme
- **WHEN** les formulaires filtrés ne peuvent pas être lus
- **THEN** le champ propose `tpi` et la valeur actuelle, comme avant

### Requirement: Libellé d'un algorithme enregistré
L'option d'un algorithme enregistré SHALL afficher son libellé traduit quand le catalogue de l'onglet contient la clé `option.proportional_function.<nom>`, et sinon le nom enregistré de l'algorithme.

#### Scenario: Algorithme sans traduction
- **GIVEN** l'algorithme `smartpi` est enregistré et aucun catalogue ne le traduit
- **WHEN** le champ est affiché
- **THEN** l'option porte le texte `smartpi`
