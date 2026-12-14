## ADDED Requirements

### Requirement: Plugin load resumed after a lost connection
When the plugins could not be loaded because the connection to Home Assistant was lost, the dashboard SHALL show that it is reconnecting
instead of the load error, and SHALL load the plugins again once the connection is ready and Home Assistant runs, without reloading the
page. A new loss SHALL lead to 3 more attempts after 2, 4 and 8 seconds, then to the load error.

#### Scenario: Tab back from the background
- **GIVEN** the dashboard is opened while the connection to Home Assistant is suspended, and the load of the plugins fails with
  `Connection lost`
- **WHEN** the connection to Home Assistant is ready again and Home Assistant runs
- **THEN** the dashboard loads the plugins and shows its pages, without a reload of the page

#### Scenario: Waiting for the connection
- **GIVEN** the load of the plugins failed with `Connection lost`
- **WHEN** the connection to Home Assistant is not ready yet
- **THEN** the dashboard shows that it is reconnecting to Home Assistant, and not the load error

#### Scenario: Home Assistant still starting
- **GIVEN** the load of the plugins failed with `Connection lost` because Home Assistant restarts
- **WHEN** the connection is ready again while Home Assistant has not started yet
- **THEN** the dashboard waits until Home Assistant runs before it loads the plugins again

#### Scenario: Call lost just after the reconnection
- **GIVEN** the connection was ready again and the new load of the plugins fails with `Connection lost`
- **WHEN** no other reconnection happens
- **THEN** the dashboard loads the plugins again after 2, 4 and 8 seconds, and stops at the first load that succeeds

#### Scenario: Every attempt fails
- **GIVEN** the load of the plugins failed with `Connection lost` after the connection was ready again
- **WHEN** the 3 attempts after 2, 4 and 8 seconds also fail with `Connection lost`
- **THEN** the dashboard shows the load error

#### Scenario: Panel left before the connection is back
- **GIVEN** the dashboard waits for the connection to load the plugins again
- **WHEN** the user leaves the dashboard
- **THEN** no load of the plugins is started while the dashboard is not shown

### Requirement: Retry after a plugin load error
When the dashboard shows the load error of the plugins, it SHALL offer a **Retry** action that loads the plugins again, without a reload of
the page. An error that is not a lost connection SHALL be shown at once, as before, with the same action.

#### Scenario: Retry after a lost connection
- **GIVEN** the load error is shown after every attempt failed with `Connection lost`
- **WHEN** the user chooses **Retry** and the connection to Home Assistant is ready
- **THEN** the dashboard loads the plugins and shows its pages

#### Scenario: Other error
- **WHEN** the load of the plugins fails with an error that is not a lost connection
- **THEN** the dashboard shows the load error at once, with the **Retry** action, and does not try again by itself

#### Scenario: Retry while a load is running
- **GIVEN** a load of the plugins is running
- **WHEN** a reconnection, an attempt or **Retry** asks for a load
- **THEN** a single load runs at a time
