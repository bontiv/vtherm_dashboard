<p align="center">
  <img src="assets/brand/icon.svg" alt="" width="96">
</p>

<h1 align="center">VTherm Dashboard</h1>

<p align="center">
  Un tableau de bord Home Assistant pour suivre et configurer vos thermostats <a href="https://github.com/jmcollin78/versatile_thermostat">Versatile Thermostat</a>.
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>Français</strong> · <a href="README.de.md">Deutsch</a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Ouvrir VTherm Dashboard dans le Marketplace ou HACS de votre Home Assistant"></a>
</p>

![L'onglet Tableau de bord : mode central, état des thermostats, chaudière centrale et puissance demandée à la chaudière](assets/screenshots/fr/dashboard.png)

VTherm Dashboard ajoute une page **Versatile Thermostat** au menu latéral de Home Assistant. Elle réunit au même endroit ce qui est
sinon dispersé entre entités, attributs et écrans de configuration : le fonctionnement de chaque thermostat en ce moment, toute sa
configuration et les compléments de l'écosystème Versatile Thermostat.

> [!NOTE]
> Le projet est en développement actif (version `0.x`). Le tableau de bord est utilisable, mais l'API des plugins peut encore changer
> d'une version mineure à l'autre.

## Fonctionnalités

### Une vue d'ensemble du logement

L'onglet **Tableau de bord** affiche des widgets pour toute l'installation : le mode central, le nombre de thermostats en chauffe, au
repos, éteints ou indisponibles, les alertes, la chaudière centrale et la puissance qui lui est demandée.

### Tous les thermostats d'un coup d'œil

L'onglet **Thermostats** liste vos thermostats **Par étage**, **Par pièce** ou **Par nom**. Chaque tuile donne la pièce, la
température actuelle et la consigne, l'état et le pré-réglage.

![La liste des thermostats par étage](assets/screenshots/fr/thermostats.png)

Ouvrez un thermostat pour voir sa vue d'ensemble : température et consigne, mode et action, alertes, part de chauffe et cycle, vanne,
pré-réglage, sécurité, verrouillage, équipements sous-jacents, énergie… Une carte n'apparaît que si le thermostat utilise la
fonctionnalité correspondante.

![La vue d'ensemble d'un thermostat](assets/screenshots/fr/thermostat.png)

### Toute la configuration, avec un aperçu de son effet

Chaque section de la configuration de Versatile Thermostat a sa propre page : principaux attributs, sous-jacents, pré-réglages, TPI,
régulation par vanne, ouverture, mouvement, puissance, présence… Les modifications restent dans un brouillon jusqu'à ce que vous les
enregistriez, et une section qui utilise la configuration centrale affiche ses valeurs avec un lien pour les modifier.

Le panneau **Ce que ferait VT avec ces réglages** applique les règles de Versatile Thermostat aux valeurs de la page : la part de
chauffe maintenant, ou un rejeu des dernières 24 heures ou des 7 derniers jours, avant d'enregistrer quoi que ce soit.

![Les paramètres TPI avec le panneau « Ce que ferait VT avec ces réglages » ouvert](assets/screenshots/fr/tpi.png)

### Les compléments de Versatile Thermostat

L'onglet **VT Compléments** liste les intégrations, cartes, thèmes et blueprints conçus pour Versatile Thermostat. Filtrez-les par
type, famille, certification ou état, et installez-les en quelques clics avec le magasin de Home Assistant (le Marketplace à partir de
Home Assistant 2026.11, HACS avant).

![Le catalogue des compléments](assets/screenshots/fr/catalog.png)

### Sur un téléphone

Le tableau de bord s'adapte aux écrans étroits, dans un navigateur comme dans l'application Home Assistant : les onglets défilent, le
menu des pages s'ouvre en tiroir et chaque carte prend toute la largeur.

<p align="center">
  <img src="assets/screenshots/fr/mobile.png" alt="La vue d'ensemble d'un thermostat sur un téléphone" width="300">
</p>

### Extensible avec des plugins d'interface

Chaque onglet, entrée de menu, section et widget du tableau de bord est un plugin d'interface. D'autres intégrations peuvent ajouter
les leurs avec le SDK [`@vtherm/dashboard-sdk`](packages/sdk) et l'API Python du tableau de bord.

## Prérequis

- Home Assistant, avec un compte administrateur : la page n'est visible que des administrateurs.
- L'intégration [Versatile Thermostat](https://github.com/jmcollin78/versatile_thermostat), installée et configurée.

## Installation

[![Ouvrir VTherm Dashboard dans le Marketplace ou HACS de votre Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=bontiv&repository=vtherm_dashboard&category=integration)

1. Cliquez sur le bouton ci-dessus : il ouvre VTherm Dashboard dans le magasin de votre Home Assistant, le Marketplace à partir de
   Home Assistant 2026.11, ou HACS avant. Téléchargez **VTherm Dashboard**. Sans le bouton, ajoutez
   `https://github.com/bontiv/vtherm_dashboard` comme dépôt personnalisé de catégorie **Intégration** dans le magasin, puis
   téléchargez-le.
2. Redémarrez Home Assistant.
3. Allez dans **Paramètres > Appareils et services > Ajouter une intégration** et ajoutez **VTherm Dashboard**.
4. Ouvrez **Versatile Thermostat** dans le menu latéral.

## Documentation

La documentation est rédigée en anglais.

- [Using the dashboard](docs/user/dashboard.md) : utiliser le tableau de bord
- [Configuring thermostats](docs/user/configuration.md) : configurer les thermostats
- [Add-ons for Versatile Thermostat](docs/user/complements.md) : les compléments de Versatile Thermostat
- [Developing a UI plugin](docs/plugins/plugin-development.md) : développer un plugin d'interface
- [Toute la documentation](docs/README.md)

## Contribuer

Les contributions sont les bienvenues : lisez d'abord [CONTRIBUTING.md](CONTRIBUTING.md). Le dépôt fournit un dev container qui lance
Home Assistant avec Versatile Thermostat et le tableau de bord, voir
[Development environment](docs/contributing/development-environment.md).

## Licence

[Apache License 2.0](LICENSE). Voir aussi [NOTICE](NOTICE).
