# Proposal

## Why

Issue #19: a thermostat that uses the central configuration of the open window detection shows "1 missing" on its Window section,
and choosing "Temperature drop" leaves nothing to save. We reproduced it on the development Home Assistant, on a new thermostat
(`Issue19`) and on an existing one (`ffff`). The root is in the central configuration, with a second problem in the thermostat
section:

- Turning the window feature on in the central configuration saves only `use_window_feature: true`. The delays, thresholds, maximum
  duration and action that the section shows are defaults that the draft never changed, so they are not sent, and the flow never
  visits the window form. Versatile Thermostat then sees no opening threshold. Each time a flow opens, it recomputes
  `use_window_feature` from `use_window_central_config`, the sensor or `window_auto_open_threshold`. Without an opening threshold,
  it treats the feature as off and stops offering the `window` step. Any later save of the central Window section is refused with
  `tab_unavailable` ("This section does not apply to this thermostat"). At runtime, the thermostats that inherit from it have no
  window detection at all.
- A thermostat that inherits the window settings and has no sensor is assumed to use the method "Opening sensor": its own thresholds
  are replaced by the empty central ones, so no threshold remains. The section then counts the empty sensor as missing. Choosing
  "Temperature drop" changes no value, because the thresholds come from the central configuration, so the section stays "1 missing"
  and Save stays disabled. The only way out is to stop inheriting.

## What Changes

- Turning a feature on from its section also submits the form of that section. The flow then stores the defaults that the section
  shows, as the screens of Home Assistant do when the administrator goes through the form. For the central window, this stores the
  delays (30, 30), the thresholds (3, 0), the maximum duration (30) and the action (turn off).
- Saving the section of a feature that is on also sends the switch of that feature (`use_<feature>_feature: true`) to its features
  step. The flow then offers the section even when Versatile Thermostat would recompute the feature as off. This also repairs
  configurations saved before this change, such as a central window with `use_window_feature: true` and no threshold.
- A thermostat that inherits the window settings and has no sensor of its own is assumed to use "Temperature drop". The empty sensor
  is no longer counted as missing. "Opening sensor" stays the assumed method when the thermostat has a sensor, or when it does not
  inherit and has no threshold either.
- When a thermostat inherits the window settings and the central configuration lacks what its method needs (the opening threshold
  for "Temperature drop", or the delay and the action for "Opening sensor"), the section warns that the detection is not active and
  links to the central Window section. The thermostat section is not counted as incomplete for a value that only the central
  configuration can provide.
- The user documentation of the window detection is updated.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `core-native-plugins`: the deduction of the window detection method for an inheriting thermostat, the warning about an incomplete
  central window configuration, and turning a feature on from its section, which now submits the section and keeps the switch of the
  feature on every save of the section.

## Impact

- Frontend: `frontend/src/native/tab-definitions.ts` (`windowMethod`, `windowValues`), `frontend/src/native/native-plugin.ts`
  (`nativeStatus`), `frontend/src/native/native-tab.ts` (method choice and warning), and the save path of the draft
  (`frontend/src/config/draft.ts`, `frontend/src/config/config-session.ts`, and `frontend/src/panel.ts` for the feature switch).
- Catalogs: a new warning text in `scripts/native-texts.ts`, then the generated `core_window` catalog (English, French, German).
- Backend: no change to the `save_config` WebSocket API. The flow driver (`custom_components/vtherm_dashboard/config_flow_driver.py`)
  already accepts a tab without changes and walks its form. Tests cover this case.
- Docs: `docs/user/configuration.md` (sections "Optional features" and "The detection of a window").
- No change to Versatile Thermostat.
