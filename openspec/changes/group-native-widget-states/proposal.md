# Proposal

## Why

Simple native states currently occupy separate cards, making the dashboard longer and less efficient to scan. Grouping them into compact lists will leave more space for richer information without losing existing details or alerts.

## What Changes

- On each applicable overview page, group native simple states into one card with a single vertical list on both wide and narrow screens. For example, the Dashboard overview groups central mode and presence into separate rows of the same card.
- Include the agreed states where applicable: central mode, global and per-thermostat presence, last indoor and outdoor temperature measurements, load shedding, motion, window opening, safety, locking, central boiler status and thermostat boiler demand. Include the applied central mode, sleep, manual override, inhibition and ventilation; show both the fan mode and the HVAC ventilation action when available.
- Show known active and inactive states; do not treat absent or unavailable data as inactive. Keep feature and source availability conditions, meaningful warnings, accessible labels and translated values.
- Consolidate the thermostat's mode, action, preset, timed preset, requested TPI power and cycle into the existing Mode and action card. Keep their applicable details, including the timed preset's remaining time and the cycle's available ON/OFF durations.
- Move information rather than duplicating it where possible, while preserving richer details and alerts, including window effects, imposed safety power and stale measurement warnings. HVAC ventilation action is an explicitly accepted overlap between the states card and Mode and action.
- Keep boiler information read-only. Third-party widgets are not grouped or redesigned, and no third-party row contribution mechanism is introduced.
- Keep existing native identifiers addressable for third-party removal and replacement. A third-party widget placed before or after a grouped native contribution appears at the corresponding edge of the shared card instead of between its rows.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: Consolidate native simple states and the Mode and action card while retaining availability, alerts, accessibility and existing detailed information.
- `ui-contribution-placement`: Define how placements targeting grouped native contributions interact with the shared card while retaining individual removal and replacement.

## Impact

- Native global and thermostat overview widgets, their layout, translations, tests and user documentation.
- Existing native widget identifiers remain placement targets for plugins, with the agreed card-edge behavior for `before` and `after`. Third-party widget components and their public contribution format remain unchanged.
- The presentation and placement of remaining detailed information, including window, safety, boiler and alert details, must be resolved without losing information.
