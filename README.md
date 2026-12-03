<p align="center">
  <img src="assets/brand/icon.svg" alt="" width="96">
</p>

<h1 align="center">VTherm Dashboard</h1>

<p align="center">
  A Home Assistant dashboard to watch and configure your <a href="https://github.com/jmcollin78/versatile_thermostat">Versatile Thermostat</a> thermostats.
</p>

<p align="center">
  <strong>English</strong> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Open VTherm Dashboard in the Marketplace or HACS of your Home Assistant"></a>
</p>

![The Dashboard tab: central mode, state of the thermostats, central boiler and power asked of the boiler](assets/screenshots/en/dashboard.png)

VTherm Dashboard adds a **Versatile Thermostat** page to the side menu of Home Assistant. It gathers in one place what is otherwise
spread over entities, attributes and configuration screens: how each thermostat is working right now, its whole configuration, and the
add-ons of the Versatile Thermostat ecosystem.

> [!NOTE]
> The project is in active development (version `0.x`). The dashboard is usable, but its plugin API can still change between minor
> versions.

## Features

### An overview of the home

The **Dashboard** tab shows widgets for the whole installation: the central mode, how many thermostats are heating, idle, off or
unavailable, the alerts, the central boiler and the power asked of it.

### Every thermostat at a glance

The **Thermostats** tab lists your thermostats by floor, by area or by name. Each tile gives the room, the current temperature and the
setpoint, the state and the preset.

![The list of the thermostats by floor](assets/screenshots/en/thermostats.png)

Open a thermostat to see its overview: temperature and setpoint, mode and action, alerts, heating share and cycle, valve, preset,
safety, lock, underlying equipment, energy… A card only appears when the thermostat uses its feature.

![The overview of a thermostat](assets/screenshots/en/thermostat.png)

### The whole configuration, with a preview of its effect

Each section of the configuration of Versatile Thermostat has its own page: main attributes, underlyings, presets, TPI, valve
regulation, window, motion, power, presence… Changes are kept in a draft until you save them, and a section that uses the central
configuration shows its values with a link to edit them.

The **What VT would do with these settings** panel applies the rules of Versatile Thermostat to the values on the page: the heating
share right now, or a replay over the last 24 hours or 7 days, before you save anything.

![The TPI parameters with the "What VT would do with these settings" panel open](assets/screenshots/en/tpi.png)

### The add-ons of Versatile Thermostat

The **VT add-ons** tab lists the integrations, cards, themes and blueprints made for Versatile Thermostat. Filter them by type, family,
certification or state, and install them in a few clicks with the store of Home Assistant (the Marketplace on Home Assistant 2026.11
and later, HACS before).

![The catalog of the add-ons](assets/screenshots/en/catalog.png)

### On a phone

The dashboard adapts to narrow screens, in a browser or in the Home Assistant app: the tabs scroll, the menu of the pages opens as a
drawer and every card takes the whole width.

<p align="center">
  <img src="assets/screenshots/en/mobile.png" alt="The overview of a thermostat on a phone" width="300">
</p>

### Extensible with UI plugins

Every tab, menu entry, section and widget of the dashboard is a UI plugin. Other integrations can add their own with the SDK
[`@vtherm/dashboard-sdk`](packages/sdk) and the Python API of the dashboard.

## Requirements

- Home Assistant, with an administrator account: the page is shown to administrators only.
- The [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat) integration, installed and set up.

## Installation

[![Open VTherm Dashboard in the Marketplace or HACS of your Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration)

1. Click the button above: it opens VTherm Dashboard in the store of your Home Assistant, the Marketplace on Home Assistant 2026.11
   and later, or HACS before. Download **VTherm Dashboard**. Without the button, add `https://github.com/bontiv/vtherm_dashboard` as
   a custom repository of the category **Integration** in the store, then download it.
2. Restart Home Assistant.
3. Go to **Settings > Devices & services > Add integration** and add **VTherm Dashboard**.
4. Open **Versatile Thermostat** in the side menu.

## Documentation

- [Using the dashboard](docs/user/dashboard.md)
- [Configuring thermostats](docs/user/configuration.md)
- [Add-ons for Versatile Thermostat](docs/user/complements.md)
- [Developing a UI plugin](docs/plugins/plugin-development.md)
- [All the documentation](docs/README.md)

## Contributing

Contributions are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md) first. The repository comes with a dev container that runs Home
Assistant with Versatile Thermostat and the dashboard, see [Development environment](docs/contributing/development-environment.md).

## License

[Apache License 2.0](LICENSE). See also [NOTICE](NOTICE).
