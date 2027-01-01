# Tasks

## 1. VTherm compatibility and configuration

- [x] 1.1 Extend the verified package range to `>=13.0,<15.0` without changing the configuration-major gate or existing refusal reasons; verify 13.x, 14.x, beta suffixes, 12.x, 15.x, unknown versions and unsupported configuration majors in `tests/test_vtherm_config.py` and the read/write WebSocket and driver tests.
- [x] 1.2 Pin the default external VTherm reference to `13.0.2` and verify the schema-drift and real config-flow tests against that reference; confirm that the embedded schema and declared configuration version still match.
- [x] 1.3 Run the same schema-drift and real-flow tests against the separate `14.0.0-beta1` reference with `vtherm_api>=0.15.0`; test creation and updates, and change the schema or driver only if a verified difference requires it.
- [x] 1.4 Verify the dashboard's declared minimum API version independently of VTherm's higher requirement; keep the manifest and runtime constant aligned and run the existing compatibility tests, updating both only if required.
- [x] 1.5 Update the version range and schema provenance in `docs/contributing/config-flow-driver.md`, `docs/reference/websocket-api.md` and directly related documentation; verify the documented range and returned WebSocket values match the tests.

## 2. Boiler demand and thermostat summary

- [x] 2.1 Add demand-specific readers and update the per-thermostat boiler widget; use valid VTherm 14 demand, retain VTherm 13 fallback, and treat partially present or malformed demand as unavailable. Verify true, false despite observed activity, empty, missing, invalid and unavailable cases in `frontend/test/detail-widgets.test.ts`.
- [x] 2.2 Update central boiler requester attribution to use the demand list when available and legacy activity otherwise, without changing the central sensor's count; verify shared devices, observed-but-not-calling, empty and invalid lists, unclaimed devices, links and deduplication in `frontend/test/global-widgets.test.ts`.
- [x] 2.3 Classify a non-off thermostat's explicit null HVAC action as unavailable in the summary while preserving off priority and other activity handling; verify the summary and thermostat tile with focused frontend tests.
- [x] 2.4 Update applicable overview-widget and compatibility documentation to distinguish observed activity, boiler demand and unknown HVAC action; verify descriptions match both VTherm 13 and 14 behavior.

## 3. Continuous verification

- [x] 3.1 Add an isolated CI run for VTherm `14.0.0-beta1` alongside the existing VTherm 13 run, install each integration's compatible API requirement, and verify both fetched revisions and dependency versions before running the relevant real-integration tests; missing sources or an all-skipped test selection must fail the job.
- [x] 3.2 Run the focused Python and frontend tests, `npm run build`, and `npm run check`; record results and confirm both VTherm reference runs pass without skipped real-integration coverage.

## Validation

- `python -m pytest -q -m vtherm tests/test_schema_drift.py tests/test_config_flow_driver.py tests/test_presets.py tests/test_websocket_config.py tests/test_vtherm_config.py`: 64 passed, none skipped, for each isolated VTherm 13.0.2 with API 0.14.1 and VTherm 14.0.0-beta1 with API 0.15.0.
- `npm test -- frontend/test/detail-widgets.test.ts frontend/test/global-widgets.test.ts frontend/test/thermostat-list.test.ts`: 168 passed.
- `npm run build` and `npm run check`: passed.

## Workflow follow-up

- Before publishing against the final VTherm 14 release, repeat schema, flow and runtime compatibility checks against its exact release reference.
