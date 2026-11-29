# Tasks

Applied after `vtherm-package-version-compat`: both changes touch `vtherm_config.py` and the same two Python tests.

The order is imposed by the type `SchemaName = keyof typeof description`: the tab must be reduced before the description is
regenerated, never after, otherwise the build breaks in three files at once.

## 1. Reduce the TPI tab to the surviving form

- [x] 1.1 In `frontend/src/native/tab-definitions.ts`, drop the inner gate on `auto_tpi_enable_advanced_settings` and the EMA / AVG
      pair it selected, so the `tpi` tab only pushes `STEP_AUTO_TPI_CONFIGURATION_SCHEMA`; verify with
      `npx vitest run frontend/test/native-tabs.test.ts` that the tab still shows `STEP_TPI_DATA_SCHEMA` and its central form.
- [x] 1.2 In the same file, prune `ADVANCED_FIELDS` of the keys that 11.0.0 removed (`auto_tpi_learning_type`, `auto_tpi_aggressiveness`,
      `heater_cooling_time`, `auto_tpi_heating_rate`, `auto_tpi_enable_advanced_settings`, `auto_tpi_avg_initial_weight`,
      `auto_tpi_ema_alpha`, `auto_tpi_ema_decay_rate`, `auto_tpi_continuous_kext_alpha`), keeping `heater_heating_time` and
      `auto_tpi_continuous_kext`; verify with `npx vitest run frontend/test/config-form-layout.test.ts` that the advanced panel of
      the tab only holds the two surviving keys.
- [x] 1.3 In the same file, prune `SAMPLE_VALUES` of `auto_tpi_calculation_method` and `auto_tpi_enable_advanced_settings`, which no
      longer belong to any form; verify that `possibleSchemas` of `core_tpi.tab.main` still returns every form the tab can show.
- [x] 1.4 Remove `autoTpiDefaults` from `frontend/src/native/fields.ts` and its import and call site in
      `frontend/src/native/native-tab.ts` (`applyChange`), so no code injects the keys that `async_migrate_entry` deletes; verify with
      `npx tsc --noEmit -p frontend/tsconfig.json` that nothing references it anymore.
- [x] 1.5 Remove the now dead note of the calculation method in `frontend/src/native/native-tab.ts` and the three shell texts
      `config.calculation_method`, `config.method.average` and `config.method.ema` of `frontend/src/shell-translations.ts` (en, fr,
      de); verify with `npx vitest run frontend/test/shell-translations.test.ts frontend/test/native-tabs.test.ts`.
- [x] 1.6 Update `docs/user/configuration.md`: the TPI parameters section no longer mentions a learning type, and lists the heating
      time and the continuous Kext as the Auto TPI settings it holds; verify that the sentence matches the two fields the tab shows.

## 2. Regenerate the description and its text catalogs

- [x] 2.1 Set the Versatile Thermostat reference of `external-refs.txt` to the tag `11.0.0.beta1`
      (`b0479dea895ef98d949cb753e8f0df851e16dfdb`) instead of `e0b0a2f88b543ec2d68f344542407df2a90a5c46`, then fetch it with
      `bash scripts/fetch-external.sh`; verify that `external/versatile_thermostat/custom_components/versatile_thermostat/manifest.json`
      declares a `11.x` version.
- [x] 2.2 Run `pytest tests/test_schema_drift.py --update-schemas` and commit the regenerated `shared/vtherm-config-schemas.json`; verify
      that the two `STEP_AUTO_TPI_*_SETTINGS_SCHEMA` forms are gone, that `STEP_AUTO_TPI_CONFIGURATION_SCHEMA` holds only
      `heater_heating_time` and `auto_tpi_continuous_kext`, that no other form changed, and that the hand-written `unit` and
      `device_classes` keys of the surviving fields are preserved.
- [x] 2.3 Remove from `scripts/native-texts.ts` the `FIELD_HELP` entries of the removed fields, the `auto_tpi_continuous_kext_alpha`
      one included, and their names in the `helpOf([...])` list of `core_tpi`; verify that `npm run catalogs:generate` reports no
      missing text and that `npx vitest run frontend/test/native-help-texts.test.ts` passes, the unused-hint check included.
- [x] 2.4 Regenerate the native catalogs with `npm run catalogs:generate` and commit `frontend/src/native/catalogs/core_tpi.ts`;
      verify that the removed keys (`field.*`, `help.*`, `hint.*`, `info.*`, `option.auto_tpi_learning_type.*`) are gone and that
      `heater_heating_time` and `auto_tpi_continuous_kext` keep their texts in English, French and German.

## 3. Release the version lock

- [x] 3.1 In `custom_components/vtherm_dashboard/vtherm_config.py`, move `SUPPORTED_CONFIG_VERSION` from `(2, 4)` to `(2, 5)`; in
      `custom_components/vtherm_dashboard/const.py`, move `SUPPORTED_VTHERM_MAJOR` from `10` to `11`; verify with
      `pytest tests/test_vtherm_config.py -k supported` that the declared pair is `(2, 5)` / `11`.
- [x] 3.2 Update `docs/reference/websocket-api.md`: `supported_config_version` is `[2, 5]` and `supported_vtherm_major` is `11` in the
      examples; verify the field tables still match the payload of `ws_get_thermostats`.
- [x] 3.3 Update `docs/contributing/config-flow-driver.md`: the declared configuration version is 2.5 and the verified package major
      is 11, in the section of the versions of Versatile Thermostat and in the refresh procedure; verify the procedure names the
      same commands the tasks here run.
- [x] 3.4 Update the drift-test procedure wherever it names the pin of `external-refs.txt` or the configuration version, and check
      `docs/contributing/setting-insights.md` for a statement that the reference version changed; verify with `npm run check:docs`.

## 4. Align the tests with the new description

- [x] 4.1 In `frontend/test/fields.test.ts`, delete the `autoTpiDefaults` case and the case that reads
      `STEP_AUTO_TPI_EMA_SETTINGS_SCHEMA` by name, and keep coverage of the two surviving Auto TPI fields through the tab;
      verify with `npx vitest run frontend/test/fields.test.ts`.
- [x] 4.2 In `frontend/test/native-tabs.test.ts`, reduce the Auto TPI case to the two surviving fields, drop the two learning-type
      proposal cases and the EMA advanced-settings case; verify that the tab renders `heater_heating_time` at 5 and
      `auto_tpi_continuous_kext` off when `auto_tpi_mode` is on.
- [x] 4.3 In `frontend/test/config-form-layout.test.ts`, update the advanced-panel expectation to the two surviving Auto TPI keys;
      verify with `npx vitest run frontend/test/config-form-layout.test.ts`.
- [x] 4.4 In `frontend/test/native-ha-controls.test.ts`, replace the `auto_tpi_aggressiveness` error used to open the advanced panel
      with an error on a surviving field (`heater_heating_time`); verify that the panel still opens with its alert.
- [x] 4.5 Move `supported_config_version` from `[2, 4]` to `[2, 5]` and `supported_vtherm_major` from `10` to `11` in the
      `ws_get_thermostats` fixtures of `frontend/test/` (`config-session.test.ts`, `native-ha-controls.test.ts`,
      `native-tabs.test.ts`, `panel.test.ts`, `preset-table-tab.test.ts`, `support/dashboard-harness.ts`); verify with `npm test`.
- [x] 4.6 Update `tests/test_vtherm_config.py`: the read view is version 2 minor 5, `test_the_supported_version_is_declared` asserts
      `(2, 5)` and `11`, and the editable/read-only cases follow the new supported pair (2.5 on package 11 editable, package 10 and 12
      read-only); verify with `pytest tests/test_vtherm_config.py`.
- [x] 4.7 Update `tests/test_websocket_config.py` (`[2, 5]` and `11` in the payload assertions) and re-run
      `pytest tests/test_websocket_config.py tests/test_config_flow_driver.py`, which also covers the write path of a 2.5 entry.
- [x] 4.8 Verify that no test still names a removed form or field by name: `npx vitest run` and `pytest` pass, and a
      `grep` of `STEP_AUTO_TPI_EMA_SETTINGS_SCHEMA`, `STEP_AUTO_TPI_AVG_SETTINGS_SCHEMA` and `autoTpiDefaults` over
      `frontend/` and `tests/` returns nothing.

## 5. Documentation and release notes

- [x] 5.1 Review `docs/plugins/native-plugins.md` and `docs/user/dashboard.md` for a statement about the settings of Auto TPI, and
      align them with the two surviving fields; the generated native-ids table stays produced by
      `UPDATE_NATIVE_DOCS=1 npx vitest run frontend/test/native-docs.test.ts`; verify with `npm run check:docs`.
- [x] 5.2 Add an `Unreleased` entry to `CHANGELOG.md`: the embedded description follows Versatile Thermostat 11.0.0 and configuration
      2.5, the TPI tab keeps only the heating time and the continuous Kext, and a 11.x entry is editable again; verify that the entry
      names no removed field.

## 6. Integration checks

- [ ] 6.1 Run `npm run check` and fix whatever it reports (typecheck, lint, no-js, docs, completeness, SDK reference, catalogs,
      Python checks); verify that `npm run check:catalogs` passes against the fetched 11.0.0 reference, so the committed catalogs are
      the ones the script would write.
- [ ] 6.2 Run the full suite with `npm test` and `pytest`; verify that `pytest tests/test_schema_drift.py` reports no difference with
      the 11.0.0 checkout, which proves the description, the tabs and the pin agree.
- [ ] 6.3 Exercise the tab against an 11.x install: open a thermostat whose entry is in configuration 2.5, confirm it is editable, that
      the TPI tab shows only the heating time and the continuous Kext under Auto TPI, and that saving succeeds; confirm that an entry
      written by 11 but read by a dashboard still pinned to 10 stays read-only.

## Workflow follow-up

- Archive the change once the review is done and both this change and `vtherm-package-version-compat` are merged.
- Verify the archived result: the main spec `core-native-plugins` carries the new Auto TPI requirement, and no delta spec remains.
