# Proposal

## Why
Deux textes que le dashboard reprend des traductions de Versatile Thermostat contiennent un paramètre que seul le config flow de Versatile Thermostat remplit (`description_placeholders`) : `{plugins_link}` dans l'aide du champ « Algorithme » et `{humidity_detected}` dans la description de l'onglet Humidité. Le dashboard les affiche sans valeur, et l'utilisateur voit le paramètre brut (issue #35). Rien n'empêche aujourd'hui une prochaine version de Versatile Thermostat d'en ajouter d'autres.

## What Changes
- Le générateur des catalogues natifs (`scripts/generate-native-catalogs.ts`) ne reprend plus un texte de Versatile Thermostat qui contient un paramètre `{…}` :
  - un texte facultatif (aide `help.<clé>`, description `description.<onglet>`) est ignoré, comme s'il n'existait pas ;
  - un texte obligatoire (titre, libellé, option, preset, message d'erreur) est signalé comme manquant : la génération échoue tant que `scripts/native-texts.ts` ne donne pas un texte propre au dashboard.
- Champ « Algorithme » (`proportional_function`, onglets Type et Régulation par vanne) : l'aide de Versatile Thermostat disparaît, donc le bouton (i) aussi. L'indication du dashboard reste sous le contrôle et dit déjà que d'autres algorithmes s'ajoutent par des plugins.
- Onglet Humidité : le dashboard donne sa propre description, sans le capteur détecté, en anglais, français et allemand (« Utilisez un capteur d'humidité externe. »). Le capteur détecté reste proposé sous le champ du capteur, comme aujourd'hui (« Capteur suggéré » et le bouton « Utiliser »).
- Les catalogues sont régénérés : `help.proportional_function` disparaît de `core` et de `core_valve_regulation`, et `description.humidity` change.

## Capabilities

### New Capabilities
<!-- Aucune. -->

### Modified Capabilities
- `internationalization`: nouvelle exigence sur les textes de Versatile Thermostat qui ont un paramètre : ils ne sont jamais repris dans les catalogues des plugins natifs.
- `core-native-plugins`: l'onglet Humidité a une description du dashboard, sans paramètre ; le capteur détecté n'est montré que par la suggestion du champ.

## Impact
- Script : `scripts/generate-native-catalogs.ts` (filtre des textes à paramètre) et un nouveau test `scripts/generate-native-catalogs.test.ts`.
- Textes : `scripts/native-texts.ts` (description de l'onglet Humidité).
- Catalogues générés : `frontend/src/native/catalogs/core.ts`, `core_valve_regulation.ts`, `core_humidity.ts`.
- Documentation : `docs/plugins/internationalization.md` (textes de Versatile Thermostat repris par les catalogues) ; `CHANGELOG.md`.
- Aucun changement de l'API, du SDK ni du serveur. Rien n'est demandé à Versatile Thermostat.
