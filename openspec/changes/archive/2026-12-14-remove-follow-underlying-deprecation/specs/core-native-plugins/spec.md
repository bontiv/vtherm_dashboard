# Spec Delta

## REMOVED Requirements

### Requirement: Notice on the switch that follows the underlying temperature
**Reason**: Versatile Thermostat 13 removes the core `"Follow underlying temp change"` feature and delegates climate replication to the standalone `vtherm_climate_replication` plugin, making the warning notice on `core.tab.type` for `thermostat_over_climate` obsolete.
**Migration**: Install `jmcollin78/vtherm_climate_replication` from the VT Add-ons catalog when climate replication is needed.

### Requirement: Link to the replacing plugin
**Reason**: With the `"Follow underlying temp change"` notice removed from `core.tab.type`, no native tab currently declares a deprecation notice. The internal deprecation rendering and add-on link mechanism remains available in the codebase for any future core deprecations.
**Migration**: Users can browse and install replacing plugins (including `jmcollin78/vtherm_climate_replication`) directly in the VT Add-ons catalog.
