# Spec Delta

## MODIFIED Requirements

### Requirement: Échec signalé par le bouton et dans la carte
Quand l'enregistrement est refusé ou n'aboutit pas, le bouton Enregistrer SHALL passer en rouge (couleur d'erreur du thème) avec une icône d'alerte pendant environ deux secondes. Les erreurs des champs SHALL rester affichées sur les champs ; les erreurs générales SHALL être affichées dans la carte, au-dessus des actions, avec un message d'erreur de Home Assistant. Le message affiché SHALL toujours être un texte lisible, jamais la représentation brute d'un objet.

#### Scenario: Valeur refusée
- **WHEN** l'enregistrement est refusé à cause d'une valeur d'un champ
- **THEN** le bouton passe en rouge avec l'icône d'alerte, l'erreur est affichée sur le champ et le brouillon est conservé

#### Scenario: Erreur générale
- **WHEN** l'enregistrement est refusé avec une erreur qui ne concerne aucun champ
- **THEN** le message traduit de l'erreur est affiché dans la carte, au-dessus des actions

#### Scenario: Échec de la connexion
- **WHEN** l'enregistrement échoue parce que Home Assistant ne répond pas
- **THEN** le bouton passe en rouge, un avertissement au-dessus des actions dit que le résultat est inconnu et propose de relire la configuration, et le brouillon est conservé

#### Scenario: Commande refusée par Home Assistant
- **WHEN** la commande d'enregistrement est rejetée par Home Assistant avec une erreur qui porte un code et un message
- **THEN** le bouton passe en rouge, le message de l'erreur est affiché au-dessus des actions et le brouillon est conservé

#### Scenario: Erreur sans message
- **WHEN** la commande d'enregistrement est rejetée avec une valeur qui ne porte aucun message
- **THEN** un texte traduit qui dit que l'enregistrement a échoué est affiché, sans `[object Object]`

## ADDED Requirements

### Requirement: Unknown result after a lost connection
When the connection to Home Assistant is lost before the answer of the save command, the dashboard SHALL NOT claim that the save failed. It SHALL show a warning above the actions that says the result is unknown and offer an action that reads the configuration again. The Save button SHALL show the alert, the draft SHALL be kept, and the warning SHALL stay until the next save, discard or reading again.

#### Scenario: Connection lost during the save
- **GIVEN** the administrator changed the opening threshold of the Window section of the central configuration
- **WHEN** they save and the connection drops before Home Assistant answers
- **THEN** the button turns red with the alert icon, a warning says that the connection was lost and that the configuration may have been saved, and it offers "Read the configuration again"

#### Scenario: Reading again after a save that worked
- **GIVEN** the warning of an unknown result is shown and the values were written by Home Assistant
- **WHEN** the connection is back and the administrator chooses "Read the configuration again"
- **THEN** the saved values are read again, the changes that equal them are no longer changes, "Unsaved changes" disappears and the warning goes away

#### Scenario: Reading again after a save that did not happen
- **GIVEN** the warning of an unknown result is shown and nothing was written
- **WHEN** the administrator chooses "Read the configuration again"
- **THEN** the changes of the draft are kept, "Unsaved changes" stays shown, the warning goes away and Save can be pressed again

#### Scenario: Reading again fails
- **WHEN** the administrator chooses "Read the configuration again" while Home Assistant still cannot be reached
- **THEN** the warning stays with its action and a readable error message is shown above the actions

### Requirement: Saved even when it cannot be read again
When the save command reports that the configuration was written, the result of the save SHALL be decided by that answer alone. If reading the configuration again afterwards fails, the dashboard SHALL report the save as written and SHALL show a warning that the configuration could not be read again, with the action that reads it again.

#### Scenario: Connection lost after the answer
- **WHEN** Home Assistant answers that the configuration is saved, then the connection drops while the dashboard reads the configuration again
- **THEN** the button turns green, "Unsaved changes" disappears, and a warning says that the configuration is saved but could not be read again and offers "Read the configuration again"

### Requirement: Saving state always ends
The saving state SHALL end once the save is settled, whatever its outcome, including a lost connection, a rejected command or an unexpected error. Then the Save button SHALL no longer show its progress indicator and the actions SHALL follow the state of the draft again.

#### Scenario: Unexpected error during the save
- **WHEN** the save ends with an error that the dashboard did not expect
- **THEN** the progress indicator of the Save button stops, the button shows the alert, and Discard and Save are enabled again while the draft has changes

#### Scenario: Save after a lost connection
- **GIVEN** a save ended with a lost connection
- **WHEN** the connection is back and the administrator presses Save again without reloading the page
- **THEN** a new save is sent
