# Tasks

## 1. Preference and State

- [x] 1.1 Add the tile-animation browser preference module and default it to enabled, with tests covering missing, valid, and invalid stored values.
- [x] 1.2 Add the preference event and panel state, and pass the live boolean to the thermostat list, with panel tests covering immediate enable and disable behavior.

## 2. Appearance Setting

- [x] 2.1 Add the English, French, and German labels and help text for the tile-animation setting, and verify catalogs remain complete.
- [x] 2.2 Add the setting control to the Appearance page, with tests covering default, selection, persistence, and unknown stored values.

## 3. Tile Animations

- [x] 3.1 Vendor HOLM FX locally and map `heating`, `preheating`, `cooling`, `fan`, and `fan_only` to `flammes`, `givre`, and `vent`, with thermostat-list tests covering every mapped state.
- [x] 3.2 Exclude idle, off, unavailable, unknown, and alert-only states from active effects, and verify existing text and alert rendering remains present.
- [x] 3.3 Configure HOLM FX at low frame density and place it behind tile content, with tests or style assertions confirming foreground stacking and the runtime asset is served.

## 4. Documentation and Verification

- [x] 4.1 Document the default-enabled setting and the three HVAC action animations in `docs/user/dashboard.md`, then run documentation checks.
- [x] 4.2 Run targeted thermostat-list and panel tests, then run the project typecheck and build to verify the change.
