# Using the dashboard

The Versatile Thermostat dashboard is where you look at and configure your Versatile Thermostat thermostats, in Home Assistant.
Audience: users.

## Open it

"Versatile Thermostat" appears in the side menu of Home Assistant, for administrators only. A user who is not an administrator does not
see it. It needs the Versatile Thermostat integration: Home Assistant does not load the dashboard without it.

Each page of the dashboard has its own address. You can bookmark a page, share its link, reload the browser on it, and use the
back button of the browser. An address that does not exist any more opens the default page of its tab, with a message that you
can close.

## When the connection to Home Assistant is lost

Home Assistant closes its connection when the tab stays in the background for a while, when the screen is turned off, and when Home
Assistant restarts. If the dashboard opens while the connection is closed, it says "Reconnecting to Home Assistant…" instead of an
error. When the connection is back and Home Assistant runs, it loads by itself, without reloading the page. If the connection is lost
again just after, it tries again 3 times, after 2, 4 and 8 seconds.

When the plugins still cannot be loaded, or fail for another reason, the dashboard shows the error with a **Retry** button, which
loads them again.

## After an update

When you update the dashboard, for example with HACS, and Home Assistant restarts, the browser keeps running the version of the
dashboard that it loaded before. The dashboard notices it, when you open it or as soon as Home Assistant runs again while it is
open, and Home Assistant shows a message at the bottom of the screen: the version that is installed, and a **Reload** button.

- **Reload** reloads the page, which loads the new version. If a configuration has changes that are not saved, the browser asks
  first whether to leave the page.
- The message stays until you choose Reload or close it. Closed, it does not come back for the same version until the page is
  reloaded.
- The dashboard never reloads the page by itself, and it keeps working with the version that is loaded. Some pages may look wrong
  until you reload, as the old version may load parts of the new one.

## The tabs

The bar at the top shows the tabs:

- **Dashboard**: an overview of your thermostats, with the widgets that the plugins add.
- **Thermostats**: the list of your thermostats, in full width. Open one to see its overview and its configuration.
- **VT add-ons** and the tabs that other plugins add.
- The **Configuration** gear, alone on the right: the general configuration of Versatile Thermostat and the pages of the
  dashboard itself. It has no text. Its name, Configuration, appears when you hover it, and a screen reader reads it.

The tab you are in is underlined.

## The list of the thermostats

The Thermostats tab shows each thermostat as a tile, live: the icon of its type, its name, the temperature of the room and the
setpoint (`19.5 °C → 21 °C`), what it does now (heating, cooling, idle or off, with a dot of the color of the action), its preset,
and any active alerts (safety mode, heating or cooling failure, unavailable equipment, load shedding, thermostat not ready, or
control withdrawn by a plugin) with their icons and labels. When its climate entity is unavailable, the tile says so and still opens
the thermostat. The last tile, **New thermostat**, opens the creation of a thermostat. The tiles wrap to the width of the screen:
one column on a phone.

When the thermostat is heating, cooling, or running in fan-only mode, its tile can show a restrained animated background. The
animation is enabled by default and can be turned off in **Configuration > Appearance > Thermostat tile animations**. The choice is
kept in this browser only. The dashboard does not animate idle, off, unavailable, or alert tiles, and does not animate tiles when the
browser or device requests reduced motion. The tile effects use the bundled HOLM FX card: flames for heating, frost for cooling,
and wind for fan-only operation.

Above the list, **By floor**, **By area** and **By name** let you choose the order. The list opens **By floor**, and the dashboard
remembers your choice in this browser.

- **By floor**: each floor of Home Assistant has a heading with its icon and its name. The floors are ordered from the top floor down,
  by the level you gave them in Home Assistant; the floors without level come after, by name. Inside a floor, the thermostats are
  ordered by room, then by name, and each tile shows the name of its room. The thermostats whose area is on no floor come after the
  floors, under **No floor**.
- **By area**: the tiles are grouped by area, the rooms of Home Assistant. Each area has a heading with its icon and its name, and the
  floor it is on when your home has floors. The areas are ordered by floor, from the top floor down, then by name, and the thermostats
  of an area by name.
- **By name**: all the tiles, ordered by name, without headings.

A thermostat is in the area of its device. If you gave its climate entity an area of its own in Home Assistant, that area wins, as
everywhere in Home Assistant. To change the area of a thermostat, change it in Home Assistant: the list follows at once, and so do the
names of the areas and of the floors when you rename them.

The thermostats without area come last, under **No area**. Give them an area in Home Assistant, on the page of their device.

When none of the areas of your thermostats is on a floor, **By floor** is not offered and the list is shown by area. When none of your
thermostats has an area, the list is simply ordered by name, without headings and without this choice.

## The menu and the breadcrumb

Most tabs have a menu on the left. It lists the pages of the tab, and the page you are on is highlighted. Pages are grouped under
headings, such as "General settings", "Optional features" and "Dashboard" in the Configuration. The menu scrolls on its own when it is longer than the
screen, so the tabs and the page do not move. The Dashboard tab has no menu while it has a single page, its overview: the page takes
the full width.

In the Thermostats tab, the menu starts with a selector of thermostat, then the overview of the thermostat, then its pages under
two headings: **General settings**, the sections that every thermostat has, and **Optional features**, the ones that can be off. The
Configuration groups the sections of the central configuration the same way (see
[Configuring thermostats](configuration.md#the-sections-one-by-one)). The
selector orders the thermostats as the list by area does, from the top floor down, and names each one with its area, for example
`Living room · Sofa`.
When you choose another thermostat, the page you are on stays open if the new thermostat has it. Otherwise its overview opens.

Each section of the configuration of a thermostat, and of the central configuration, shows its status at the right of its title, in
the menu and in the drawer of a phone, as soon as you change a value, before you save:

| Status          | Meaning                                                                                                                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| a check mark    | Nothing required is missing, for a section of the optional features. A section of the general settings is always on: it shows nothing then.                       |
| `Central`       | The section uses the central configuration.                                                                                                                       |
| `N missing`     | N required values have no value.                                                                                                                                  |
| `Off`           | The section does nothing: its feature is off, the humidity sensor is not used, or the lock blocks neither the users nor the automations. The entry is greyed out. |
| `Central (off)` | The section uses the central configuration, and the central values make it do nothing, such as a central lock that blocks nothing. The entry is greyed out.       |
| `Error`         | The last save refused a value of the section. It goes away when you change the refused value, or when a save succeeds.                                            |

When several apply, the first of `Error`, `Off`, `Central (off)`, `N missing`, `Central`, the check mark is shown. A screen reader says the status after
the title, for example "Window detection, off".

The sections of the features that are off (window, motion, power, presence, central boiler, synchronization of the
temperature) stay in the menu, so that you can find them. Open one: it explains the feature and has a switch
to turn it on. Turning it on shows its fields, with the switch above them to turn it off again; save to keep the change, with the
actions at the foot of the page. The synchronization of the temperature changes the same option as the section Underlyings. A feature that does not exist for the type of the thermostat, such as the synchronization of the temperature of a thermostat over a switch, is not in the menu. The sections Humidity and Lock have no such switch: their page shows
their options as usual, and checking one of them turns the section on.

Under the tabs, the breadcrumb shows where you are, for example `Thermostats > Salon > TPI`. Click a part of it to go back to that level.

## Fields, messages and windows

The dashboard uses the controls of Home Assistant, so they look and work as in the rest of Home Assistant:

- A field that takes an entity offers a search among your entities, limited to the right kind (for example temperature sensors). A
  list of entities, such as the underlyings of a thermostat, can be put in order by dragging.
- A delay or a temperature is a number with its unit.
- A message (an error, a warning, a field that is read only) is shown in a colored box with an icon.
- An entity shown as text, such as a value inherited from the central configuration, opens its card when you click it.
- When you leave a page with changes that are not saved, a window asks you to confirm. **Stay** keeps the page and your changes.

While Home Assistant loads its controls, the page shows a spinner for a moment. If they do not load, the page shows simpler fields that
do the same thing. See [the fields of the configuration](configuration.md#the-fields).

## The widgets

The overview of the Dashboard tab and the overview of a thermostat show widgets: cards that show how Versatile Thermostat is working
(measures, states, alerts). The widgets of the dashboard only show, except the Auto TPI learning, which starts and stops the learning:
none of the others changes a mode, a preset or a setting. A widget that a plugin adds can have buttons that change something; read what
the plugin says before you use them.

- The cards are on a grid that uses the width of the screen. A widget can be wider (up to the whole row) or higher than the others;
  on a phone, every card takes the whole width. The cards keep the order that the plugins gave, which is also the order of the
  keyboard.
- A widget of a feature that is off, or whose sensor does not exist, is not shown at all: there is no empty card.
- A value that cannot be read, because its sensor is unavailable, shows "—", never 0. A card that waits for its history shows its
  title and a spinner; a card with nothing to show says why.
- The values are written in your language and with the units of Home Assistant (°C or °F): a temperature is "19,5 °C" in French.
  The age of a measure is written as "3 minutes ago"; point at it, or reach it with the Tab key, to read the full date.
- A state is always given by an icon and a text, never by a color alone. An alert is announced by screen readers.
- A widget that draws a history reads it only once its card is on the screen.

### The overview of a thermostat
The overview of a thermostat shows up to eleven cards, in this order. The Mode and action card combines the mode, preset and TPI
contributions; the Status card combines the thermostat's applicable state rows. A card or row whose feature the thermostat does not
have is not shown. The values come from the `climate` entity of the thermostat and from the sensors that Versatile Thermostat creates
for it.

- **Temperature**: the temperature of the room on a gauge whose ends are the minimum and the maximum of the setpoint, with an arrow on
  the setpoint that applies, even when a feature (an open window, load shedding…) changed it; the outdoor temperature of the thermostat;
  and the regulated setpoint of a thermostat over a climate that regulates. The Alerts card says which feature changed the setpoint.
- **Mode and action**: one read-only card combines the mode (heating, cooling, off…) and what the thermostat does now (heating now,
  idle…), with the reason of an off or of a mode that was not asked for (window open, sleep mode, central mode…). It also shows the
  applied central mode, current fan mode when provided, the preset and timed-preset details, plus the TPI heating share for TPI
  thermostats when published and the cycle's ON and OFF durations when available. A reason or preset that the dashboard does not know
  yet is shown as Versatile Thermostat writes it; unavailable values are not presented as an inactive mode or as "no preset". The cycle
  position is not shown: Versatile Thermostat does not publish it.
- **Status**: the thermostat's local presence when configured (independent of global presence); the ages of the indoor and outdoor
  measures; and, when configured, the safety state and imposed share, window sensor and automatic temperature detection, window bypass
  and the configured window action, motion and activity preset, load shedding, lock, and whether the thermostat calls the central boiler.
  Automatic temperature detection uses a window icon and the title **Temperature**. Status also shows sleep mode, manual override and
  the preset that resumes, inhibition when its state is known, and an HVAC ventilation action (also shown in Mode and action). Every
  row has an icon, title and value. The ages update relatively and have a full-date tooltip; an age older than the effective safety delay
  has a warning icon and color. Unknown values are omitted from Status; unavailable values remain distinct and are not shown as inactive.
- **Alerts**: the messages of Versatile Thermostat (load shedding, safety mode, setpoint changed by a feature…), heating or cooling
  failures, a thermostat that is not ready, unavailable equipment (point at the alert to read the list), and a plugin that took control.
  Active alerts match the thermostat tile and the global Thermostats summary; informational messages remain in this card. With nothing
  to report, the card says "No alert".
- **Valve**: for a thermostat over a valve, or over a climate with valves, the opening of the valve on a gauge, and a bar for each valve
  when there are several.

Then the details, and the history last:

- **Equipment**: each equipment of the thermostat (switches, valves, climates) with its name and its state, "unavailable" for one that
  Home Assistant cannot read, how many are active, "Expected active, off" when the thermostat asks for heat and no equipment is on,
  and whether   it is expected to be active. A thermostat over a switch never shows "Expected active, off": its switches are off during
  the OFF part of each cycle, and Versatile Thermostat does not publish whether the ON part runs. Activity is observed equipment
  activity, which can differ from the thermostat's demand for the central boiler.
- **Auto TPI learning**: for a thermostat that uses TPI with the option Auto TPI, the state of the learning (active, starting, stopped),
  the heating cycles, the cycles learned for each coefficient, the coefficients computed, the confidence of the model as a percentage
  (it reaches 100 % after 50 cycles of each coefficient), the thermal time constant, the heating capacity, the status of the last
  learning as Versatile Thermostat writes it, and when the learning started. A button starts the learning when it is stopped and stops
  it when it runs, like the service `versatile_thermostat.set_auto_tpi_mode`. A stopped learning resumes from the data already
  learned. To start again from nothing, turn on **Reset the learning data** and start: the dashboard asks you to confirm before it
  erases the data, and the switch turns off again after the call. When Versatile Thermostat refuses the call, the message shows in the
  widget. There is no button to calibrate the learning.
- **Energy**: the mean power of the cycle with its curve over 24 hours, and the energy used, with the unit of its sensor. The curve is
  drawn as steps: each value holds until the next cycle, as Versatile Thermostat computes the mean power once per cycle.
- **Humidity**: the humidity of the room on a gauge. It has no curve.
- **Tracking of the equipment**: for a thermostat over a climate, the temperature sent to each equipment, the value of each entity that
  it synchronises, and an alert when Versatile Thermostat suspended the tracking of the setpoint, with its reason and its attempts;
  point at the alert to read, for each equipment, the temperature sent and the one that the equipment reports.
- **Last 24 hours**: on two columns, the temperature of the room, the setpoint and the outdoor temperature of the sensor that the
  thermostat uses (its own, or the one of the central configuration), then the heating share on a second chart when the thermostat
  has one. Each chart has a text summary. The history is read only once the card is on the screen; when it cannot be read, the card
  says "History unavailable". Home Assistant does not record the values that Versatile Thermostat publishes inside its groups of
  attributes (the reasons, the managers, the details of the equipment): they have no curve.

Except for the Auto TPI learning button described above, none of these cards changes the mode, the setpoint or the preset, bypasses a
window, locks the thermostat or turns a feature on: use the card of the thermostat in Home Assistant for that.

### The Overview page
The Overview page of the Dashboard tab shows the whole home, in up to five cards, in this order. Central mode, global presence and the
central boiler share one status card; the other cards remain separate. A row whose feature is off in the central configuration, or whose
entity does not exist, is not shown; the other rows and cards keep their order. With no thermostat and no central configuration, the page
says that there is nothing to show yet.

- **Status**: separate rows for the central mode, global presence, and the central boiler. The mode row is a selector populated from
  the Home Assistant select entity; administrators can choose an option to call `select.select_option`, and the selector continues to show the state
  published by Home Assistant until it changes. A mode that the dashboard does not know yet is shown as Versatile Thermostat writes it.
  Presence is read on the central presence sensor (`on` or `home` is present, `off` or `not_home` is absent); an unknown sensor is
  never shown as absent.
- **Thermostats**: on one column, a bar that counts the thermostats that heat, are idle, are off and are unavailable (a thermostat
  that cools adds its own part), with each number written; then the thermostats in alert (safety mode, load shedding, unavailable
  equipment, heating or cooling failure, not ready, or control withdrawn by a plugin), each with the reasons and a link to its overview.
  The alert icon reflects the highest severity. With none, "No alert". An
  unavailable thermostat is counted as unavailable, not as off. A running thermostat whose HVAC action is explicitly null is also
  counted as unavailable; an off thermostat remains off. A missing action keeps the existing idle classification.
- The **central boiler row** says only whether the boiler is on. A separate autonomous **Central boiler** widget shows the number of active devices on a gauge
  whose marker is the activation threshold, the thermostats that call the boiler (each with a link to its overview; a device that no
  thermostat claims is shown by its name), an hourglass with "Activation in 30 s" while activation is delayed, and "Boiler not ready"
  when Versatile Thermostat says so. The central sensor supplies the count and counted devices. VTherm 14's demand fields identify
  the requesting thermostats independently of observed equipment activity; VTherm 13 uses its activity fields instead. If both demand
  fields are absent the legacy fallback is used; when either is present, a missing or invalid demand field is unknown rather than
  falling back. The per-thermostat boiler status follows the same rule. The details widget has no control.
- **Power asked of the boiler**: the power that the active thermostats ask of the boiler on a gauge whose marker is the power threshold,
  and its curve over the last 24 hours with the threshold, in the unit of the sensor (W or kW). The curve is drawn as steps: the power
  jumps when a thermostat starts or stops asking for heat.
- **Power of the home**: the power of the home against its maximum ("4,1 / 6 kW"), the margin, and the energy of all the thermostats
  when their counters share one unit. The margin and the energy are computed by the dashboard, as their tooltip says. Above the maximum,
  the gauge turns to the color of a warning and the margin says by how much. Shown when the power management is on.
- **Outdoor temperature**: the outdoor sensor of the central configuration, with its unit, and its curve over the last 24 hours. When the
  history cannot be read, the card shows the value and "History unavailable".

The two curves are read only once their card is on the screen, and kept a few minutes. Apart from the central-mode selector, none of these cards changes the central mode or
the presence.

## No thermostat, no plugin

If you have no thermostat, the Thermostats tab says so and tells you to create one from the Configuration. Without any plugin of
your own, the dashboard shows the pages that come with it, and nothing else.

## On a phone

On a phone, in the Home Assistant app or in a browser, the dashboard is laid out for a narrow screen (under 700 px):

- The bar at the top starts with the button of the Home Assistant menu, to reach the other pages of Home Assistant. The title of the
  dashboard is not shown, so that the tabs have the whole width. The tabs scroll sideways, a shade shows on the side where tabs are
  hidden, and the open tab is always brought into view. The Configuration gear always stays visible.
- The menu of the pages is hidden. The **Menu of the pages** button, at the left of the breadcrumb, opens it as a drawer over the page,
  which is darkened.
  The drawer closes when you choose a page, when you touch the darkened page, or with the Escape key.
- The breadcrumb only shows its last two parts.
- Buttons, fields and lists are large enough to be touched, and long texts such as addresses wrap instead of widening the page.
- The bar that saves a configuration stays at the bottom of the screen; its buttons go under its message.

## The plugin status

The plugins add tabs, pages and widgets to the dashboard. Open **Configuration > Dashboard > Plugins** to see each plugin, where
it comes from, its state and, when it did not load, why. A plugin that does not load never stops the dashboard or the other plugins.

| State                  | What it means                                                                                                                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loaded                 | The plugin works.                                                                                                                                                                                   |
| Waiting                | The plugin passed the checks and is being loaded. You only see it for a moment.                                                                                                                     |
| Missing dependency     | The plugin needs another plugin that is not installed, did not load, or is not compatible. The page names the missing plugins.                                                                      |
| Dashboard incompatible | The plugin was not made for this version of the dashboard. The page gives the version that it asks for and says whether the dashboard is older or more recent. Update the plugin, or the dashboard. |
| Dependency cycle       | Several plugins wait for each other. The page lists them. This is a mistake of the plugin authors.                                                                                                  |
| Invalid                | The plugin declares something that is not valid, for example an address that is not allowed or a version constraint that cannot be read.                                                            |
| Failed                 | The plugin was downloaded but could not start. The page shows the error.                                                                                                                            |

The **Source** says whether a plugin is installed with an integration, comes with the dashboard (native), or is a plugin that a
developer tests from his own computer (development, with its address).

Each plugin has its own card. Under the plugins, the warnings and errors list the contributions that a plugin made but that the dashboard could not place as
asked, for example a menu entry placed after a page that does not exist.

## Colors and surfaces

The dashboard offers two color themes, and you choose the one you want in **Configuration > General settings > Appearance**. The
page is always in the menu, even before the central configuration exists, and the top bar keeps its whole width for the tabs.

- **VTherm colors** is the default. It gives the dashboard its own identity: a blue accent, a teal accent and an amber accent on
  tinted surfaces. The tints are mixed into the card background of your Home Assistant theme, so the light theme gets pale tints
  and the dark theme deep tints, and your text stays readable in both.
- **Home Assistant theme** uses your theme only, including a theme that you installed.

The page says which theme is active. The choice is kept in your browser, so the dashboard opens in the theme that you picked, and
it changes nothing in Home Assistant: the page has no Save button and leaves the unsaved changes of the central configuration as
they are. Changing the theme repaints the page immediately, without a reload, and follows your Home Assistant theme when you change
it.

Both themes share one set of visual conventions: the radius of the cards of Home Assistant, a border drawn from the theme or the
palette, compact spacing between a title, a primary value and the rows of state, and one accent color for the hover, the keyboard
focus and the active state of a control that you can reach. A status color, such as the warning or the error color, always comes
with a text or an icon, so that the state stays readable without relying on the color alone.

## Thermostat tile states

Each tile of the thermostat list reads the mode and the current action of its climate entity on **two separate channels**: the
top border of the card carries the **mode**, and the background carries what the thermostat is **doing right now**.

| Mode (top border)                   | Color of the border |
| ----------------------------------- | ------------------- |
| Heat                                | Orange              |
| Cool                                | Blue                |
| Auto, auto heat/cool, dry, fan only | Green               |
| Off                                 | Grey                |

| Action (background) | What the card shows                                        |
| ------------------- | ---------------------------------------------------------- |
| Heating             | An amber tint and the action "Heating"                     |
| Cooling             | A blue tint and the action "Cooling"                       |
| Idle                | The plain card and the action "Idle"                       |
| Off                 | A muted plain card and the action "Off"                    |
| Unavailable         | A dashed border, an alert icon, and the text "Unavailable" |

Because the two channels are separate, a thermostat that is set to heat but has reached its setpoint keeps an orange border and a
plain card: the border says what it will do, the background says that it is doing nothing for now.

When a thermostat has an active alert, the whole border of its tile highlights the highest active severity and any muted `off` opacity
is removed, while the tile lists each active alert with its icon and label:

| Alert severity | Border color | Active alerts covered                                                              |
| -------------- | ------------ | ---------------------------------------------------------------------------------- |
| Critical       | Error (red)  | Safety mode active, heating failure, cooling failure, unavailable equipment        |
| Warning        | Warning      | Load shedding active, thermostat not ready, control withdrawn by a plugin          |

If both a critical alert and a warning are active at the same time, the tile border uses the error color and every active alert is
listed with its own severity tone. Informational messages (such as an open window lowering the setpoint) do not highlight the tile.

The color never carries the state alone: the action text, the alert badges and the alert icons stay in the tile. The border and the dot use a deeper
shade of the state color, mixed toward the text color of your theme, so they stay visible on the pale tint of a light theme as well
as on the deep tint of a dark theme.

## Widget block colors

Each card of a widget grid carries a 3 px **colored top border**, so that the widgets of a page read as one family of distinct
cards. The five tints rotate — blue, teal, amber, violet and pink — and the tint of a card follows the identifier of its widget, not
its position: reordering, showing or hiding a widget never repaints the other cards.

The tint is a decoration. The title of the card names it, so the color never carries a meaning, and the rotation stays available in
the Home Assistant theme, where the five tints come from your theme variables.
