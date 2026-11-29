# Tasks

This change records a boundary in the specification. It adds no test and changes no code: the
behaviour the requirement states is the behaviour the code already has. Every task below verifies
that claim instead of changing the project.

## 1. Verify the recorded boundary against the code

- [x] 1.1 Confirm that the preset write path carries no version check: `custom_components/vtherm_dashboard/presets.py` holds no call to `read_only_reason` and no version comparison, while `vtherm_config.py` remains the only reader of `SUPPORTED_CONFIG_MAJOR` and `SUPPORTED_VTHERM_MAJOR` for write decisions; verify with `grep -n "read_only_reason\|SUPPORTED_" custom_components/vtherm_dashboard/presets.py` returning nothing and with `grep -rn "read_only_reason" custom_components/vtherm_dashboard/*.py` listing only `vtherm_config.py` and `config_flow_driver.py`
- [x] 1.2 Confirm the causal chain the second scenario states: `ws_save_config` applies the presets only when `FlowConfigWriter.async_update` succeeded, and `async_update` returns the read-only failure before it short-circuits on empty changes; verify by reading `custom_components/vtherm_dashboard/websocket_api.py` (`async_set_presets(...) if result.ok and msg["presets"]`) and `config_flow_driver.py` (`read_only_reason(...)` checked before `if not changes`)
- [x] 1.3 Confirm the third scenario against the constants

## 2. Confirm no test contradicts the requirement

- [x] 2.1 Verify that the existing Python tests of both write paths still pass unchanged
- [x] 2.2 Check that no existing test asserts a version rule on a preset write

## 3. Keep the requirement checkable

- [x] 3.1 Verify the delta is valid and reads as a boundary rather than an implementation

## Workflow follow-up

- Archive the change once the delta is reviewed; its scope is `core-config-management` and the main spec gains one requirement.
- Verify the archived result: `openspec/specs/core-config-management/spec.md` carries "Presets hors du verrou de version" next to "Températures de preset hors config flow", and no delta spec remains for the change.
