# Design

## Context

The dashboard currently draws native cards in several components, including the widget host, widget card, thermostat list, native tabs, side menu, and action surfaces. Many already use `var(--ha-card-border-radius, 12px)`, `var(--card-background-color)`, `var(--divider-color)`, and the semantic Home Assistant colors. There is no shared CSS contract tying those surfaces together, so similar elements currently repeat slightly different radii, borders, paddings, hover treatments, and accent applications.

The widget grid is a Lit component and remains responsible for grid sizing and reading-width behavior. Native widget cards are separate Lit elements. Plugins render third-party widgets through the same host. The implementation must therefore change shared visual primitives or component styles rather than changing placement metadata or plugin SDK APIs.

## Goals / Non-Goals

**Goals:**
- Establish a restrained shared visual baseline across native cards and interactive surfaces.
- Reuse Home Assistant theme variables and components whenever available.
- Preserve the current grid, navigation, accessibility, plugin host, and fallback behavior.
- Make the styling easy to test through CSS variable assertions and Lit component tests.

**Non-Goals:**
- Create a VTherm-owned palette or theme mode.
- Replace existing Lovelace/Home Assistant components with custom implementations.
- Change widget order, dimensions, plugin visibility, data sources, or command behavior.
- Restyle every field control individually or redesign the dashboard information architecture.

## Decisions

### 1. Centralize small visual primitives without creating a global theme

The dashboard SHALL continue to inherit Home Assistant variables. Shared Lit styles or small exported style constants SHALL define only generic values such as radius, surface border, compact padding, gap, and a restrained accent surface.

Alternatives considered:
- A new VTherm theme stylesheet: rejected because it would duplicate theme ownership and risk fixed colors.
- Per-component bespoke styling only: rejected because it preserves the current inconsistency.
- Introducing public CSS custom properties: unnecessary for this change; private component and shared-style values are sufficient.

### 2. Keep cards as host-level surfaces

The widget host SHALL remain responsible for applying the shared card surface to `ha-card` and fallback elements. `vtherm-widget-card` SHALL continue to own only heading and body hierarchy.

Thermostat tiles and native section cards SHALL use the same radius and surface conventions, but their internal layouts and existing data rendering remain unchanged.

### 3. Add hierarchy through typography and spacing, not extra containers

Primary values will use existing semantic size classes or shared component styles. Titles and secondary text will keep their current translation and accessible markup.

The implementation SHALL avoid wrapping every value in an additional card or adding gradients, shadows, or decorative backgrounds. Status will remain explicit with text and icon components; color will only reinforce it.

### 4. Use interaction states on existing interactive elements

Thermostat tiles, top tabs, menu entries, action buttons, and section controls will receive rest/hover/focus/active treatments using existing theme variables. Native shadow-DOM controls remain Home Assistant-owned; VTherm SHALL style surrounding surfaces and use visible focus fallbacks where the dashboard owns the element.

For semantic surfaces, warning, error, and success values will continue to come from `--warning-color`, `--error-color`, and `--success-color`. Active surfaces will use `--primary-color` or a `color-mix` surface derived from it only in browsers that support it.

### 5. Preserve fallback and mobile behavior

Existing `ha-card`, `ha-gauge`, `ha-progress-bar`, `ha-button`, and alert fallbacks remain. Shared styling SHALL only apply where the fallback currently already exists.

At the narrow breakpoint, all interactive targets retain the existing 44 px minimum height. Styling SHALL add no fixed-width decoration that could cause horizontal overflow.

## Risks / Trade-offs

- [Custom themes define unusual or low-contrast variables] → Use established Home Assistant variables and retain the existing text/icon state signals; verify contrast and fallback states in tests.
- [Third-party widgets already supply custom card styles] → Apply the visual host surface only and avoid selectors that penetrate plugin shadow roots or override plugin-owned content.
- [Shadow-DOM controls resist shared focus styling] → Style only the dashboard-owned wrapper and preserve native control focus styles; test keyboard focus on fallback and Home Assistant components.
- [Small CSS changes could drift from existing responsive tests] → Add focused tests for shared fallback surfaces, focus/active classes, narrow overflow, and unchanged widget grid spans.

## Migration Plan

No runtime migration or plugin migration is required. The change is a frontend presentation update.

Implementation, when explicitly applied later, will proceed in visual layers:
1. Shared primitives and fallback surface consistency.
2. Widget and thermostat tile hierarchy.
3. Panel controls and native configuration surfaces.
4. Focused tests and responsive/theme verification.

No rollback should be necessary beyond reverting frontend CSS/components if visual tests expose regressions.
