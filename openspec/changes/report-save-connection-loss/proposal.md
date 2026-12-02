# Proposal

## Why

When the WebSocket connection to Home Assistant drops during a save (Versatile Thermostat reloads every thermostat after a change of
the central configuration and blocks the event loop for several seconds), the card shows "The configuration could not be saved:
[object Object]" although the values were written, and once the actions stayed greyed with a spinner until the page was reloaded
(issue #37). The administrator is told a save failed when it worked, with a text that says nothing, and may be stuck.

## What Changes

- A rejected WebSocket call is turned into a readable text: the `message` of a Home Assistant error (`{code, message}`) or of a lost
  connection (`{type: "result", success: false, error: {code: 3, message: "Connection lost"}}`), never `[object Object]`. The same
  description is used for the other failures that the dashboard shows (loading a configuration, creating one).
- When the connection is lost before the answer of the save command, the dashboard no longer says that the save failed: a warning
  says that the result is unknown and offers **Read the configuration again**, which reads the saved values and the presets again and
  keeps the changes of the draft that still differ from them.
- The saving state ends as soon as the save command answers. Reading the configuration and the list again after a successful save no
  longer decides the result: when it fails, the save is reported as a success with a warning that the configuration could not be read
  again, with the same **Read the configuration again** action.
- The save actions always leave their saving state (`ha-progress-button` indicator, disabled actions), even when the save throws.
- The user documentation of the save actions describes the lost connection.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `config-save-actions`: the failure of the connection is reported as an unknown result with an action to read the configuration
  again instead of a failure; error texts are always readable; the saving state always ends, including when reading the
  configuration again after a save fails.

## Impact

- `frontend/src/panel.ts`: `save` and `create` (result and messages), the load of a configuration, the new action to read again.
- `frontend/src/config/config-session.ts`: `save` separates the write from the reading again; a new `reload` of an open configuration.
- `frontend/src/config/draft.ts`: `refresh` drops the changes that equal the values read again.
- `frontend/src/components/card-actions.ts`: the progress button and the fallback always leave the saving state.
- A new helper that describes an error (`frontend/src/errors.ts` or similar), reused where `error instanceof Error ? ... : String(error)`
  appears (`panel.ts`, `loader.ts`, `contribution-host.ts`, `insight-panels.ts`, `complements/store-client.ts`).
- `frontend/src/shell-translations.ts`: new texts in English, French and German.
- `docs/user/configuration.md`: the paragraph about Save.
- No change to the SDK: `save()` still resolves to `success`, `error` or `partial`, and messages already carry an action.
