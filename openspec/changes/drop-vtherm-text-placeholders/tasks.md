# Tasks

## 1. Filtre des textes de Versatile Thermostat dans le générateur

- [x] 1.1 Dans `scripts/generate-native-catalogs.ts`, ajouter une fonction qui renvoie `undefined` pour un texte de Versatile Thermostat contenant un paramètre `{nom}` (D1), et l'appliquer à chaque lecture de ces traductions : titres, descriptions, libellés (`stepText` pour `data`), aides (`data_description`), options, presets et messages d'erreur ; un texte de `scripts/native-texts.ts` n'est jamais filtré (D2). Vérifier `npm run typecheck`
- [x] 1.2 Pour un texte obligatoire filtré, faire dire à la ligne de `missing` que le texte de Versatile Thermostat a un paramètre, en gardant le plugin, la langue et la clé (D2) ; vérifier par le cas « libellé avec paramètre » du test de la tâche 1.3
- [x] 1.3 Écrire `scripts/generate-native-catalogs.test.ts` en TypeScript, à partir des traductions réelles de Versatile Thermostat (`readVthermTranslations`) dont une copie est modifiée pour chaque cas : aide avec paramètre ignorée, description avec paramètre ignorée, libellé avec paramètre signalé dans `missing` avec le plugin, la langue et la clé, texte du dashboard gardé malgré un paramètre dans celui de Versatile Thermostat (scénarios de l'exigence « Textes de Versatile Thermostat sans paramètre »). Vérifier `npx vitest run scripts/generate-native-catalogs.test.ts` dans le devcontainer

## 2. Textes et catalogues

- [x] 2.1 Ajouter `description.humidity` en en/fr/de à `PLUGIN_TEXTS.core_humidity` dans `scripts/native-texts.ts` (D3) ; vérifier que le scénario « Description de l'onglet » du plugin `core_humidity` est couvert par un test du générateur (texte français attendu)
- [x] 2.2 Régénérer les catalogues avec `npm run catalogs:generate` ; vérifier que `help.proportional_function` a disparu de `frontend/src/native/catalogs/core.ts` et `core_valve_regulation.ts`, que `description.humidity` n'a plus `{humidity_detected}`, et que `npm run check:catalogs` passe
- [x] 2.3 Vérifier qu'aucun texte des catalogues natifs pris à Versatile Thermostat (`help.*`, `description.*`, `title.*`, `field.*`, `option.*`, `preset.*`, `error.*` sauf ceux de `scripts/native-texts.ts`) ne contient de paramètre, par une assertion dans `scripts/generate-native-catalogs.test.ts` sur les catalogues que `renderAll` écrit (`buildCatalogs` pour chaque plugin natif et `buildErrorCatalogs`)
- [x] 2.4 Mettre à jour la section « Texts of the help of the fields » de `docs/plugins/internationalization.md` (en anglais) : les textes de Versatile Thermostat qui ont un paramètre ne sont pas repris, et un texte obligatoire doit alors venir de `scripts/native-texts.ts` ; vérifier `npm run check:docs`
- [x] 2.5 Ajouter l'entrée de `CHANGELOG.md` (Fixed : les paramètres `{plugins_link}` et `{humidity_detected}` ne s'affichent plus bruts, #35), en anglais ; vérifier `npm run check:docs`

## 3. Vérification d'ensemble

- [x] 3.1 Lancer `npm run check` et `npm test` dans le devcontainer ; vérifier qu'ils passent
- [ ] 3.2 Dans Home Assistant (devcontainer, `npm run dev`), ouvrir l'onglet Régulation par vanne et l'onglet Type d'un thermostat, puis l'onglet Humidité, en français, anglais et allemand ; vérifier que le champ « Algorithme » n'a plus de bouton (i) mais garde son indication, que la description de l'onglet Humidité n'a plus de paramètre et que la suggestion du capteur s'affiche toujours, et qu'un parcours des pages de `/vtherm` ne trouve aucun `{nom}` dans le DOM
