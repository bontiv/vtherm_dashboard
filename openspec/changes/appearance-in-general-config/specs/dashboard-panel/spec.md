# Spec Delta

## ADDED Requirements

### Requirement: Appearance setting in the configuration menu
The Configuration menu SHALL list an Appearance entry in the group "Paramètres généraux". The entry SHALL open a page where the user chooses between the VTherm appearance and the Home Assistant appearance, shows which one is active in text, and has an accessible name that says what it changes.

#### Scenario: Entry in the menu
- **WHEN** the user opens the configuration
- **THEN** the group "Paramètres généraux" lists an Appearance entry

#### Scenario: Choosing an appearance
- **WHEN** the user selects an appearance on the Appearance page
- **THEN** the whole panel repaints in that appearance with no reload, and the page shows the selected appearance

#### Scenario: Direct link
- **WHEN** the user opens the direct link of the Appearance page
- **THEN** the page is displayed with the current appearance selected

#### Scenario: Persisted choice
- **WHEN** the user reloads the dashboard after choosing an appearance
- **THEN** the dashboard renders in that appearance, as before this change

### Requirement: Top bar without appearance control
The top bar SHALL NOT hold the appearance selection. Its right zone SHALL hold the configuration gear only, so that the top tabs keep all the width between the Home Assistant menu button and the gear.

#### Scenario: Wide screen
- **WHEN** the top bar is displayed on a wide screen
- **THEN** no appearance control appears in it, and the configuration gear is at the end of the bar

#### Scenario: Narrow screen
- **WHEN** the dashboard is displayed at 360 px with the tabs Dashboard, Thermostats and a plugin tab
- **THEN** every tab is visible or reachable by scrolling, the gear stays visible, and no tab is hidden by another control

#### Scenario: Existing choice kept
- **WHEN** a user who chose the Home Assistant appearance before this change opens the dashboard
- **THEN** the dashboard renders in the Home Assistant appearance

## REMOVED Requirements

### Requirement: Appearance selection control
**Reason**: The appearance selector in the top bar squeezed the top tabs on a narrow screen until they disappeared. The appearance moves to the Appearance page of the configuration menu, see "Appearance setting in the configuration menu" and "Top bar without appearance control".
**Migration**: Open the configuration, then the Appearance entry of the group "Paramètres généraux". The stored choice and its default are unchanged, so a user keeps the appearance they already chose.
