# Theming

Audience: plugin authors. The terms are defined in the [terminology](plugin-development.md#terminology).

The dashboard has two appearances, and the user picks one on the page **Appearance** of the group "General settings" of the
Configuration tab (`core.page.appearance`). The choice is a preference of the browser, not a value of the central configuration:

- **VTherm**, the default one, which draws its own palette of `--vtherm-*` properties on top of the theme of Home Assistant.
- **Home Assistant**, which uses the theme of the user and maps every `--vtherm-*` property onto a variable of that theme.

Either way, the dashboard follows a change of theme without reloading, and no component writes a color literal: every color comes
from a `--vtherm-*` property. A plugin should do the same, and it should read the `--vtherm-*` properties rather than
`--primary-color`, so that its own surfaces and states follow the appearance that the user chose.

## The palette of the dashboard

These properties are defined by the dashboard on the host of the panel, so they are readable in every component, including the ones
of a plugin. The dashboard defines `--vtherm-block-1` to `--vtherm-block-5` with a value; their `-ink` variant draws the border and
must reach a contrast of 3:1 on a card, so prefer it over the plain tint for a mark.

| Variable                                                                                                               | Use                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `--vtherm-accent`                                                                                                      | The accent of an interactive element and of an active state.                                       |
| `--vtherm-surface`                                                                                                     | The background of a card.                                                                          |
| `--vtherm-surface-accent`                                                                                              | The background of a group inside a card, or of an active tile.                                     |
| `--vtherm-border`                                                                                                      | The border of a card and the line between its parts.                                               |
| `--vtherm-heating-ink`                                                                                                 | The state of a thermostat that heats, as a graphic mark: a dot or a border.                        |
| `--vtherm-cooling-ink`                                                                                                 | The same state as a graphic mark.                                                                  |
| `--vtherm-idle-ink`                                                                                                    | The same state as a graphic mark.                                                                  |
| `--vtherm-off-ink`                                                                                                     | The same state as a graphic mark.                                                                  |
| `--vtherm-heating-surface`                                                                                             | The tint of the background of a tile of thermostat that heats.                                     |
| `--vtherm-cooling-surface`                                                                                             | The tint of the background of a tile of thermostat that cools.                                     |
| `--vtherm-idle-surface`                                                                                                | The tint of the background of a tile of thermostat that is idle or off.                            |
| `--vtherm-mode-heat`                                                                                                   | The top border of a tile of thermostat in the heat mode.                                           |
| `--vtherm-mode-cool`                                                                                                   | The top border of a tile of thermostat in the cool mode.                                           |
| `--vtherm-mode-active`                                                                                                 | The top border of a tile of thermostat in another active mode.                                     |
| `--vtherm-mode-off`                                                                                                    | The top border of a tile of thermostat that is off.                                                |
| `--vtherm-alert-error-border`                                                                                          | The border of a tile or badge with a critical alert.                                               |
| `--vtherm-alert-error-surface`                                                                                         | The background of a critical alert badge.                                                          |
| `--vtherm-alert-error-ink`                                                                                             | The text and icon of a critical alert badge.                                                       |
| `--vtherm-alert-warning-border`                                                                                        | The border of a tile or badge with a warning alert.                                                |
| `--vtherm-alert-warning-surface`                                                                                       | The background of a warning alert badge.                                                           |
| `--vtherm-alert-warning-ink`                                                                                           | The text and icon of a warning alert badge.                                                        |
| `--vtherm-block-1-ink`, `--vtherm-block-2-ink`, `--vtherm-block-3-ink`, `--vtherm-block-4-ink`, `--vtherm-block-5-ink` | The 3 px top border of a widget block, from the rotation of five tints.                            |
| `--vtherm-widget-columns`                                                                                              | The number of columns of the grid of the widgets, set by the dashboard from the width of the page. |
| `--vtherm-widget-gap`                                                                                                  | The gap of the grid of the widgets, set by the dashboard.                                          |

The palette also declares `--vtherm-accent-contrast`, `--vtherm-accent-secondary` and `--vtherm-accent-warm`, the plain
`--vtherm-heating` / `--vtherm-cooling` / `--vtherm-idle` / `--vtherm-off` fills, the plain `--vtherm-block-1` to
`--vtherm-block-5` tints and `--vtherm-widget-row`, which the components do not read yet. Write a mark with the `-ink` variant of a
state rather than the plain fill, because the plain tint does not reach the 3:1 that a graphic mark needs on a pale card.

## Use the variables of the theme

Home Assistant sets CSS custom properties on the page, and custom properties go through the Shadow DOM of your components.
Use them in your styles and never write a color:

```css
:host {
  color: var(--primary-text-color);
  background-color: var(--card-background-color);
  border: 1px solid var(--divider-color);
  border-radius: var(--ha-card-border-radius, 12px);
}
a {
  color: var(--primary-color);
}
```

A fallback is only useful for a size or a shadow. Do not give a color as a fallback: it would show in the wrong theme.

## The variables that the dashboard uses

These are the variables that the components of the dashboard use. They are defined by Home Assistant, so they exist in every theme.

| Variable                           | Use                                                                                                                                                                                                                      |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--primary-color`                  | Accent: links, the current page of a menu.                                                                                                                                                                               |
| `--primary-text-color`             | Text.                                                                                                                                                                                                                    |
| `--secondary-text-color`           | Secondary text: headings of a group, hints.                                                                                                                                                                              |
| `--text-primary-color`             | Text on an accent or warning background.                                                                                                                                                                                 |
| `--primary-background-color`       | Background of the page.                                                                                                                                                                                                  |
| `--secondary-background-color`     | Background under the pointer, in a menu.                                                                                                                                                                                 |
| `--card-background-color`          | Background of a card, a menu and a widget.                                                                                                                                                                               |
| `--divider-color`                  | Borders and separators.                                                                                                                                                                                                  |
| `--input-fill-color`               | Background of a number cell in the presets table.                                                                                                                                                                        |
| `--app-header-background-color`    | Background of the top bar.                                                                                                                                                                                               |
| `--app-header-text-color`          | Text of the top bar.                                                                                                                                                                                                     |
| `--error-color`                    | Errors.                                                                                                                                                                                                                  |
| `--warning-color`                  | Warnings.                                                                                                                                                                                                                |
| `--success-color`                  | Success.                                                                                                                                                                                                                 |
| `--ha-card-border-radius`          | Rounded corners of a card.                                                                                                                                                                                               |
| `--ha-card-box-shadow`             | Shadow of a card.                                                                                                                                                                                                        |
| `--paper-font-body1_-_font-family` | Font of the text.                                                                                                                                                                                                        |
| `--safe-area-inset-bottom`         | The margin of a phone screen that the navigation bar of the system covers, given by the Home Assistant app. The bottom of the page keeps this margin, so that the actions of the last card can be brought above the bar. |
| `--safe-area-inset-left`           | The margin of a phone screen on the left, under a notch in landscape. The top bar stays out of it.                                                                                                                       |
| `--safe-area-inset-right`          | The margin of a phone screen on the right, under a notch in landscape. The top bar stays out of it.                                                                                                                      |
| `--state-climate-heat-color`       | The dot of a tile of thermostat that heats.                                                                                                                                                                              |
| `--state-climate-cool-color`       | The dot of a tile of thermostat that cools.                                                                                                                                                                              |
| `--state-climate-idle-color`       | The dot of a tile of thermostat that is idle.                                                                                                                                                                            |

## The components of Home Assistant

The dashboard draws its controls with the components of Home Assistant: `ha-selector` for the fields, `ha-button`, `ha-card`,
`ha-alert` for the messages, `ha-dialog` for the confirmations, `ha-expansion-panel`, `ha-list-base` with `ha-list-item-button` for the menus, and `ha-spinner`.
These components follow the theme and the dark mode by themselves, so the dashboard sets no color literal on them: it only gives
them the `--vtherm-*` properties above. Do the same in a plugin:

- Draw a field of configuration with `ha-selector`, from the field contract of the SDK (`selectorOf`). See
  [the fields of configuration](plugin-development.md#fields-of-configuration).
- Before you draw them, wait for the components with `ensureHaControls()`: Home Assistant loads some of them only when a page needs
  them. If they never come, draw plain HTML controls styled with the variables above.
- Do not restyle the inside of a component of Home Assistant. Place it, give it a size, and let the theme color it.

## Other things to do

- Use the elements of Home Assistant when they exist, such as `ha-icon` for an icon (`mdi:...`), so that your plugin looks the same.
- Make sure that your plugin is readable in a light and in a dark theme, and in a theme with other colors. Test with the three.
- The text of a plugin comes from its [translation catalogs](internationalization.md), and its size follows the font of the theme.
