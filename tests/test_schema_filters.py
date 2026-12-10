"""Tests for the filters that adjust the description of the forms of Versatile Thermostat to the installation."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from types import SimpleNamespace

import pytest

from custom_components.vtherm_dashboard.schema_filters import FILTERS, apply_filters, prop_algorithms_filter

DESCRIPTION = json.loads((Path(__file__).resolve().parent.parent / "custom_components" / "vtherm_dashboard" / "vtherm-config-schemas.json").read_text(encoding="utf-8"))

FORMS_WITH_THE_ALGORITHM = ("build_step_thermostat_switch_schema", "build_step_thermostat_valve_schema", "build_step_valve_regulation_schema", "STEP_VALVE_REGULATION")
"""The forms whose `proportional_function` field Versatile Thermostat fills with the registered algorithms."""


def factory(name: str) -> SimpleNamespace:
    """A factory of a proportional algorithm, as a thermostat plugin registers it."""
    return SimpleNamespace(name=name, create=lambda thermostat: None)


def options_of(schemas: dict, form: str) -> list[str]:
    """The options of the `proportional_function` field of a form."""
    return next(field["options"] for field in schemas[form] if field["key"] == "proportional_function")


def structure(schemas: dict) -> dict[str, list[str]]:
    """The forms and, in each, the keys of its fields in order."""
    return {name: [field["key"] for field in fields] for name, fields in schemas.items()}


def test_without_any_registered_algorithm_the_description_is_the_shipped_one(api) -> None:
    """No plugin registered an algorithm: the filters give the shipped description back."""
    _, hass = api
    assert apply_filters(hass, DESCRIPTION) == DESCRIPTION


def test_a_registered_algorithm_is_offered_after_tpi_in_every_form(api) -> None:
    """The algorithm of a thermostat plugin follows `tpi` in every form that holds the proportional function."""
    vtherm_api, hass = api
    vtherm_api.register_prop_algorithm(factory("smartpi"))
    schemas = apply_filters(hass, DESCRIPTION)
    assert {form: options_of(schemas, form) for form in FORMS_WITH_THE_ALGORITHM} == {form: ["tpi", "smartpi"] for form in FORMS_WITH_THE_ALGORITHM}
    assert all(options_of(DESCRIPTION, form) == ["tpi"] for form in FORMS_WITH_THE_ALGORITHM), "the shipped description must not change"


def test_an_algorithm_named_tpi_is_not_offered_twice(api) -> None:
    """A plugin that registers an algorithm named `tpi` does not make `tpi` appear twice."""
    vtherm_api, hass = api
    vtherm_api.register_prop_algorithm(factory("tpi"))
    vtherm_api.register_prop_algorithm(factory("smartpi"))
    assert options_of(prop_algorithms_filter(hass, json.loads(json.dumps(DESCRIPTION))), "STEP_VALVE_REGULATION") == ["tpi", "smartpi"]


def test_a_failing_filter_is_logged_and_skipped(api, caplog: pytest.LogCaptureFixture) -> None:
    """A filter that raises is logged with its name; its partial changes are dropped and the next filter still applies."""
    _, hass = api

    def broken_filter(_hass, schemas):
        schemas["STEP_VALVE_REGULATION"][0]["default"] = "half-done"
        raise RuntimeError("boom")

    def next_filter(_hass, schemas):
        schemas["STEP_THERMOSTAT_SWITCH"][0]["default"] = "applied"
        return schemas

    with caplog.at_level(logging.ERROR):
        schemas = apply_filters(hass, DESCRIPTION, (broken_filter, next_filter))
    assert "broken_filter" in caplog.text
    assert schemas["STEP_VALVE_REGULATION"] == DESCRIPTION["STEP_VALVE_REGULATION"]
    assert schemas["STEP_THERMOSTAT_SWITCH"][0]["default"] == "applied"


@pytest.mark.parametrize("schema_filter", FILTERS, ids=lambda schema_filter: schema_filter.__name__)
def test_a_shipped_filter_keeps_the_forms_the_fields_and_their_order(api, schema_filter) -> None:
    """A shipped filter only changes values: the forms, their fields and the order of the fields are those of the shipped description."""
    vtherm_api, hass = api
    vtherm_api.register_prop_algorithm(factory("smartpi"))
    assert structure(apply_filters(hass, DESCRIPTION, (schema_filter,))) == structure(DESCRIPTION)
