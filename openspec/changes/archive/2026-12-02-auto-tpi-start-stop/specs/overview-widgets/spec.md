# Spec Delta

## MODIFIED Requirements

### Requirement: Affichage seul
Les widgets contribués par un plugin natif (identifiant de plugin commençant par `core`) SHALL afficher l'état de fonctionnement sans le modifier : ils ne SHALL appeler aucun service de Home Assistant ni dessiner aucun bouton de commande, à l'unique exception du widget Apprentissage Auto TPI (`core_tpi.widget.auto_tpi`). Les widgets contribués par un autre plugin SHALL pouvoir appeler les services de Home Assistant et dessiner des commandes, sans que le dashboard les en empêche.
#### Scenario: Aucun appel de service
- **WHEN** un widget d'un plugin natif autre que le widget Apprentissage Auto TPI est affiché et que l'utilisateur interagit avec lui
- **THEN** aucun appel `callService` n'est émis
#### Scenario: Widget natif sans commande
- **WHEN** un widget d'un plugin natif autre que le widget Apprentissage Auto TPI est affiché
- **THEN** aucun bouton de commande (mode, preset, verrou, contournement de fenêtre, mode central, apprentissage) n'est dessiné
#### Scenario: Seul le widget Apprentissage Auto TPI commande
- **WHEN** le widget Apprentissage Auto TPI est affiché
- **THEN** il dessine la commande de l'apprentissage, et aucun autre widget natif ne dessine de commande
#### Scenario: Widget de plugin tiers qui écrit
- **WHEN** un widget contribué par un plugin tiers appelle `hass.callService` à la suite d'une action de l'utilisateur
- **THEN** l'appel est émis vers Home Assistant sans être bloqué par le dashboard
#### Scenario: Widget de plugin tiers qui commande
- **WHEN** un plugin tiers contribue un widget qui dessine un bouton de commande
- **THEN** le widget est affiché avec son bouton

### Requirement: Widget Apprentissage Auto TPI
Le widget `core_tpi.widget.auto_tpi` SHALL montrer par une icône l'état de l'apprentissage (`disabled`, `off`, `bootstrap`, `active`), les cycles appris, les coefficients calculés, la confiance du modèle, la constante de temps thermique, l'état de la capacité de chauffe, le statut du dernier apprentissage et son début. Il SHALL proposer de démarrer et d'arrêter l'apprentissage (exigence « Commande de l'apprentissage Auto TPI »), et SHALL être masqué hors de TPI, quand l'option Auto TPI est éteinte ou que l'état est `disabled`.
#### Scenario: Apprentissage actif
- **WHEN** l'état est `active` avec 42 cycles de chauffe, `calculated_coef_int` à 0,55 et `calculated_coef_ext` à 0,012
- **THEN** le widget affiche l'icône « actif », « 42 cycles » et « coef. int 0,55 · coef. ext 0,012 »
#### Scenario: Confiance du modèle
- **WHEN** `model_confidence` vaut 0,62 (Versatile Thermostat la publie de 0 à 1)
- **THEN** le widget affiche une barre de confiance à 62 %
#### Scenario: Statut du dernier apprentissage
- **WHEN** `last_learning_status` contient un motif d'arrêt
- **THEN** le widget affiche ce texte tel que Versatile Thermostat le donne
#### Scenario: Option éteinte
- **WHEN** l'option Auto TPI n'est pas activée
- **THEN** le widget est masqué
#### Scenario: Apprentissage arrêté
- **WHEN** l'état est `off`
- **THEN** le widget reste affiché avec « Arrêté » et les derniers résultats

## ADDED Requirements

### Requirement: Commande de l'apprentissage Auto TPI
Le widget `core_tpi.widget.auto_tpi` SHALL dessiner, avec les composants de Home Assistant, un seul bouton : « Démarrer » quand l'état est `off`, « Arrêter » quand l'état est `active` ou `bootstrap`. Le bouton SHALL appeler le service `versatile_thermostat.set_auto_tpi_mode` avec l'entité `climate` du thermostat dans `entity_id`, et SHALL être désactivé pendant l'appel.
#### Scenario: Démarrer l'apprentissage
- **WHEN** l'état est `off` et que l'utilisateur clique sur « Démarrer »
- **THEN** le service est appelé avec `auto_tpi_mode: true` et `reinitialise: false` pour l'entité `climate` du thermostat

#### Scenario: Arrêter l'apprentissage
- **WHEN** l'état est `active` et que l'utilisateur clique sur « Arrêter »
- **THEN** le service est appelé avec `auto_tpi_mode: false` et `reinitialise: false`, sans confirmation

#### Scenario: Apprentissage en phase de démarrage
- **WHEN** l'état est `bootstrap`
- **THEN** le bouton affiche « Arrêter »

#### Scenario: Bouton pendant l'appel
- **WHEN** l'utilisateur a cliqué et que le service n'a pas encore répondu
- **THEN** le bouton est désactivé, et il est actif de nouveau à la réponse

#### Scenario: État affiché
- **WHEN** le service a répondu avec succès
- **THEN** le widget garde l'état du capteur `auto_tpi_learning` tant que Versatile Thermostat ne l'a pas changé, et ne montre pas d'état supposé

### Requirement: Réinitialisation des données à l'apprentissage Auto TPI
Tant que l'apprentissage est arrêté, le widget SHALL proposer un interrupteur « Réinitialiser les données d'apprentissage », éteint par défaut. Éteint, le démarrage reprend l'apprentissage. Allumé, le démarrage SHALL envoyer `reinitialise: true` seulement après la confirmation de l'utilisateur dans un dialogue de Home Assistant, et l'interrupteur SHALL revenir éteint après chaque appel.
#### Scenario: Reprise par défaut
- **WHEN** l'interrupteur est éteint et que l'utilisateur démarre l'apprentissage
- **THEN** le service reçoit `reinitialise: false`

#### Scenario: Réinitialisation confirmée
- **WHEN** l'interrupteur est allumé, que l'utilisateur clique sur « Démarrer » puis confirme le dialogue
- **THEN** le service reçoit `auto_tpi_mode: true` et `reinitialise: true`, et l'interrupteur revient éteint

#### Scenario: Réinitialisation annulée
- **WHEN** l'interrupteur est allumé, que l'utilisateur clique sur « Démarrer » puis annule ou ferme le dialogue
- **THEN** aucun appel n'est émis

#### Scenario: Interrupteur pendant l'apprentissage
- **WHEN** l'état est `active` ou `bootstrap`
- **THEN** l'interrupteur n'est pas affiché

### Requirement: Erreur de la commande de l'apprentissage Auto TPI
Quand l'appel du service échoue, le widget SHALL afficher le message de l'erreur dans le widget, dans une alerte de Home Assistant, SHALL réactiver le bouton et SHALL garder l'état du capteur. Il ne SHALL pas masquer l'erreur dans la console seule. L'alerte disparaît au clic suivant.
#### Scenario: Service refusé
- **WHEN** Versatile Thermostat refuse l'appel, par exemple parce que l'option Auto TPI vient d'être éteinte
- **THEN** une alerte d'erreur du widget donne le message de l'erreur, le bouton est actif et l'état affiché n'a pas changé

#### Scenario: Nouvelle tentative
- **WHEN** une alerte d'erreur est affichée et que l'utilisateur clique de nouveau sur le bouton
- **THEN** l'alerte disparaît pendant l'appel
