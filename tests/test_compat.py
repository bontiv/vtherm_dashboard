"""Tests for the version check that keeps the dashboard's `vtherm_api` requirement up to date."""

from __future__ import annotations

import json
from importlib import metadata
from pathlib import Path

import pytest
from homeassistant.core import HomeAssistant

from custom_components.vtherm_dashboard import compat
from custom_components.vtherm_dashboard.const import MIN_VTHERM_API_VERSION

MANIFEST = Path(__file__).parent.parent / "custom_components" / "vtherm_dashboard" / "manifest.json"
"""The manifest of the integration, which Home Assistant reads to install `vtherm_api`."""


def test_the_minimum_vtherm_api_version_matches_the_manifest() -> None:
    """The version checked at setup is the one Home Assistant installs, so the two declarations cannot drift."""
    requirements = json.loads(MANIFEST.read_text(encoding="utf-8"))["requirements"]
    declared = [requirement for requirement in requirements if requirement.startswith("vtherm_api")]
    assert len(declared) == 1, f"Expected exactly one vtherm_api requirement in manifest.json, found {declared}"
    minimum = declared[0].removeprefix("vtherm_api").removeprefix(">=").strip()
    assert MIN_VTHERM_API_VERSION == minimum, f"MIN_VTHERM_API_VERSION is {MIN_VTHERM_API_VERSION} but manifest.json declares {declared[0]}"


async def test_running_version_is_read_in_the_executor(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> None:
    """The version is read outside the event loop, so that the blocking metadata access does not warn."""
    monkeypatch.setattr(metadata, "version", lambda _name: "0.2.0")

    assert await compat.async_running_vtherm_api_version(hass) == "0.2.0"


async def test_missing_package_gives_no_version(hass: HomeAssistant, monkeypatch: pytest.MonkeyPatch) -> None:
    """A missing `vtherm_api` reports no version instead of failing the setup."""

    def raise_not_found(_name: str) -> str:
        raise metadata.PackageNotFoundError

    monkeypatch.setattr(metadata, "version", raise_not_found)

    assert await compat.async_running_vtherm_api_version(hass) is None
