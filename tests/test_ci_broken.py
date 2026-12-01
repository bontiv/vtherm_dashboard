"""Test that always fails, to check that the CI fails. Never merge."""


def test_ci_must_fail() -> None:
    """Fail on purpose."""
    assert False, "deliberate failure to check the CI"
