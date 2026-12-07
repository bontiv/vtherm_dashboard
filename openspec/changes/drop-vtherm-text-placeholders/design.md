# Design

## Context
`scripts/generate-native-catalogs.ts` construit les catalogues des plugins natifs (`frontend/src/native/catalogs/`) à partir des traductions de Versatile Thermostat (`config.step.*`, `selector.*`, `entity.number.*`, `config.error.*`) et des textes du dashboard (`scripts/native-texts.ts`), qui passent avant. L'onglet natif affiche les textes `help.<clé>` et `description.<onglet>` avec `this.text(key)`, sans paramètre (`frontend/src/native/native-tab.ts`). Un paramètre `{nom}` d'un texte de Versatile Thermostat reste donc tel quel : le SDK laisse un paramètre manquant dans le texte et enregistre un avertissement (exigence « Paramètres et pluriels »).

Dans les traductions actuelles de Versatile Thermostat, les paramètres sont `{plugins_link}` (aide de `proportional_function`), `{humidity_detected}` (description de l'étape `humidity`), `{name}` (titres des étapes du flux d'options, que le dashboard ne reprend pas) et `{kint}`/`{kext}` (une issue, non reprise). Seuls les deux premiers arrivent dans les catalogues.

## Goals / Non-Goals

**Goals:**
- Plus aucun paramètre brut de Versatile Thermostat à l'écran, dans les trois langues.
- Une nouvelle version de Versatile Thermostat qui ajoute un paramètre ne peut pas réintroduire le problème sans que la génération ou les catalogues le montrent.

**Non-Goals:**
- Reproduire les valeurs que le config flow de Versatile Thermostat calcule (lien vers les plugins, capteur détecté).
- Rendre le Markdown ou les liens dans les textes d'aide.
- Changer les textes du dashboard qui ont des paramètres : ils sont tous appelés avec leurs valeurs.

## Decisions

### D1. Retirer les textes à paramètre plutôt que remplacer les paramètres
Le générateur ignore tout texte de Versatile Thermostat qui contient un paramètre (`/\{[A-Za-z_][A-Za-z0-9_]*\}/`).
- Alternative écartée : remplacer `{plugins_link}` par un mot fixe (« plugins ») au moment de la génération. La phrase obtenue (« Algorithme à utiliser (d'autres algorithmes peuvent être installés sous forme de plugins) ») répète l'indication du dashboard déjà affichée sous le contrôle (« d'autres peuvent être ajoutés par des plugins »). Le bouton (i) ouvrirait un panneau qui n'apprend rien. Le lien vers le site de Versatile Thermostat demanderait un rendu Markdown que le panneau d'aide n'a pas.
- Alternative écartée : donner la valeur de `{humidity_detected}` à l'affichage. Le dashboard la connaît déjà (`vtherm_dashboard/get_humidity_suggestion`) et la montre sous le champ du capteur, avec un bouton pour l'utiliser. La répéter dans la description de l'onglet ferait doublon, et il faudrait passer des paramètres à `description.<onglet>` pour un seul onglet.
- Alternative écartée : corriger seulement les deux clés touchées. Une prochaine version de Versatile Thermostat pourrait en ajouter d'autres sans que rien ne le signale.

### D2. Facultatif ignoré, obligatoire signalé
Le filtre s'applique là où le générateur lit un texte de Versatile Thermostat (une fonction qui renvoie `undefined` pour un texte à paramètre) :
- `help.<clé>` et `description.<onglet>` ne sont ajoutés que si les trois langues ont un texte. Un texte filtré dans une langue les fait donc disparaître dans les trois, comme aujourd'hui quand une langue n'a pas le texte.
- Titres, libellés, options, presets et messages d'erreur passent par `add`, qui enregistre une ligne dans `missing` : la génération et `npm run check:catalogs` échouent et demandent un texte dans `scripts/native-texts.ts`. La ligne dit que le texte de Versatile Thermostat a un paramètre, pour que la cause soit claire.
- Un texte du dashboard (`scripts/native-texts.ts`) n'est jamais filtré : il peut avoir des paramètres, que le code fournit.

### D3. Description de l'onglet Humidité
`PLUGIN_TEXTS.core_humidity` reçoit `description.humidity`, qui passe déjà avant la description de Versatile Thermostat. Elle reprend la première phrase de Versatile Thermostat : en « Use an external humidity sensor. », fr « Utilisez un capteur d'humidité externe. », de « Externen Luftfeuchtigkeitssensor verwenden. ». Sans elle, l'onglet n'aurait plus de description (D2), alors que les autres onglets en ont une.

### D4. Champ « Algorithme »
Aucun texte n'est ajouté pour `proportional_function` : `help.proportional_function` disparaît des catalogues `core` et `core_valve_regulation`. Le champ n'a plus de bouton (i), car il n'a ni `info.<clé>` ni schéma. L'indication `hint.proportional_function` reste.

## Risks / Trade-offs
- [Une aide utile de Versatile Thermostat qui contient un paramètre disparaît en silence] → Le test du générateur couvre le filtre. Une aide perdue se remplace par `hint`/`info` dans `scripts/native-texts.ts`.
- [Une accolade légitime dans un texte de Versatile Thermostat est prise pour un paramètre] → Le motif exige un identifiant entre les accolades, comme les paramètres du SDK. Aucun texte actuel n'a d'autre forme.
- [Le lien vers la page des plugins de Versatile Thermostat n'est plus proposé] → L'indication dit toujours que d'autres algorithmes s'ajoutent par des plugins. Un lien pourra venir avec un panneau d'aide qui affiche des liens, dans un autre changement.
