## MODIFIED Requirements

### Requirement: Chargeur des composants de Home Assistant
Le SDK SHALL exporter une fonction qui rend disponibles les composants de Home Assistant utilisés par le contrat de champs et qui indique, sans lever d'erreur, si le chargement a réussi et quels composants sont définis (par exemple `ha-spinner` ou `ha-circular-progress`). Le SDK ne fournit pas d'élément de formulaire partagé : chaque plugin rend ses champs avec le contrat. Plusieurs appels SHALL partager un seul chargement. Le chargeur SHALL ne pas attendre les composants que toutes les versions de Home Assistant n'ont pas, comme la liste de Home Assistant (`ha-list-base`, `ha-list-item-button`), et SHALL ne plus connaître `ha-md-list-item`, que Home Assistant a retiré.

#### Scenario: Appels répétés
- **WHEN** deux plugins appellent le chargeur en même temps
- **THEN** un seul chargement a lieu et les deux appels reçoivent le même résultat

#### Scenario: Composant retiré par Home Assistant
- **WHEN** le chargeur tourne sur Home Assistant 2026.11, qui ne définit pas `ha-md-list-item`, et que les composants attendus sont définis
- **THEN** il répond dès que ces composants sont définis, sans attendre la fin de son délai

#### Scenario: Composant optionnel absent
- **WHEN** les composants attendus sont définis mais que `ha-list-base` ou `ha-list-item-button` ne l'est pas
- **THEN** le chargeur répond sans attendre, et son résultat indique que ce composant n'est pas défini

### Requirement: Composants Home Assistant dans le harnais de test
Le harnais de test SHALL permettre de tester un composant de plugin qui utilise les composants de Home Assistant, sans Home Assistant : il fournit des éléments simulés des composants du contrat qui reçoivent les propriétés et émettent `value-changed` comme les vrais. Les éléments simulés SHALL comprendre la liste de Home Assistant (`ha-list-base`, `ha-list-item-button`), dont les entrées reçoivent leur adresse et leurs attributs.

#### Scenario: Test d'un champ entité
- **WHEN** un test change la valeur d'un sélecteur d'entités simulé
- **THEN** le composant du plugin propose le changement correspondant au brouillon

#### Scenario: Propriétés transmises
- **WHEN** un test lit un sélecteur simulé
- **THEN** il peut vérifier le sélecteur, la valeur, le libellé, l'aide et l'erreur transmis

#### Scenario: Entrée de liste de navigation
- **WHEN** un test dessine un menu avec la liste de Home Assistant simulée
- **THEN** il peut lire l'adresse, l'icône, le titre, le statut de chaque entrée et quelle entrée est la page courante
