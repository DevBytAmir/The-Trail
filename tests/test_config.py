from unittest.mock import patch

import pytest

from backend.config import PROJECT_ROOT, Settings


@pytest.fixture(autouse=True)
def clean_environment():
    with patch.dict("os.environ", clear=True):
        yield


def test_settings_default_airports_file():
    assert Settings.from_env().airports_file == PROJECT_ROOT / "data" / "airports.csv"


def test_settings_accept_airports_file_override(monkeypatch, tmp_path):
    path = tmp_path / "custom.csv"
    monkeypatch.setenv("AIRPORTS_FILE", str(path))
    assert Settings.from_env().airports_file == path


def test_test_settings_ignore_environment(monkeypatch, request, airports_file):
    monkeypatch.setenv("AIRPORTS_FILE", "ignored.csv")
    monkeypatch.setenv("WEATHER_URL", "https://ignored.test")
    settings = request.getfixturevalue("settings")
    assert settings.airports_file == airports_file
    assert settings.weather_url == "https://api.open-meteo.com/v1/forecast"
