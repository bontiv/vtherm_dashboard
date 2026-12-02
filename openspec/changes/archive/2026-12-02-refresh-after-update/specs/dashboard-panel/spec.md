# Spec Delta

## ADDED Requirements

### Requirement: Reload offered after an update
When the version of the dashboard installed on the server differs from the version of the dashboard that runs in the page, the dashboard SHALL show the toast of Home Assistant with a message that names the installed version and a Reload action. The toast SHALL stay until the user reloads or closes it. The Reload action SHALL reload the page.

#### Scenario: Old bundle in the page at start
- **GIVEN** the page runs the dashboard 0.2.1 and the server reports the version 0.3.0
- **WHEN** the dashboard starts
- **THEN** the toast of Home Assistant says that the version 0.3.0 of the dashboard is installed and offers a Reload action

#### Scenario: Same version
- **GIVEN** the page and the server both report the version 0.3.0
- **WHEN** the dashboard starts
- **THEN** no toast about an update is shown

#### Scenario: Reload chosen
- **GIVEN** the toast about an update is shown
- **WHEN** the user chooses Reload
- **THEN** the page is reloaded and loads the installed version of the dashboard

#### Scenario: Toast closed
- **GIVEN** the toast about an update is shown
- **WHEN** the user closes it
- **THEN** the toast disappears and the dashboard keeps working with the version that runs in the page

#### Scenario: Language of the user
- **GIVEN** the language of the Home Assistant user is French
- **WHEN** the toast about an update is shown
- **THEN** its message and its action are in French

### Requirement: Update check after a reconnection
While the dashboard is open, the dashboard SHALL compare the versions again each time the connection to Home Assistant becomes ready after it was lost, so that a restart of Home Assistant after an update is noticed without leaving the dashboard.

#### Scenario: Home Assistant restarted after an update
- **GIVEN** the dashboard 0.2.1 is open and Home Assistant restarts with the dashboard 0.3.0 installed
- **WHEN** the connection to Home Assistant is ready again
- **THEN** the toast offers to reload the page for the version 0.3.0

#### Scenario: Restart without update
- **GIVEN** the dashboard 0.3.0 is open and Home Assistant restarts with the same version
- **WHEN** the connection to Home Assistant is ready again
- **THEN** no toast about an update is shown

### Requirement: No forced reload after an update
The dashboard SHALL never reload the page by itself after an update and SHALL keep its pages usable with the version that runs in the page. A reload chosen by the user SHALL still be subject to the confirmation that protects the unsaved changes of a configuration.

#### Scenario: User ignores the toast
- **GIVEN** the toast about an update is shown
- **WHEN** the user keeps navigating in the dashboard without choosing Reload
- **THEN** the page is not reloaded and the pages of the dashboard stay usable

#### Scenario: Unsaved changes
- **GIVEN** a configuration has unsaved changes and the toast about an update is shown
- **WHEN** the user chooses Reload
- **THEN** the browser asks for confirmation before leaving the page, as for any other reload

### Requirement: Update announced once per page
The dashboard SHALL announce a given installed version once per loaded page. Leaving the dashboard and opening it again, or a new reconnection that reports the same version, SHALL not show the toast again. A different installed version SHALL be announced again.

#### Scenario: Panel opened again
- **GIVEN** the toast about the version 0.3.0 was shown and closed
- **WHEN** the user leaves the dashboard and opens it again without reloading the page
- **THEN** the toast is not shown again

#### Scenario: Another update
- **GIVEN** the toast about the version 0.3.0 was shown and closed, and the page still runs the version 0.2.1
- **WHEN** Home Assistant restarts with the version 0.3.1 installed and the connection is ready again
- **THEN** the toast offers to reload the page for the version 0.3.1
