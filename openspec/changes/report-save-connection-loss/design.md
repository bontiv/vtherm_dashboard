# Design

## Context

See proposal.md for the motivation. The save path today:

- `card-actions.ts` `save()` sets `progress.progress = true`, awaits `draft.save()` and only then resets the button. Nothing resets it if
  the promise rejects or never settles.
- `panel.ts` `save(entryId)` sets `this.saving`, awaits `session.save(entryId)` and turns any exception into
  `t("draft.save_failed", { message: error instanceof Error ? error.message : String(error) })`.
- `config-session.ts` `save()` awaits `draft.save(api)` (the write), then, when `config_saved`, reads `config` and `presets` again and
  refreshes the list. An exception in the reading again is thrown to the panel, which reports the whole save as failed although the
  draft already moved its changes to the saved values.
- `hass.callWS` rejects with the `error` member of the answer (`{code, message}`) when Home Assistant refuses a command, and with the
  whole message `{type: "result", success: false, error: {code: 3, message: "Connection lost"}}` when the socket closes before the
  answer (`ERR_CONNECTION_LOST` of `home-assistant-js-websocket`). Neither is an `Error`, so `String(error)` gives `[object Object]`.
- The same `error instanceof Error ? error.message : String(error)` appears in `panel.ts` (load, create, start), `loader.ts`,
  `contribution-host.ts` and `insight-panels.ts`; `complements/store-client.ts` reads `failure.message` but not the nested form.
- `ConfigDraft.refresh()` replaces the saved values and keeps every change, even one that now equals the saved value.

## Goals / Non-Goals

**Goals:**

- One function that turns any rejection into a readable text and tells whether the connection was lost.
- The result of a save is decided by the answer of the write command; reading again is reported on its own.
- The saving state ends in every path, with an upper bound on how long the dashboard waits.

**Non-Goals:**

- No retry of the save: the write may have been applied, and sending it again would reload the thermostats a second time.
- No change to the SDK contract: `SaveResult` stays `success | error | partial`, and `DraftMessage.action` already exists.
- The creation keeps its current behavior apart from the readable message; an unknown result of a creation (risk of a second entry)
  is a separate issue.
- Nothing on the server: the blocking of the event loop comes from the reload of Versatile Thermostat.

## Decisions

### A shared error description

Add `frontend/src/errors.ts` with `describeError(error: unknown): { message: string | undefined; connectionLost: boolean }`:

- `Error` → its `message`;
- a record with a string `message` → it (the `{code, message}` of a refused command);
- a record whose `error` member has a string `message` → that one (the lost connection), and `connectionLost` when its `code` is 3;
- a string → itself; anything else → `undefined`, and the caller uses a translated generic text.

The callers that build a text with `String(error)` use it. Alternative: patch only `panel.save`. Rejected: the same `[object Object]`
appears when a configuration cannot be loaded during the same drop, and in the other places listed above.

### The write decides; reading again is separate

`ConfigSession.save()` returns the outcome of the write plus `reread: "done" | "failed"`. The reading again (`config`, `presets`, list)
is wrapped in its own `try`; its failure no longer throws. A new `ConfigSession.reload(entryId)` reads `config` and `presets` of an
open configuration and calls `draft.refresh()`; both `save()` and the **Read the configuration again** action use it.

`panel.save()` maps:

| What happened | Button | Message above the actions |
| --- | --- | --- |
| written, read again | `success` | none |
| written, reading again failed | `success` | warning `draft.saved_not_reread` + action |
| written, presets refused | `partial` | warning `draft.config_saved_presets_failed` (unchanged) |
| refused by the flow | `error` | errors of the draft (unchanged) |
| write rejected, connection lost or timed out | `error` | warning `draft.result_unknown` + action |
| write rejected otherwise | `error` | error `draft.save_failed` with the described message, or `draft.save_failed_generic` |

Alternative: a fourth `SaveResult` such as `unknown`. Rejected: it changes the SDK, and third-party components that draw their own
actions would need an update; the warning carries the information.

### `refresh()` drops the changes that equal the values read again

After reading again, a change whose value equals the saved one is no longer a change (as `setValue` already does). Then, after a save
that did go through, the draft becomes clean; after a save that did not, the changes stay. This is what makes **Read the configuration
again** resolve the unknown result without asking the user anything. Presets follow the same rule. The errors of the draft are kept.

### The action reads again, with its own state

The action calls `session.reload(entryId)` and clears the notice when it succeeds. While it runs, the actions are disabled as during a
save (`this.saving`), so that Save cannot race it. On failure the notice stays and its text gains the described message.

### Bounded waits

`createConfigApi` keeps `callWS`; `panel.save()` races the write with a timeout of 120 s (`SAVE_TIMEOUT`). A timeout is treated as a
lost connection: the result is unknown. The reading again uses the same bound. The value is a constant, above the 30 s reload seen in
the issue. Alternative: no timeout and rely on `home-assistant-js-websocket` rejecting on close. Rejected: the issue saw the spinner
stay until a reload of the page, so the close is not always seen.

### Card actions never keep their progress

`card-actions.ts` `save()` wraps the `await` in `try/finally`: any rejection becomes `error`, and `progress.progress = false` is always
set. Defensive: `draft.save()` promises never to reject, but a third-party or a future bug must not freeze the button.

### No unhandled rejection

The browser logged `Uncaught (in promise)` with the lost-connection object. The tests of the save path reject `callWS` with that exact
object and run with Vitest's failure on unhandled rejections, so that the call that leaks it is found and handled.

## Risks / Trade-offs

- [The timeout fires while Home Assistant is still applying a slow save] → The result is reported unknown, not failed, and reading
  again shows the truth; the button is never pressed again automatically.
- [`refresh()` dropping equal changes hides a change that the user made to the same value as another client wrote meanwhile] → The
  value on screen is the saved one in both cases, so nothing is lost.
- [Code 3 is a constant of `home-assistant-js-websocket`, not a public API of Home Assistant] → `describeError` also accepts the
  message "Connection lost"; any other rejection still gets a readable text.
