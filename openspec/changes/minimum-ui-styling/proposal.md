# Proposal

## Why

The VTherm dashboard already inherits Home Assistant colors and exposes responsive widget grids and native cards, but its visual hierarchy is mostly functional and varies between cards, thermostat tiles, tabs, and configuration panels. A restrained shared styling baseline will make the dashboard easier to scan and visually closer to modern compact Lovelace cards without introducing fixed colors or a separate theme.

The change is intentionally visual and incremental. It will establish consistent emphasis and surface conventions while preserving plugin contracts, grid sizing, ordering, translations, and existing functionality.

## What Changes

- Add a shared visual language for native cards and tiles: subtle surface differentiation, consistent radius and spacing, and one clear hierarchy for title, primary value, state, and secondary information.
- Improve widget presentation with stronger primary values, compact state rows, restrained accent surfaces, and consistent warning/error/success indicators.
- Add shared hover, focus, active, and status treatments for thermostat tiles and dashboard controls.
- Normalize native section cards and advanced settings so they remain visually compact on desktop and touch-friendly on mobile.
- Preserve Home Assistant theme inheritance, light/dark themes, plugin rendering compatibility, accessibility semantics, and all existing widget placement rules.

The change does not introduce a VTherm-only theme, fixed brand palette, user-configurable theme settings, or a replacement for Home Assistant card components.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `overview-widgets`: Add shared visual hierarchy and status styling requirements for widget cards, gauges, bars, values, and third-party widget hosts while preserving theme inheritance.
- `dashboard-panel`: Refine the visual treatment of panel surfaces, thermostat tiles, tabs, menus, alerts, and mobile controls without changing navigation or layout behavior.
- `config-form-layout`: Add consistent visual grouping and surface treatment to native configuration cards and field tiles while retaining the existing responsive grid and advanced-settings behavior.

## Impact

- Frontend shared card and widget components.
- Overview widget host and native overview widgets.
- Thermostat list tiles and native configuration section cards.
- Panel tabs, side menu, toolbar, alerts, and action cards.
- Existing Vitest coverage for widget sizing, responsive layout, accessibility, and theme variables.
- Documentation only when public dashboard behavior changes; this change does not alter plugin APIs or SDK contracts.
