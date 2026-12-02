# Tasks

## 1. Readable error texts

- [x] 1.1 Add `frontend/src/errors.ts` with `describeError(error)` as in design.md (Error, `{code, message}`, the lost-connection message with `error.code === 3` or the message "Connection lost", string, anything else) and `frontend/test/errors.test.ts` covering each form; verify with `npm test -- errors` in the devcontainer
- [x] 1.2 Replace `error instanceof Error ? error.message : String(error)` in `panel.ts` (load, create, start), `loader.ts`, `components/contribution-host.ts` and `native/insight-panels.ts`, and read the nested message in `complements/store-client.ts`; verify the existing tests still pass and that a test of `panel-config.test.ts` rejecting the load with `{code: "not_found", message: "..."}` shows that message
- [x] 1.3 Add `draft.save_failed_generic` ("The configuration could not be saved.") in English, French and German in `shell-translations.ts`, used when the error has no message; verify with `shell-translations.test.ts` (every key present in the three catalogs)

## 2. Draft and session

- [x] 2.1 Make `ConfigDraft.refresh()` drop the changes and preset changes that equal the values read again, keeping the errors; verify with new cases in `draft.test.ts` (equal change dropped and draft clean, different change kept and draft dirty)
- [x] 2.2 Add `ConfigSession.reload(entryId)` that reads `config` and `presets` of an open configuration, refreshes its draft and the stored data; verify in `config-session.test.ts`, including a rejection that leaves the draft untouched
- [x] 2.3 Make `ConfigSession.save()` use `reload()` and the list refresh in their own `try`, and return `reread: "done" | "failed"` with the outcome of the write instead of throwing when reading again fails; verify in `config-session.test.ts` with `callWS` rejecting `get_config` with `{type: "result", success: false, error: {code: 3, message: "Connection lost"}}` after a successful `save`

## 3. Panel: result of the save and the action to read again

- [x] 3.1 Add the texts `draft.result_unknown` ("The connection to Home Assistant was lost before the answer: the configuration may have been saved."), `draft.saved_not_reread` ("The configuration is saved, but it could not be read again.") and `draft.read_again` ("Read the configuration again") in English, French and German; verify with `shell-translations.test.ts`
- [x] 3.2 In `panel.ts` `save()`, race the write with `SAVE_TIMEOUT` (120 s) and map the outcomes as in the table of design.md: lost connection or timeout → `error` with the `result_unknown` warning and its action; written but not read again → `success` with the `saved_not_reread` warning and its action; other rejections → `save_failed` with the described message or `save_failed_generic`; verify in `panel-config.test.ts` (one test per row, with fake timers for the timeout) that no text contains `[object Object]`
- [x] 3.3 Implement the action: it disables the actions while it runs, calls `session.reload(entryId)`, clears the notice on success and keeps it with the described message on failure; verify in `panel-config.test.ts` the three scenarios of the spec (values written → draft clean and warning gone; nothing written → "Unsaved changes" stays and Save is enabled; reading fails → warning stays with an error message)
- [x] 3.4 Verify in `panel-config.test.ts` that rejecting every `callWS` with the lost-connection object during a save produces no unhandled rejection (Vitest reports them as failures), and handle the call that leaks it if one does
- [x] 3.5 Update the paragraph about **Save** in `docs/user/configuration.md`: a lost connection gives a warning that the result is unknown with **Read the configuration again**, and a save that cannot be read again is still a success with a warning; verify with `docs.test.ts`

## 4. Card actions

- [x] 4.1 In `components/card-actions.ts` `save()`, wrap the call in `try/catch/finally`: a rejection becomes `error`, and the progress button (or the fallback result) always leaves its progress; verify in `card-actions.test.ts` with a `draft.save()` that rejects (indicator stops, alert shown, actions enabled again) and one that resolves after a rejection (a second save is sent)

## 5. Integration check

- [x] 5.1 Run the whole frontend test suite, `tsc --noEmit` and the linter in the devcontainer and verify they pass
- [x] 5.2 On the development Home Assistant, change the opening threshold of the Window section of the central configuration with several thermostats using it, save, and verify that no `[object Object]` appears, that the actions never stay in their saving state, and that **Read the configuration again** shows the saved values

## Workflow follow-up

- Open a separate issue for the unknown result of a creation when the connection is lost (risk of a second entry).
- Archive the change after review.
