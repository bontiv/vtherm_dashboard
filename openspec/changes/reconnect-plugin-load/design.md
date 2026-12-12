# Design

## Context

See proposal.md - Why.

- `VThermDashboardPanel` (`frontend/src/panel.ts`) runs `start()` once, guarded by `started`. `start()` calls `bootstrap()`, which asks for
  the plugin list with `callWS`, installs a new registry and imports the modules. Any error sets `phase = "error"` and `failure`.
- The panel already listens to the `ready` event of the connection (`watchConnection()` / `onConnectionReady`), and already waits for
  `hass.config.state === "RUNNING"` before it compares the versions (`checkPendingUpdate()`).
- `describeError()` (`frontend/src/errors.ts`) already says whether an error is a lost connection (`ConnectionLostError`, code 3 or the
  message `Connection lost`).
- `bootstrap()` can run again in the same page: `importOnce()` keeps the definitions of an evaluated module and gives them to the new
  registry, so a module is not imported twice.
- The frontend of Home Assistant suspends the connection after 5 minutes in the background, and on `freeze`, unless the user turned off
  `suspendWhenHidden` (`src/layouts/home-assistant.ts` of `home-assistant/frontend`).

## Goals / Non-Goals

**Goals:**
- A load that failed on a lost connection ends by itself once the connection is back, without a reload.
- The user can always retry a failed load.

**Non-Goals:**
- Retrying the commands of the configuration (read, save): they keep their own handling of a lost connection.
- Detecting a load that hangs without an answer: the load has no timeout today, and the report shows a rejection, not a wait.
- A retry every 30 s while the panel is open.

## Decisions

### A `reconnecting` phase, not a new flag
`phase` becomes `"loading" | "reconnecting" | "ready" | "error"`. `render()` shows a progress with the text "Reconnecting to Home
Assistant…" for `reconnecting`, and the alert of the error with a **Retry** button for `error`. A separate flag beside `phase` would allow
two states at once (an error and a reconnection).

### One entry point for every load
`start()` is split: a private `load(hass)` runs one attempt and returns its outcome, and `requestLoad(reason)` decides whether to run it.
`requestLoad` does nothing while a load runs (a `loadRunning` flag), while the panel is not connected to the page, or once `phase` is
`ready`. The first opening, `ready`, the timers and **Retry** all go through it, so a single load runs at a time.

Alternative: let each trigger call `start()`. Rejected: a `ready` that fires while a timer attempt runs would start two `bootstrap()` at
once, and both would install a registry.

### Classify the failure with `describeError()`
On a failure, `describeError(error).connectionLost` decides:
- lost connection, no attempt left: `phase = "error"`;
- lost connection otherwise: `phase = "reconnecting"`, and the panel waits for `ready` (first failure) or the next timer (later failures);
- any other error: `phase = "error"` at once, no automatic attempt.

### Wait for `ready`, then for `RUNNING`, then 3 timed attempts
The first lost connection sets `reloadPending`. `onConnectionReady` already exists: it also marks the load as pending. The existing
`checkPendingUpdate()` path, called from `updated()` when `hass` changes, is extended: once `config.state` is `RUNNING` (or unknown, as
today), a pending load runs. The attempts after 2, 4 and 8 s are scheduled only after a load that ran after `ready` fails again with a
lost connection. Each attempt goes through `requestLoad`.

Alternative: retry on a fixed backoff only, without `ready`. Rejected: `ready` is the exact moment the socket is usable, and a fixed
backoff alone either waits too long or calls on a closed socket.

### Timers are cleared with the panel
The pending attempt timer is kept in one field and cleared in `disconnectedCallback()`, when a load succeeds, and when **Retry** is
chosen. A panel created again by Home Assistant starts with a fresh state, as today.

### Texts
New keys in `shell-translations.ts`, in English, French and German: `shell.reconnecting` and `shell.retry`. The error keeps
`shell.plugins_error`.

## Risks / Trade-offs

- [The registry is installed again on each attempt] → `bootstrap()` already supports it through `importOnce()`; a test checks that a
  module is imported once after a failed then successful load.
- [A connection that never fires `ready`] → the panel stays on "Reconnecting…"; Home Assistant itself shows its own reconnection state in
  that case, and a reload still works.
- [`describeError()` misses a lost connection reported another way] → the error is shown at once with **Retry**, which is today's
  behavior plus a button.
