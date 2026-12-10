"""Adjust the description of the forms of Versatile Thermostat to the installation.

The dashboard ships a description of the forms of the config flow (`vtherm-config-schemas.json`), written from the forms of Versatile
Thermostat when the dashboard is built. Some values of these forms depend on the installation: the options of the proportional
function, for example, hold the algorithms that thermostat plugins register at run time. The filters of this module set those values.

A filter is a function `(hass, schemas) -> schemas`. It receives a copy of the description, changes values of the fields it knows and
returns it. It never adds, removes or reorders a form or a field: the native tabs were written for the shipped structure.
"""

from __future__ import annotations

import copy
import logging
from collections.abc import Callable, Iterable
from typing import Any

from homeassistant.core import HomeAssistant
from vtherm_api import VThermAPI

_LOGGER = logging.getLogger(__name__)

Schemas = dict[str, list[dict[str, Any]]]
"""The description of the forms: for each name of form, its fields in order."""

SchemaFilter = Callable[[HomeAssistant, Schemas], Schemas]
"""A filter of the description."""

PROPORTIONAL_FUNCTION = "proportional_function"
"""The key of the field that chooses the proportional algorithm."""

TPI = "tpi"
"""The proportional algorithm of Versatile Thermostat itself, always offered first."""


def prop_algorithms_filter(hass: HomeAssistant, schemas: Schemas) -> Schemas:
    """Offer `tpi`, then the algorithms registered through `vtherm_api`, in every `proportional_function` field.

    Versatile Thermostat builds the same options in its config flow. Each algorithm appears once, even when a plugin registers one
    named `tpi`.
    """
    api = VThermAPI.get_vtherm_api(hass)
    registered = api.list_prop_algorithms() if api is not None else []
    options = list(dict.fromkeys([TPI, *registered]))
    for fields in schemas.values():
        for field in fields:
            if field.get("key") == PROPORTIONAL_FUNCTION:
                field["options"] = list(options)
    return schemas


FILTERS: tuple[SchemaFilter, ...] = (prop_algorithms_filter,)
"""The filters of the description, applied in this order."""


def apply_filters(hass: HomeAssistant, schemas: Schemas, filters: Iterable[SchemaFilter] | None = None) -> Schemas:
    """Return a copy of the description, adjusted by the filters in order.

    The description given is not changed. A filter that raises is logged with its name and skipped: the next filter receives the
    description as it was before it.

    Args:
        hass: The instance of Home Assistant.
        schemas: The shipped description of the forms.
        filters: The filters to apply, `FILTERS` when omitted.
    """
    result = copy.deepcopy(schemas)
    for schema_filter in FILTERS if filters is None else filters:
        try:
            result = schema_filter(hass, copy.deepcopy(result))
        except Exception:  # pylint: disable=broad-exception-caught  # a failing filter must not break the forms of every tab
            _LOGGER.exception("The filter %s of the forms of Versatile Thermostat failed and was skipped", getattr(schema_filter, "__name__", repr(schema_filter)))
    return result
