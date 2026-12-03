<p align="center">
  <img src="assets/brand/icon.svg" alt="" width="96">
</p>

<h1 align="center">VTherm Dashboard</h1>

<p align="center">
  Ein Home-Assistant-Dashboard, um Ihre <a href="https://github.com/jmcollin78/versatile_thermostat">Versatile Thermostat</a>-Thermostate zu überwachen und zu konfigurieren.
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.fr.md">Français</a> · <strong>Deutsch</strong>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="VTherm Dashboard im Marketplace oder in HACS Ihres Home Assistant öffnen"></a>
</p>

![Der Reiter Dashboard: zentraler Modus, Zustand der Thermostate, zentraler Heizkessel und vom Heizkessel angeforderte Leistung](assets/screenshots/de/dashboard.png)

VTherm Dashboard fügt dem Seitenmenü von Home Assistant eine Seite **Versatile Thermostat** hinzu. Sie bündelt an einem Ort, was sonst
über Entitäten, Attribute und Konfigurationsdialoge verteilt ist: wie jedes Thermostat gerade arbeitet, seine gesamte Konfiguration und
die Erweiterungen des Versatile-Thermostat-Ökosystems.

> [!NOTE]
> Das Projekt befindet sich in aktiver Entwicklung (Version `0.x`). Das Dashboard ist einsatzbereit, die Plugin-API kann sich aber
> zwischen Minor-Versionen noch ändern.

## Funktionen

### Ein Überblick über das Zuhause

Der Reiter **Dashboard** zeigt Widgets für die gesamte Installation: den zentralen Modus, wie viele Thermostate heizen, im Leerlauf,
aus oder nicht verfügbar sind, die Warnungen, den zentralen Heizkessel und die von ihm angeforderte Leistung.

### Alle Thermostate auf einen Blick

Der Reiter **Thermostate** listet Ihre Thermostate **Nach Etage**, **Nach Bereich** oder **Nach Name**. Jede Kachel zeigt den Raum,
die aktuelle Temperatur und den Sollwert, den Zustand und die Voreinstellung.

![Die Liste der Thermostate nach Etage](assets/screenshots/de/thermostats.png)

Öffnen Sie ein Thermostat, um seine Übersicht zu sehen: Temperatur und Sollwert, Modus und Aktion, Warnungen, Heizanteil und Zyklus,
Ventil, Voreinstellung, Sicherheit, Sperre, angeschlossene Geräte, Energie… Eine Karte erscheint nur, wenn das Thermostat die
entsprechende Funktion nutzt.

![Die Übersicht eines Thermostats](assets/screenshots/de/thermostat.png)

### Die gesamte Konfiguration, mit einer Vorschau ihrer Wirkung

Jeder Abschnitt der Konfiguration von Versatile Thermostat hat eine eigene Seite: wichtigste Eigenschaften, Basiswerte,
Temperaturvoreinstellungen, TPI, Ventilsteuerung, Fenster, Bewegung, Leistung, Anwesenheit… Änderungen bleiben in einem Entwurf, bis
Sie sie speichern, und ein Abschnitt, der die zentrale Konfiguration nutzt, zeigt deren Werte mit einem Link zum Bearbeiten.

Das Panel **Was VT mit diesen Einstellungen tun würde** wendet die Regeln von Versatile Thermostat auf die Werte der Seite an: den
Heizanteil jetzt oder eine Wiedergabe der letzten 24 Stunden oder 7 Tage, bevor Sie etwas speichern.

![Die TPI-Parameter mit geöffnetem Panel „Was VT mit diesen Einstellungen tun würde“](assets/screenshots/de/tpi.png)

### Die Erweiterungen von Versatile Thermostat

Der Reiter **VT-Erweiterungen** listet die Integrationen, Karten, Themes und Blueprints, die für Versatile Thermostat entwickelt wurden.
Filtern Sie sie nach Typ, Familie, Zertifizierung oder Zustand und installieren Sie sie mit wenigen Klicks über den Store von Home
Assistant (den Marketplace ab Home Assistant 2026.11, davor HACS).

![Der Katalog der Erweiterungen](assets/screenshots/de/catalog.png)

### Auf dem Smartphone

Das Dashboard passt sich schmalen Bildschirmen an, im Browser wie in der Home-Assistant-App: Die Reiter lassen sich seitlich
scrollen, das Seitenmenü öffnet sich als Schublade und jede Karte nimmt die ganze Breite ein.

<p align="center">
  <img src="assets/screenshots/de/mobile.png" alt="Die Übersicht eines Thermostats auf dem Smartphone" width="300">
</p>

### Erweiterbar mit UI-Plugins

Jeder Reiter, jeder Menüeintrag, jeder Abschnitt und jedes Widget des Dashboards ist ein UI-Plugin. Andere Integrationen können mit dem
SDK [`@vtherm/dashboard-sdk`](packages/sdk) und der Python-API des Dashboards eigene hinzufügen.

## Voraussetzungen

- Home Assistant mit einem Administratorkonto: Die Seite ist nur für Administratoren sichtbar.
- Die Integration [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat), installiert und eingerichtet.

## Installation

[![VTherm Dashboard im Marketplace oder in HACS Ihres Home Assistant öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration)

1. Klicken Sie auf die Schaltfläche oben: Sie öffnet VTherm Dashboard im Store Ihres Home Assistant, ab Home Assistant 2026.11 im
   Marketplace, davor in HACS. Laden Sie **VTherm Dashboard** herunter. Ohne die Schaltfläche fügen Sie
   `https://github.com/bontiv/vtherm_dashboard` im Store als benutzerdefiniertes Repository der Kategorie **Integration** hinzu und
   laden es dann herunter.
2. Starten Sie Home Assistant neu.
3. Gehen Sie zu **Einstellungen > Geräte & Dienste > Integration hinzufügen** und fügen Sie **VTherm Dashboard** hinzu.
4. Öffnen Sie **Versatile Thermostat** im Seitenmenü.

## Dokumentation

Die Dokumentation ist auf Englisch verfasst.

- [Using the dashboard](docs/user/dashboard.md): das Dashboard benutzen
- [Configuring thermostats](docs/user/configuration.md): Thermostate konfigurieren
- [Add-ons for Versatile Thermostat](docs/user/complements.md): die Erweiterungen von Versatile Thermostat
- [Developing a UI plugin](docs/plugins/plugin-development.md): ein UI-Plugin entwickeln
- [Die gesamte Dokumentation](docs/README.md)

## Mitwirken

Beiträge sind willkommen: Lesen Sie zuerst [CONTRIBUTING.md](CONTRIBUTING.md). Das Repository enthält einen Dev-Container, der Home
Assistant mit Versatile Thermostat und dem Dashboard startet, siehe
[Development environment](docs/contributing/development-environment.md).

## Lizenz

[Apache License 2.0](LICENSE). Siehe auch [NOTICE](NOTICE).
