# Spec Delta

## ADDED Requirements

### Requirement: Formulaires du config flow filtrés par le backend
Le backend SHALL fournir au dashboard, par la commande WebSocket `vtherm_dashboard/get_config_schemas` réservée aux administrateurs, la description des formulaires livrée avec le dashboard, ajustée par des filtres selon l'installation au moment de l'appel. Un filtre SHALL seulement changer des valeurs de champs existants, sans ajouter ni retirer de formulaire ou de champ.

#### Scenario: Algorithme enregistré
- **GIVEN** le plugin `vtherm_smartpi` a enregistré l'algorithme `smartpi`
- **WHEN** un administrateur envoie `vtherm_dashboard/get_config_schemas`
- **THEN** chaque champ `proportional_function` de la réponse propose `["tpi", "smartpi"]`, dans les formulaires sur interrupteur, sur vanne et de régulation par vanne

#### Scenario: Aucun algorithme enregistré
- **WHEN** aucun plugin n'a enregistré d'algorithme et un administrateur envoie la commande
- **THEN** la réponse est identique à la description livrée avec le dashboard

#### Scenario: Structure inchangée
- **WHEN** un administrateur envoie la commande
- **THEN** la réponse contient les mêmes formulaires et, dans chacun, les mêmes champs dans le même ordre que la description livrée

#### Scenario: Enregistrement après le démarrage
- **GIVEN** un plugin enregistre un algorithme après le chargement du dashboard
- **WHEN** un administrateur envoie de nouveau la commande
- **THEN** la réponse contient ce nouvel algorithme

#### Scenario: Filtre en échec
- **GIVEN** un filtre lève une erreur
- **WHEN** un administrateur envoie la commande
- **THEN** l'erreur est journalisée, la réponse réussit et garde la description telle qu'elle était avant ce filtre, les filtres suivants étant appliqués

#### Scenario: Utilisateur non administrateur
- **WHEN** un utilisateur non administrateur envoie la commande
- **THEN** la commande est refusée avec l'erreur `unauthorized`
